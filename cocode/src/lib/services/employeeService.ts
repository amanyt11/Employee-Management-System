/**
 * Service for interacting with the employee API
 */

import { Employee } from '@/types';

// Base API URL - in a real application, this would come from environment variables
const API_BASE_URL = '/api';

export interface EmployeeFilter {
  department?: string;
  position?: string;
  minPerformance?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

/**
 * Get all employees with optional filtering
 */
export async function getEmployees(filter?: EmployeeFilter): Promise<Employee[]> {
  try {
    const params = new URLSearchParams();
    
    if (filter?.department) params.append('department', filter.department);
    if (filter?.position) params.append('position', filter.position);
    if (filter?.minPerformance) params.append('minPerformance', filter.minPerformance.toString());
    
    const response = await fetch(`${API_BASE_URL}/employees?${params.toString()}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch employees');
    }
    
    return data.employees;
  } catch (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }
}

/**
 * Get a single employee by ID
 */
export async function getEmployeeById(id: string): Promise<Employee | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`);
    
    if (response.status === 404) {
      return null;
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch employee');
    }
    
    return data.employee;
  } catch (error) {
    console.error(`Error fetching employee ${id}:`, error);
    throw error;
  }
}

/**
 * Create a new employee
 */
export async function createEmployee(employee: Omit<Employee, 'id'>): Promise<Employee> {
  try {
    const response = await fetch(`${API_BASE_URL}/employees`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(employee),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create employee');
    }
    
    return data.employee;
  } catch (error) {
    console.error('Error creating employee:', error);
    throw error;
  }
}

/**
 * Update an existing employee
 */
export async function updateEmployee(id: string, employee: Partial<Employee>): Promise<Employee> {
  try {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(employee),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update employee');
    }
    
    return data.employee;
  } catch (error) {
    console.error(`Error updating employee ${id}:`, error);
    throw error;
  }
}

/**
 * Delete an employee
 */
export async function deleteEmployee(id: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'DELETE',
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete employee');
    }
  } catch (error) {
    console.error(`Error deleting employee ${id}:`, error);
    throw error;
  }
}

/**
 * Search employees by query
 */
export async function searchEmployees(query: string): Promise<Employee[]> {
  try {
    // In a real implementation, this would call a dedicated search endpoint
    // For now, we'll filter the existing employees
    const employees = await getEmployees();
    const lowerQuery = query.toLowerCase();
    
    return employees.filter(emp => 
      emp.firstName.toLowerCase().includes(lowerQuery) ||
      emp.lastName.toLowerCase().includes(lowerQuery) ||
      emp.position.toLowerCase().includes(lowerQuery) ||
      emp.department.toLowerCase().includes(lowerQuery) ||
      emp.email.toLowerCase().includes(lowerQuery)
    );
  } catch (error) {
    console.error('Error searching employees:', error);
    throw error;
  }
}