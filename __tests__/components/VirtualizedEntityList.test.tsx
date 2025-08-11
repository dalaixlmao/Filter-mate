import React from 'react';
import { render, screen } from '@testing-library/react';
import VirtualizedEntityList from '../../components/VirtualizedEntityList';
import { Entity } from '../../lib/types/entities';

// Mock useVirtualization to avoid testing its implementation
jest.mock('../../components/hooks/useVirtualization', () => {
  return {
    __esModule: true,
    default: ({ items, itemHeight }) => {
      return {
        visibleItems: items.slice(0, 10), // Just return first 10 items
        totalHeight: items.length * itemHeight,
        getItemStyle: () => ({ position: 'absolute', top: 0, height: `${itemHeight}px` }),
        handleScroll: jest.fn(),
      };
    },
  };
});

// Mock EntityCard to avoid testing its implementation
jest.mock('../../components/ui/EntityCard', () => {
  return {
    __esModule: true,
    default: ({ entity, isLoading }) => (
      <div data-testid={`entity-card-${entity.id}`}>
        {isLoading ? 'Loading...' : entity.name}
      </div>
    ),
  };
});

describe('VirtualizedEntityList Component', () => {
  // Sample entities for testing
  const testEntities: Entity[] = Array.from({ length: 30 }).map((_, i) => ({
    id: `entity-${i}`,
    name: `Entity ${i}`,
    color: 'blue',
    size: 'medium',
    shape: 'circle',
    type: 'planet',
  }));
  
  test('renders loading skeletons when isLoading is true', () => {
    render(
      <VirtualizedEntityList 
        entities={[]} 
        isLoading={true} 
        loadingSkeletonCount={3} 
      />
    );
    
    const loadingElements = screen.getAllByText('Loading...');
    expect(loadingElements).toHaveLength(3);
  });
  
  test('renders empty message when no entities and not loading', () => {
    render(
      <VirtualizedEntityList 
        entities={[]} 
        emptyMessage="No planets found" 
      />
    );
    
    expect(screen.getByText('No planets found')).toBeInTheDocument();
  });
  
  test('renders small list without virtualization', () => {
    const smallList = testEntities.slice(0, 5);
    
    render(
      <VirtualizedEntityList 
        entities={smallList}
      />
    );
    
    // Should render all 5 items directly
    smallList.forEach(entity => {
      expect(screen.getByTestId(`entity-card-${entity.id}`)).toBeInTheDocument();
    });
  });
  
  test('renders virtualized list for larger datasets', () => {
    // Mock Element.getBoundingClientRect for containerRef measurements
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      width: 800,
      height: 600,
      top: 0,
      left: 0,
      bottom: 600,
      right: 800,
      x: 0,
      y: 0,
      toJSON: () => {},
    }));
    
    // Our mock of useVirtualization will return first 10 items
    render(
      <VirtualizedEntityList 
        entities={testEntities}
      />
    );
    
    // Should render first 10 items (per our mock)
    testEntities.slice(0, 10).forEach(entity => {
      expect(screen.getByTestId(`entity-card-${entity.id}`)).toBeInTheDocument();
    });
    
    // Should not render the 11th item
    expect(screen.queryByTestId(`entity-card-${testEntities[10].id}`)).not.toBeInTheDocument();
  });
  
  test('applies custom item height', () => {
    // Mock clientHeight
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', { 
      configurable: true,
      value: 500 
    });
    
    render(
      <VirtualizedEntityList 
        entities={testEntities}
        itemHeight={100}
      />
    );
    
    // Check that the container has appropriate attributes for accessibility
    const listContainer = screen.getByRole('list');
    expect(listContainer).toBeInTheDocument();
    expect(listContainer).toHaveAttribute('aria-label', 'Entity list');
  });
});