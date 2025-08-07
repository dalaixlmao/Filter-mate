import { useDispatch } from "react-redux";
import { useState, useRef, useEffect, useCallback } from "react";
import { setPlanetText } from "@/store/slice";
import { debounce } from "lodash";
import websocketService from "@/lib/services/websocketService";

export default function EnhancedSearchBar() {
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const dispatch = useDispatch();
  const inputRef = useRef<HTMLInputElement>(null);

  // Create debounced search function
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((searchText: string) => {
      dispatch(setPlanetText(searchText));
      
      // Sync search text with collaborators
      websocketService.syncFilters({
        planetText: searchText
      });
    }, 300),
    [dispatch]
  );

  // Update search when text changes
  useEffect(() => {
    debouncedSearch(text);
    return () => {
      debouncedSearch.cancel();
    };
  }, [text, debouncedSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // Immediately search without waiting for debounce
      debouncedSearch.cancel();
      dispatch(setPlanetText(text));
      
      // Sync with collaborators
      websocketService.syncFilters({
        planetText: text
      });
      
      inputRef.current?.blur();
    }
  };

  const handleSearch = () => {
    debouncedSearch.cancel();
    dispatch(setPlanetText(text));
    
    // Sync with collaborators
    websocketService.syncFilters({
      planetText: text
    });
    
    inputRef.current?.blur();
  };

  return (
    <div className="mt-8 w-full px-6 md:px-24 flex flex-row justify-center relative">
      <div className={`
        relative flex-1 transition-all duration-200 
        ${isFocused ? 'ring-2 ring-white/30 rounded-md' : ''}
      `}>
        <input 
          ref={inputRef}
          onKeyDown={handleKeyDown}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          value={text}
          className="w-full bg-white/10 px-3 pl-10 py-2 rounded-md border-white/10 border focus:outline-none"
          type="search"
          placeholder="Search planets, moons, asteroids..."
          aria-label="Search planets"
        />
        <svg 
          className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/40"
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
          />
        </svg>
        {text && (
          <button 
            onClick={() => setText('')}
            className="absolute right-12 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/70"
            aria-label="Clear search"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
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
      </div>
      
      <button 
        onClick={handleSearch}
        className="bg-white text-black px-4 py-2 rounded-md ml-2 hover:bg-white/80 transition-all focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Search"
      >
        Search
      </button>
    </div>
  );
}