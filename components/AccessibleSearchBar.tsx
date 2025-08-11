import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import useDebouncedSearch from './hooks/useDebouncedSearch';
import { AriaAttributes } from 'react';

interface SearchSuggestion {
  id: string;
  text: string;
}

interface SearchBarProps {
  /** Initial value for the search input */
  initialValue?: string;
  /** Called when search is executed (after debounce) */
  onSearch: (value: string) => void;
  /** Called when search is cleared */
  onClear?: () => void;
  /** Debounce delay in milliseconds */
  debounceMs?: number;
  /** Additional CSS classes for the container */
  className?: string;
  /** Placeholder text for the search input */
  placeholder?: string;
  /** Whether the search is currently loading */
  isLoading?: boolean;
  /** Optional array of search suggestions */
  suggestions?: SearchSuggestion[];
  /** Optional sync notification */
  syncStatus?: {
    isSynced: boolean;
    lastSyncedBy?: string;
    timestamp?: number;
  };
  /** Additional ARIA attributes */
  ariaProps?: AriaAttributes;
}

/**
 * An accessible search bar component with debounce, suggestions and loading state
 */
const AccessibleSearchBar: React.FC<SearchBarProps> = ({
  initialValue = '',
  onSearch,
  onClear,
  debounceMs = 300,
  className = '',
  placeholder = 'Search...',
  isLoading = false,
  suggestions = [],
  syncStatus,
  ariaProps,
}) => {
  // Refs for DOM elements
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLUListElement>(null);
  
  // Local state
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [ariaStatus, setAriaStatus] = useState('');
  
  // Use debounced search hook
  const {
    value,
    handleChange,
    handleSearch: triggerSearch,
    handleClear: clearSearch,
    isSearching,
  } = useDebouncedSearch({
    initialValue,
    delay: debounceMs,
    onSearch,
    onClear,
  });
  
  // Show suggestions when input is focused and has value
  useEffect(() => {
    if (isFocused && value && suggestions.length > 0) {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [isFocused, value, suggestions]);
  
  // Handle keyboard navigation
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter to submit search
    if (e.key === 'Enter') {
      if (activeSuggestionIndex >= 0 && activeSuggestionIndex < suggestions.length) {
        // Use the selected suggestion
        const selectedSuggestion = suggestions[activeSuggestionIndex];
        onSearch(selectedSuggestion.text);
        setShowSuggestions(false);
      } else {
        // Use the current input value
        triggerSearch();
      }
      return;
    }
    
    // Escape to close suggestions
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      setActiveSuggestionIndex(-1);
      return;
    }
    
    // Arrow down to navigate suggestions
    if (e.key === 'ArrowDown' && showSuggestions) {
      e.preventDefault(); // Prevent cursor from moving
      const nextIndex = Math.min(activeSuggestionIndex + 1, suggestions.length - 1);
      setActiveSuggestionIndex(nextIndex);
      
      // Set ARIA status for screen readers
      if (nextIndex >= 0 && nextIndex < suggestions.length) {
        setAriaStatus(`Suggestion ${nextIndex + 1} of ${suggestions.length}: ${suggestions[nextIndex].text}`);
      }
      return;
    }
    
    // Arrow up to navigate suggestions
    if (e.key === 'ArrowUp' && showSuggestions) {
      e.preventDefault(); // Prevent cursor from moving
      const prevIndex = Math.max(activeSuggestionIndex - 1, -1);
      setActiveSuggestionIndex(prevIndex);
      
      // Set ARIA status for screen readers
      if (prevIndex >= 0 && prevIndex < suggestions.length) {
        setAriaStatus(`Suggestion ${prevIndex + 1} of ${suggestions.length}: ${suggestions[prevIndex].text}`);
      } else {
        setAriaStatus('');
      }
      return;
    }
  };
  
  // Handle suggestion click
  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    onSearch(suggestion.text);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };
  
  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  return (
    <div className={`relative ${className}`}>
      {/* Search input container with focus styling */}
      <div className={`
        relative flex items-center transition-all duration-200 
        ${isFocused ? 'ring-2 ring-white/30 rounded-md' : ''}
      `}>
        {/* Search icon */}
        <svg 
          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40"
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
          aria-hidden="true"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
          />
        </svg>
        
        {/* Input field */}
        <input 
          ref={inputRef}
          type="search"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="w-full bg-white/10 pl-10 pr-12 py-2 rounded-md border-white/10 border focus:outline-none"
          placeholder={placeholder}
          aria-label="Search"
          aria-autocomplete="list"
          aria-controls={showSuggestions ? "search-suggestions" : undefined}
          aria-activedescendant={
            activeSuggestionIndex >= 0 ? `suggestion-${suggestions[activeSuggestionIndex]?.id}` : undefined
          }
          aria-busy={isLoading || isSearching}
          {...ariaProps}
        />
        
        {/* Clear button */}
        {value && (
          <button 
            onClick={clearSearch}
            className="absolute right-12 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/70"
            aria-label="Clear search"
            type="button"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
              aria-hidden="true"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          </button>
        )}
        
        {/* Loading indicator */}
        {(isLoading || isSearching) && (
          <div className="absolute right-14 top-1/2 transform -translate-y-1/2">
            <div className="h-4 w-4 border-2 border-white/40 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
      
      {/* Search button */}
      <button 
        onClick={triggerSearch}
        className="absolute right-0 top-0 bottom-0 bg-white text-black px-4 py-2 rounded-r-md hover:bg-white/80 transition-all focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Search"
        type="button"
      >
        Search
      </button>
      
      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <ul
          ref={suggestionsRef}
          id="search-suggestions"
          className="absolute z-10 mt-1 w-full bg-gray-800 border border-white/10 rounded-md shadow-lg max-h-60 overflow-y-auto"
          role="listbox"
          aria-label="Search suggestions"
        >
          {suggestions.map((suggestion, index) => (
            <li
              key={suggestion.id}
              id={`suggestion-${suggestion.id}`}
              role="option"
              aria-selected={index === activeSuggestionIndex}
              onClick={() => handleSuggestionClick(suggestion)}
              onMouseEnter={() => setActiveSuggestionIndex(index)}
              className={`px-4 py-2 cursor-pointer ${
                index === activeSuggestionIndex ? 'bg-white/20' : 'hover:bg-white/10'
              }`}
            >
              {suggestion.text}
            </li>
          ))}
        </ul>
      )}
      
      {/* Sync status indicator */}
      {syncStatus && (
        <div className="mt-1 text-xs text-white/40 flex items-center">
          <div className={`w-2 h-2 rounded-full mr-1 ${syncStatus.isSynced ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
          {syncStatus.isSynced 
            ? `Synced ${syncStatus.lastSyncedBy ? `with ${syncStatus.lastSyncedBy}` : ''}`
            : 'Syncing...'
          }
        </div>
      )}
      
      {/* ARIA live region for accessibility */}
      <div 
        className="sr-only" 
        aria-live="polite" 
        aria-atomic="true"
      >
        {ariaStatus}
      </div>
    </div>
  );
};

export default AccessibleSearchBar;