import { useState, useEffect, useCallback } from 'react';

/**
 * A custom hook for debouncing search input and handling searches
 * 
 * @param initialValue Initial search value
 * @param delay Debounce delay in milliseconds
 * @param onSearch Callback function to execute when search is performed
 * @returns Object containing search value, handlers and loading state
 */
export function useDebouncedSearch<T = unknown>({
  initialValue = '',
  delay = 300,
  onSearch,
  onClear,
}: {
  initialValue?: string;
  delay?: number;
  onSearch: (value: string) => void | Promise<T>;
  onClear?: () => void;
}) {
  const [value, setValue] = useState(initialValue);
  const [debouncedValue, setDebouncedValue] = useState(initialValue);
  const [isSearching, setIsSearching] = useState(false);
  
  // Update debounced value when input value changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => clearTimeout(timer);
  }, [value, delay]);
  
  // Execute search when debounced value changes
  useEffect(() => {
    // Skip the initial render
    if (debouncedValue === initialValue && initialValue === '') return;
    
    const performSearch = async () => {
      setIsSearching(true);
      try {
        await onSearch(debouncedValue);
      } finally {
        setIsSearching(false);
      }
    };
    
    performSearch();
  }, [debouncedValue, initialValue, onSearch]);
  
  // Handler for input changes
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  }, []);
  
  // Handler for search submissions
  const handleSearch = useCallback(() => {
    onSearch(value);
  }, [value, onSearch]);
  
  // Handler for clearing the search
  const handleClear = useCallback(() => {
    setValue('');
    if (onClear) onClear();
  }, [onClear]);
  
  return {
    value,
    debouncedValue,
    setValue,
    handleChange,
    handleSearch,
    handleClear,
    isSearching,
  };
}

export default useDebouncedSearch;