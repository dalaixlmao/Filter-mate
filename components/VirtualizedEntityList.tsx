import { useState, useCallback, useRef, useEffect, memo } from 'react';
import { Entity } from '@/lib/types/entities';
import EntityCard from './ui/EntityCard';
import useVirtualization from './hooks/useVirtualization';

interface VirtualizedEntityListProps {
  entities: Entity[];
  onEntityClick?: (entity: Entity) => void;
  isLoading?: boolean;
  loadingSkeletonCount?: number;
  emptyMessage?: string;
  variant?: 'default' | 'compact' | 'detailed';
  className?: string;
  itemHeight?: number;
  containerClassName?: string;
}

/**
 * A high-performance virtualized list component for rendering large sets of entities
 * with improved memory usage and render performance.
 */
const VirtualizedEntityList = ({
  entities,
  onEntityClick,
  isLoading = false,
  loadingSkeletonCount = 5,
  emptyMessage = 'No items found',
  variant = 'default',
  className = '',
  itemHeight = 80, // Default height of each item in pixels
  containerClassName = '',
}: VirtualizedEntityListProps) => {
  // Container ref for measuring available height
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track container dimensions
  const [containerHeight, setContainerHeight] = useState(500); // Default height
  
  // Update container height on resize and initial render
  useEffect(() => {
    const updateContainerHeight = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
      }
    };
    
    // Set initial height
    updateContainerHeight();
    
    // Add resize listener
    window.addEventListener('resize', updateContainerHeight);
    
    // Cleanup
    return () => window.removeEventListener('resize', updateContainerHeight);
  }, []);
  
  // Create a virtualization helper with our data
  const {
    visibleItems,
    totalHeight,
    getItemStyle,
    handleScroll
  } = useVirtualization({
    items: entities,
    itemHeight,
    containerHeight,
    overscanCount: 5, // Render 5 items outside of the visible area
  });
  
  // Skip virtualization for small lists
  const shouldVirtualize = entities.length > 20;
  
  // Handle clicks on entities
  const handleEntityClick = useCallback((entity: Entity) => {
    if (onEntityClick) {
      onEntityClick(entity);
    }
  }, [onEntityClick]);
  
  // Loading state
  if (isLoading) {
    return (
      <div className={className}>
        {Array.from({ length: loadingSkeletonCount }).map((_, idx) => (
          <EntityCard 
            key={`skeleton-${idx}`} 
            entity={{ id: `skeleton-${idx}`, name: '', color: '', size: '', shape: '', type: 'planet' } as Entity}
            isLoading={true}
          />
        ))}
      </div>
    );
  }
  
  // Empty state
  if (entities.length === 0) {
    return (
      <div className={`p-6 text-center text-white/60 ${className}`}>
        {emptyMessage}
      </div>
    );
  }
  
  // Small lists don't need virtualization
  if (!shouldVirtualize) {
    return (
      <div className={className}>
        {entities.map((entity) => (
          <EntityCard
            key={entity.id}
            entity={entity}
            variant={variant}
            onClick={handleEntityClick}
          />
        ))}
      </div>
    );
  }
  
  // Virtualized list for larger data sets
  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className={`overflow-y-auto relative ${containerClassName}`}
      style={{ height: '100%' }}
      role="list"
      aria-label="Entity list"
    >
      {/* Spacer div for scroll area */}
      <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
        {visibleItems.map((entity, index) => (
          <div 
            key={entity.id}
            style={getItemStyle(index)}
            className={className}
            role="listitem"
          >
            <EntityCard
              entity={entity}
              variant={variant}
              onClick={handleEntityClick}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(VirtualizedEntityList);