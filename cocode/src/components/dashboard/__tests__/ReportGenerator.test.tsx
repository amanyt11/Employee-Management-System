import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReportGenerator } from '../ReportGenerator';

// Mock the GlassCard and GlassButton components
jest.mock('@/components/ui', () => ({
  GlassCard: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  GlassButton: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>{children}</button>
  )
}));

// Mock the download functionality
Object.defineProperty(global.URL, 'createObjectURL', {
  value: jest.fn(() => 'blob:test'),
  writable: true
});

Object.defineProperty(global.URL, 'revokeObjectURL', {
  value: jest.fn(),
  writable: true
});

describe('ReportGenerator', () => {
  const mockEmployees = [
    {
      id: '1',
      firstName: 'John',
      lastName: 'Doe',
      position: 'Software Engineer',
      department: 'Engineering',
      email: 'john.doe@example.com',
      hireDate: new Date('2020-01-15'),
      performance: {
        overall: 85,
        productivity: 90,
        communication: 80,
        teamwork: 85
      },
      skills: [{ name: 'JavaScript', level: 90 }],
      projects: ['Project A'],
      managerId: null
    },
    {
      id: '2',
      firstName: 'Jane',
      lastName: 'Smith',
      position: 'Product Manager',
      department: 'Product',
      email: 'jane.smith@example.com',
      hireDate: new Date('2019-03-22'),
      performance: {
        overall: 92,
        productivity: 88,
        communication: 95,
        teamwork: 90
      },
      skills: [{ name: 'Product Management', level: 95 }],
      projects: ['Project B'],
      managerId: null
    }
  ];

  const mockDepartments = [
    { id: '1', name: 'Engineering' },
    { id: '2', name: 'Product' }
  ];

  it('renders report generator correctly', () => {
    render(
      <ReportGenerator 
        employees={mockEmployees}
        departments={mockDepartments}
      />
    );

    expect(screen.getByText('Report Generator')).toBeInTheDocument();
    expect(screen.getByText('PDF Report')).toBeInTheDocument();
    expect(screen.getByText('CSV Export')).toBeInTheDocument();
    expect(screen.getByText('Excel Format')).toBeInTheDocument();
  });

  it('generates PDF report when button is clicked', () => {
    render(
      <ReportGenerator 
        employees={mockEmployees}
        departments={mockDepartments}
      />
    );

    // Select PDF report type
    const pdfButton = screen.getByText('PDF Report');
    fireEvent.click(pdfButton);

    // Click generate report
    const generateButton = screen.getByText('Generate Report');
    fireEvent.click(generateButton);

    // Check if generating state is shown
    expect(screen.getByText('Generating...')).toBeInTheDocument();
  });

  it('generates CSV report when button is clicked', () => {
    render(
      <ReportGenerator 
        employees={mockEmployees}
        departments={mockDepartments}
      />
    );

    // Select CSV report type
    const csvButton = screen.getByText('CSV Export');
    fireEvent.click(csvButton);

    // Click generate report
    const generateButton = screen.getByText('Generate Report');
    fireEvent.click(generateButton);

    // Check if generating state is shown
    expect(screen.getByText('Generating...')).toBeInTheDocument();
  });

  it('shows report includes information', () => {
    render(
      <ReportGenerator 
        employees={mockEmployees}
        departments={mockDepartments}
      />
    );

    expect(screen.getByText('Report Includes:')).toBeInTheDocument();
    expect(screen.getByText('• Employee directory with contact information')).toBeInTheDocument();
    expect(screen.getByText('• Performance metrics and analytics')).toBeInTheDocument();
  });
});