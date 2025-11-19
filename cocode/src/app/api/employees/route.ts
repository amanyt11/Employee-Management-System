import { NextRequest, NextResponse } from 'next/server';
import { sampleEmployees } from '@/data/sampleData';

// GET /api/employees - Get all employees
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const department = searchParams.get('department');
  const position = searchParams.get('position');
  const minPerformance = searchParams.get('minPerformance');
  
  let filteredEmployees = sampleEmployees;
  
  // Apply filters if provided
  if (department) {
    filteredEmployees = filteredEmployees.filter(emp => emp.department === department);
  }
  
  if (position) {
    filteredEmployees = filteredEmployees.filter(emp => 
      emp.position.toLowerCase().includes(position.toLowerCase())
    );
  }
  
  if (minPerformance) {
    const minPerf = parseInt(minPerformance);
    filteredEmployees = filteredEmployees.filter(emp => emp.performance.overall >= minPerf);
  }
  
  return NextResponse.json({
    employees: filteredEmployees,
    count: filteredEmployees.length,
    total: sampleEmployees.length
  });
}

// POST /api/employees - Create a new employee
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // In a real application, you would save this to a database
    // For now, we'll just return a success response
    return NextResponse.json({
      success: true,
      message: 'Employee created successfully',
      employee: {
        id: `emp_${Date.now()}`,
        ...body
      }
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'Failed to create employee',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 400 });
  }
}

// PUT /api/employees/[id] - Update an employee
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json();
    
    // In a real application, you would update this in a database
    // For now, we'll just return a success response
    return NextResponse.json({
      success: true,
      message: 'Employee updated successfully',
      employee: {
        id: params.id,
        ...body
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'Failed to update employee',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 400 });
  }
}

// DELETE /api/employees/[id] - Delete an employee
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // In a real application, you would delete this from a database
    // For now, we'll just return a success response
    return NextResponse.json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'Failed to delete employee',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 400 });
  }
}