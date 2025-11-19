import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AdvancedFilter } from '../AdvancedFilter';

// Mock the GlassCard and GlassButton components
jest.mock('@/components/ui', () => ({
  GlassCard: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  GlassButton: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>{children}</button>
  )
}));

describe('AdvancedFilter', () => {
  const mockFilterOptions = [
    { id: 'department', label: 'Department', type: 'select', options: ['Engineering', 'Marketing', 'Sales'] },
    { id: 'performance', label: 'Performance', type: 'range', min: 0, max: 100 },
    { id: 'position', label: 'Position', type: 'text' }
  ];

  const mockOnFilterChange = jest.fn();

  beforeEach(() => {
    mockOnFilterChange.mockClear();
  });

  it('renders filter button correctly', () => {
    render(
      <AdvancedFilter 
        onFilterChange={mockOnFilterChange}
        filterOptions={mockFilterOptions}
      />
    );

    expect(screen.getByText('Filters')).toBeInTheDocument();
  });

  it('opens filter panel when button is clicked', () => {
    render(
      <AdvancedFilter 
        onFilterChange={mockOnFilterChange}
        filterOptions={mockFilterOptions}
      />
    );

    const filterButton = screen.getByText('Filters');
    fireEvent.click(filterButton);

    expect(screen.getByText('Search filters...')).toBeInTheDocument();
  });

  it('applies text filter correctly', () => {
    render(
      <AdvancedFilter 
        onFilterChange={mockOnFilterChange}
        filterOptions={mockFilterOptions}
      />
    );

    // Open the filter panel
    const filterButton = screen.getByText('Filters');
    fireEvent.click(filterButton);

    // Find the position text input and enter a value
    const positionInput = screen.getByPlaceholderText('Enter position...');
    fireEvent.change(positionInput, { target: { value: 'Manager' } });

    // Click apply button
    const applyButton = screen.getByText('Apply Filters');
    fireEvent.click(applyButton);

    // Verify the filter change callback was called
    expect(mockOnFilterChange).toHaveBeenCalledWith([
      { id: 'position', value: 'Manager', label: 'Position' }
    ]);
  });

  it('clears filters when clear button is clicked', () => {
    render(
      <AdvancedFilter 
        onFilterChange={mockOnFilterChange}
        filterOptions={mockFilterOptions}
      />
    );

    // Open the filter panel
    const filterButton = screen.getByText('Filters');
    fireEvent.click(filterButton);

    // Apply a filter first
    const positionInput = screen.getByPlaceholderText('Enter position...');
    fireEvent.change(positionInput, { target: { value: 'Manager' } });

    const applyButton = screen.getByText('Apply Filters');
    fireEvent.click(applyButton);

    // Now clear the filters
    const clearButton = screen.getByText('Clear all');
    fireEvent.click(clearButton);

    // Verify the filter change callback was called with empty array
    expect(mockOnFilterChange).toHaveBeenCalledWith([]);
  });
});