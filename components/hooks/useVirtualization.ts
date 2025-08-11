import { useState, useEffect, useCallback } from 'react';

/**
 * Hook to handle virtualization calculations for optimized rendering
 * 
 * @param itemCount Total number of items in the list
 * @param itemHeight Height of each item in pixels
 * @param containerHeight Height of the container in pixels
 * @param overscanCount Number of items to render outside of view (above/below)
 * @returns Object containing virtualization calculations and handlers
 */
export function useVirtualization<T>({
  items,
  itemHeight,
  containerHeight,
  overscanCount = 5,
  initialScrollOffset = 0,
}: {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  overscanCount?: number;
  initialScrollOffset?: number;
}) {
  // Track scroll position
  const [scrollTop, setScrollTop] = useState(initialScrollOffset);
  
  // Calculate which items should be rendered based on scroll position
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscanCount);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscanCount
  );
  
  // Generate array of items that should be visible
  const visibleItems = items.slice(startIndex, endIndex + 1);
  
  // Handle scroll events
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);
  
  // Calculate total height of all items
  const totalHeight = items.length * itemHeight;
  
  // Calculate position styles for each visible item
  const getItemStyle = useCallback((index: number) => {
    return {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      width: '100%',
      height: `${itemHeight}px`,
      transform: `translateY(${(index + startIndex) * itemHeight}px)`,
    };
  }, [itemHeight, startIndex]);
  
  // Update visible range when relevant props change
  useEffect(() => {
    // Reset scroll position when items array changes completely
    if (items.length === 0 && scrollTop > 0) {
      setScrollTop(0);
    }
  }, [items.length, scrollTop]);
  
  return {
    visibleItems,
    startIndex,
    endIndex,
    totalHeight,
    getItemStyle,
    handleScroll,
  };
}

export default useVirtualization;