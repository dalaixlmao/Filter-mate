# SearchPage Component

A modern, high-performance search interface for exploring space entities (planets, moons, and asteroids) with filtering, collaborative features, and real-time synchronization.

## Features

- **Virtualized Results List**: High-performance rendering of large result sets
- **Faceted Search**: Filter by multiple attributes (color, size, shape)
- **Real-time Collaboration**: Synchronizes search and filters between users
- **Responsive Design**: Works on mobile and desktop devices
- **Accessible Interface**: Follows WCAG guidelines for accessibility
- **Recent Searches**: Saves recent searches for quick access
- **Loading States**: Visual feedback during data fetching

## Usage

This page is a complete Next.js client-side rendered page. To use it:

1. Import the component in your Next.js app directory structure
2. Ensure Redux store is properly configured
3. Set up required API endpoints

```tsx
// Add to your app router configuration
// app/search/page.tsx
export { default } from '@/app/search/page';

// Make sure routes are properly set up
// next.config.mjs
const nextConfig = {
  // ...other config
  async redirects() {
    return [
      {
        source: '/search',
        destination: '/search',
        permanent: true,
      },
    ];
  },
};
```

## Redux Integration

The search page integrates with the Redux store for state management. It uses:

- `counter/setPlanetText` for search text
- `counter/setColorFilter` for color filters
- `counter/setSizeFilter` for size filters
- `counter/setShapeFilter` for shape filters

## API Requirements

The component expects the following API endpoints:

- `https://api-planets.vercel.app/planets`: Returns entity data
- `https://api-planets.vercel.app/colors`: Returns available color options
- `https://api-planets.vercel.app/sizes`: Returns available size options
- `https://api-planets.vercel.app/shapes`: Returns available shape options

## Websocket Integration

Real-time collaboration is enabled through websockets:

```tsx
// Initialize connection
websocketService.initialize(appDispatch);
websocketService.connect('space-explorer-default', username);

// Sync filter changes
websocketService.syncFilters({
  planetText: searchText,
  colorFilter: newFilters,
  // etc...
});
```

## Performance Optimizations

- **Virtualized List**: Only renders visible items in the viewport
- **Debounced Search**: Reduces API calls during typing
- **Memoized Filtering**: Prevents unnecessary re-filtering
- **Optimistic UI Updates**: Updates UI before server confirmation
- **Code Splitting**: Page is loaded on demand in Next.js app router

## Accessibility Features

- **Semantic HTML**: Proper heading structure and landmarks
- **ARIA Attributes**: Enhanced screen reader support
- **Keyboard Navigation**: Full keyboard support for all interactions
- **Focus Management**: Visual indicators for focused elements
- **Color Contrast**: Meets WCAG AA standards

## State Management

The component manages several state variables:

```tsx
// Entity data
const [entities, setEntities] = useState<Entity[]>([]);
const [filteredEntities, setFilteredEntities] = useState<Entity[]>([]);

// Filter state
const [searchValue, setSearchValue] = useState('');
const [availableFilters, setAvailableFilters] = useState({
  colors: [],
  sizes: [],
  shapes: []
});

// UI state
const [isLoading, setIsLoading] = useState(true);
const [recentSearches, setRecentSearches] = useState<string[]>([]);
const [syncStatus, setSyncStatus] = useState({
  isSynced: true,
  lastSyncedBy: '',
  timestamp: Date.now()
});
```

## Component Structure

```
SearchPage
├── LoadingOverlay (conditional)
├── Header
│   └── AccessibleSearchBar
├── AppliedFilters
│   └── FilterTag (multiple)
└── Content
    ├── FiltersPanel
    │   ├── ColorFilters
    │   │   └── FilterTag (multiple)
    │   ├── SizeFilters
    │   │   └── FilterTag (multiple)
    │   └── ShapeFilters
    │       └── FilterTag (multiple)
    └── ResultsPanel
        ├── ResultsHeader
        └── VirtualizedEntityList
            └── EntityCard (virtualized)
```

## Future Enhancements

- Add sorting options for results
- Implement saved searches feature
- Add advanced filtering with ranges and boolean operators
- Integrate with analytics to track popular searches
- Add voice search capability