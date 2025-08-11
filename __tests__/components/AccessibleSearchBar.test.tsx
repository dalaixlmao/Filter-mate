import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AccessibleSearchBar from '../../components/AccessibleSearchBar';

// Mock timers for debounce testing
jest.useFakeTimers();

describe('AccessibleSearchBar Component', () => {
  // Mock functions
  const mockOnSearch = jest.fn();
  const mockOnClear = jest.fn();
  
  // Common suggestions
  const testSuggestions = [
    { id: '1', text: 'Mars' },
    { id: '2', text: 'Jupiter' },
    { id: '3', text: 'Saturn' },
  ];
  
  // Reset mocks before each test
  beforeEach(() => {
    mockOnSearch.mockClear();
    mockOnClear.mockClear();
  });
  
  test('renders with placeholder text', () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        placeholder="Search planets..."
      />
    );
    
    expect(screen.getByPlaceholderText('Search planets...')).toBeInTheDocument();
  });
  
  test('calls onSearch when search button is clicked', async () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        initialValue="Mars"
      />
    );
    
    fireEvent.click(screen.getByText('Search'));
    expect(mockOnSearch).toHaveBeenCalledWith('Mars');
  });
  
  test('calls onSearch when Enter key is pressed', async () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        initialValue="Mars"
      />
    );
    
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
    expect(mockOnSearch).toHaveBeenCalledWith('Mars');
  });
  
  test('calls onClear when clear button is clicked', async () => {
    const { rerender } = render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        onClear={mockOnClear}
        initialValue="Mars"
      />
    );
    
    // Clear button should be visible with text
    const clearButton = screen.getByLabelText('Clear search');
    expect(clearButton).toBeInTheDocument();
    
    // Click clear button
    fireEvent.click(clearButton);
    expect(mockOnClear).toHaveBeenCalled();
  });
  
  test('debounces search input', async () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        debounceMs={300}
      />
    );
    
    // Type in search input
    await userEvent.type(screen.getByRole('searchbox'), 'Mars');
    
    // Search should not be called immediately
    expect(mockOnSearch).not.toHaveBeenCalled();
    
    // Fast-forward timers
    act(() => {
      jest.advanceTimersByTime(300);
    });
    
    // Now search should be called
    expect(mockOnSearch).toHaveBeenCalledWith('Mars');
  });
  
  test('shows and hides suggestions correctly', async () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        suggestions={testSuggestions}
        initialValue="M"
      />
    );
    
    // Focus the input to show suggestions
    fireEvent.focus(screen.getByRole('searchbox'));
    
    // Suggestions should be visible
    expect(screen.getByText('Mars')).toBeInTheDocument();
    
    // Click outside to hide suggestions
    fireEvent.mouseDown(document.body);
    
    // Wait for any animations or transitions
    act(() => {
      jest.advanceTimersByTime(100);
    });
    
    // Suggestions should not be visible
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
  
  test('navigates suggestions with keyboard', async () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        suggestions={testSuggestions}
        initialValue="M"
      />
    );
    
    // Focus the input to show suggestions
    fireEvent.focus(screen.getByRole('searchbox'));
    
    // Press down arrow to highlight first suggestion
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'ArrowDown' });
    
    // First suggestion should be highlighted (aria-selected="true")
    expect(screen.getByText('Mars').parentElement).toHaveAttribute('aria-selected', 'true');
    
    // Press down arrow again to move to second suggestion
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'ArrowDown' });
    
    // Second suggestion should be highlighted
    expect(screen.getByText('Jupiter').parentElement).toHaveAttribute('aria-selected', 'true');
    
    // Press Enter to select highlighted suggestion
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Enter' });
    
    // onSearch should be called with selected suggestion text
    expect(mockOnSearch).toHaveBeenCalledWith('Jupiter');
  });
  
  test('shows loading indicator when isLoading is true', () => {
    render(
      <AccessibleSearchBar
        onSearch={mockOnSearch}
        isLoading={true}
      />
    );
    
    // Should find a loading spinner (identified by its animation class)
    const loadingSpinner = document.querySelector('.animate-spin');
    expect(loadingSpinner).toBeInTheDocument();
  });
});