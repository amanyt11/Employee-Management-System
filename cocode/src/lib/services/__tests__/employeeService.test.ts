import { 
  getEmployees, 
  getEmployeeById, 
  createEmployee, 
  updateEmployee, 
  deleteEmployee, 
  searchEmployees 
} from '../employeeService';

// Mock fetch globally
global.fetch = jest.fn();

describe('employeeService', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  describe('getEmployees', () => {
    it('fetches employees without filters', async () => {
      const mockEmployees = [
        { id: '1', firstName: 'John', lastName: 'Doe' },
        { id: '2', firstName: 'Jane', lastName: 'Smith' }
      ];

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ employees: mockEmployees })
      });

      const employees = await getEmployees();
      expect(employees).toEqual(mockEmployees);
      expect(fetch).toHaveBeenCalledWith('/api/employees');
    });

    it('fetches employees with filters', async () => {
      const mockEmployees = [
        { id: '1', firstName: 'John', lastName: 'Doe', department: 'Engineering' }
      ];

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ employees: mockEmployees })
      });

      const employees = await getEmployees({ department: 'Engineering', minPerformance: 80 });
      expect(employees).toEqual(mockEmployees);
      expect(fetch).toHaveBeenCalledWith('/api/employees?department=Engineering&minPerformance=80');
    });

    it('throws error when fetch fails', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: () => Promise.resolve({ message: 'Failed to fetch' })
      });

      await expect(getEmployees()).rejects.toThrow('Failed to fetch');
    });
  });

  describe('getEmployeeById', () => {
    it('fetches employee by ID', async () => {
      const mockEmployee = { id: '1', firstName: 'John', lastName: 'Doe' };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ employee: mockEmployee })
      });

      const employee = await getEmployeeById('1');
      expect(employee).toEqual(mockEmployee);
      expect(fetch).toHaveBeenCalledWith('/api/employees/1');
    });

    it('returns null when employee is not found', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        status: 404,
        json: () => Promise.resolve({ message: 'Not found' })
      });

      const employee = await getEmployeeById('999');
      expect(employee).toBeNull();
    });
  });

  describe('createEmployee', () => {
    it('creates a new employee', async () => {
      const newEmployee = { 
        firstName: 'John', 
        lastName: 'Doe',
        position: 'Developer',
        department: 'Engineering'
      };

      const createdEmployee = { id: '123', ...newEmployee };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ employee: createdEmployee })
      });

      const employee = await createEmployee(newEmployee);
      expect(employee).toEqual(createdEmployee);
      expect(fetch).toHaveBeenCalledWith('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEmployee)
      });
    });
  });

  describe('updateEmployee', () => {
    it('updates an existing employee', async () => {
      const updateData = { position: 'Senior Developer' };
      const updatedEmployee = { id: '1', firstName: 'John', lastName: 'Doe', position: 'Senior Developer' };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ employee: updatedEmployee })
      });

      const employee = await updateEmployee('1', updateData);
      expect(employee).toEqual(updatedEmployee);
      expect(fetch).toHaveBeenCalledWith('/api/employees/1', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
    });
  });

  describe('deleteEmployee', () => {
    it('deletes an employee', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ message: 'Employee deleted successfully' })
      });

      await expect(deleteEmployee('1')).resolves.not.toThrow();
      expect(fetch).toHaveBeenCalledWith('/api/employees/1', {
        method: 'DELETE'
      });
    });
  });

  describe('searchEmployees', () => {
    it('searches employees by query', async () => {
      const mockEmployees = [
        { id: '1', firstName: 'John', lastName: 'Doe', position: 'Developer', department: 'Engineering', email: 'john@example.com' }
      ];

      // Mock getEmployees to return mock data
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ employees: mockEmployees })
      });

      const employees = await searchEmployees('John');
      expect(employees).toEqual(mockEmployees);
    });
  });
});