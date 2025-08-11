# VirtualizedEntityList Component

A high-performance virtualized list component for rendering large sets of entities with improved memory usage and render performance. This component only renders the items that are currently visible in the viewport, plus a small overscan buffer, significantly improving performance for large datasets.

## Features

- **Virtualized Rendering**: Only renders visible items to improve performance
- **Automatic Height Calculation**: Adjusts to container size
- **Loading States**: Displays skeleton loading states
- **Empty States**: Shows customizable empty state message
- **Multiple Variants**: Supports different display modes
- **Accessibility**: Properly structured with ARIA roles

## Usage

```tsx
import VirtualizedEntityList from '@/components/VirtualizedEntityList';
import { Entity } from '@/lib/types/entities';

// Example data
const entities: Entity[] = [
  {
    id: 'mars',
    name: 'Mars',
    color: 'red',
    size: 'medium',
    shape: 'sphere',
    type: 'planet'
  },
  // More entities...
];

// Basic usage
function PlanetsList() {
  return (
    <VirtualizedEntityList
      entities={entities}
      onEntityClick={(entity) => console.log('Selected:', entity.name)}
    />
  );
}

// With all options
function DetailedPlanetsList() {
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Fetch data
    fetchPlanets().then(data => {
      setEntities(data);
      setIsLoading(false);
    });
  }, []);
  
  return (
    <div className="h-96"> {/* Container with fixed height */}
      <VirtualizedEntityList
        entities={entities}
        onEntityClick={handleEntitySelect}
        isLoading={isLoading}
        loadingSkeletonCount={5}
        emptyMessage="No planets match your search"
        variant="detailed"
        itemHeight={120} // For detailed variant
      />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `entities` | `Entity[]` | Required | Array of entities to render |
| `onEntityClick` | `(entity: Entity) => void` | undefined | Function called when an entity is clicked |
| `isLoading` | `boolean` | `false` | Whether the data is currently loading |
| `loadingSkeletonCount` | `number` | `5` | Number of skeleton items to show while loading |
| `emptyMessage` | `string` | `'No items found'` | Message to show when entities array is empty |
| `variant` | `'default' \| 'compact' \| 'detailed'` | `'default'` | Visual style variant to use |
| `className` | `string` | `''` | Additional CSS classes for each item |
| `itemHeight` | `number` | `80` | Height of each item in pixels |
| `containerClassName` | `string` | `''` | Additional CSS classes for the container |

## Performance Considerations

- For optimal performance, the container should have a fixed or calculable height
- For small lists (fewer than 20 items), virtualization is automatically disabled
- The component automatically handles window resizing
- Consider adjusting `itemHeight` based on your content density and variant choice

## Accessibility

The component is built with accessibility in mind:
- Proper ARIA roles and labels
- Keyboard navigable
- Screen reader friendly structure

## Related Components

- `EntityCard` - Used internally to render each entity
- `useVirtualization` - Custom hook that powers the virtualization logic