# AccessibleSearchBar Component

An accessible, feature-rich search input component with built-in debounce functionality, auto-suggestions, keyboard navigation, and collaborative features.

## Features

- **Debounced Search**: Optimizes performance by reducing search frequency
- **Keyboard Navigation**: Full keyboard support for suggestion navigation
- **Accessibility**: Screen reader optimized with ARIA attributes
- **Auto-suggestions**: Optional dropdown with search suggestions
- **Loading States**: Visual indication of search in progress
- **Collaboration Status**: Shows sync status for collaborative environments
- **Customizable**: Supports various styling and behavior customizations

## Usage

```tsx
import AccessibleSearchBar from '@/components/AccessibleSearchBar';
import { useDispatch } from 'react-redux';
import { setPlanetText } from '@/store/slice';

// Basic usage
function BasicSearch() {
  const dispatch = useDispatch();
  
  const handleSearch = (searchText) => {
    dispatch(setPlanetText(searchText));
  };
  
  return (
    <AccessibleSearchBar
      onSearch={handleSearch}
      placeholder="Search planets..."
    />
  );
}

// Advanced usage with suggestions and collaboration features
function AdvancedSearch() {
  const dispatch = useDispatch();
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Fetch suggestions based on input
  const handleSearch = async (searchText) => {
    dispatch(setPlanetText(searchText));
    
    if (searchText.length >= 2) {
      setIsLoading(true);
      try {
        const results = await fetchSuggestions(searchText);
        setSuggestions(
          results.map(item => ({
            id: item.id,
            text: item.name
          }))
        );
      } finally {
        setIsLoading(false);
      }
    }
  };
  
  return (
    <AccessibleSearchBar
      onSearch={handleSearch}
      onClear={() => setSuggestions([])}
      placeholder="Search planets, moons, asteroids..."
      debounceMs={400}
      isLoading={isLoading}
      suggestions={suggestions}
      syncStatus={{
        isSynced: true,
        lastSyncedBy: 'Collaborator',
        timestamp: Date.now()
      }}
      ariaProps={{
        'aria-describedby': 'search-description'
      }}
    />
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialValue` | `string` | `''` | Initial value for the search input |
| `onSearch` | `(value: string) => void` | Required | Called when search is executed (after debounce) |
| `onClear` | `() => void` | undefined | Called when search is cleared |
| `debounceMs` | `number` | `300` | Debounce delay in milliseconds |
| `className` | `string` | `''` | Additional CSS classes for the container |
| `placeholder` | `string` | `'Search...'` | Placeholder text for the search input |
| `isLoading` | `boolean` | `false` | Whether the search is currently loading |
| `suggestions` | `Array<{ id: string, text: string }>` | `[]` | Array of search suggestions |
| `syncStatus` | `{ isSynced: boolean, lastSyncedBy?: string, timestamp?: number }` | undefined | Optional sync status for collaborative features |
| `ariaProps` | `AriaAttributes` | undefined | Additional ARIA attributes |

## Keyboard Navigation

The component supports the following keyboard controls:

- **Enter**: Execute search or select highlighted suggestion
- **Escape**: Close suggestions dropdown
- **Arrow Down**: Navigate to the next suggestion
- **Arrow Up**: Navigate to the previous suggestion

## Accessibility Features

- ARIA roles and attributes for screen readers
- Live region for announcing suggestion navigation
- Proper keyboard focus management
- Clear visual indication of focused state

## Customization

While the component has a default styling that matches the application theme, you can customize it:

```tsx
// Custom styling example
<AccessibleSearchBar
  onSearch={handleSearch}
  className="my-custom-search"
  // Additional CSS can be added in your stylesheet:
  // .my-custom-search input { ... }
  // .my-custom-search button { ... }
/>
```

## Related Components

- `useDebouncedSearch` - Custom hook that powers the debounce logic
- `FilterTag` - Can be used alongside this component for selected search filters
- `SearchSuggestionProvider` - Optional context provider for advanced suggestion management