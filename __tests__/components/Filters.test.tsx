import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import Filters from '../../components/Filters';
import ResponsiveFiltersContainer from '../../components/ResponsiveFiltersContainer';

// Mock the FilterType component since it has its own tests
jest.mock('../../components/FilterType', () => {
  return function MockedFilterType({ name }: { name: string }) {
    return <div data-testid={`filter-type-${name.toLowerCase()}`}>{name} Filter</div>;
  };
});

// Mock the ResponsiveFilterDrawer component
jest.mock('../../components/ui/ResponsiveFilterDrawer', () => {
  return function MockedResponsiveFilterDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    return (
      <div data-testid="responsive-drawer" className={isOpen ? 'drawer-open' : 'drawer-closed'}>
        <button onClick={onClose} data-testid="close-drawer">Close Drawer</button>
      </div>
    );
  };
});

// Mock the window resize event
const mockResizeEvent = () => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024
  });
  window.dispatchEvent(new Event('resize'));
};

const mockMobileResizeEvent = () => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 600
  });
  window.dispatchEvent(new Event('resize'));
};

const mockStore = configureStore([]);

describe('Filters Component', () => {
  let store: any;

  beforeEach(() => {
    store = mockStore({
      counter: {
        colorFilter: [],
        shapeFilter: [],
        sizeFilter: []
      },
      searchPresets: {
        presets: [],
        activePreset: null
      },
      websocket: {
        users: []
      }
    });
  });

  test('renders all filter types', () => {
    render(
      <Provider store={store}>
        <Filters />
      </Provider>
    );

    // Check if the Filters component renders the expected FilterType components
    expect(screen.getByTestId('filter-type-color')).toBeInTheDocument();
    expect(screen.getByTestId('filter-type-shape')).toBeInTheDocument();
    expect(screen.getByTestId('filter-type-size')).toBeInTheDocument();
  });
});

describe('ResponsiveFiltersContainer Component', () => {
  let store: any;

  beforeEach(() => {
    store = mockStore({
      counter: {
        colorFilter: [],
        shapeFilter: [],
        sizeFilter: []
      },
      searchPresets: {
        presets: [],
        activePreset: null
      },
      websocket: {
        users: [
          { id: 'user1', username: 'User 1', isActive: true, lastActive: new Date().toISOString() },
          { id: 'user2', username: 'User 2', isActive: true, lastActive: new Date().toISOString() }
        ]
      }
    });

    // Set default as desktop
    mockResizeEvent();
  });

  test('renders desktop filters on large screens', () => {
    render(
      <Provider store={store}>
        <ResponsiveFiltersContainer />
      </Provider>
    );

    // Should render desktop filters
    expect(screen.getByText(/filters/i)).toBeInTheDocument();
    
    // Should not render mobile filter button
    expect(screen.queryByLabelText(/open filters/i)).not.toBeInTheDocument();
  });

  test('renders mobile filter button on small screens', () => {
    mockMobileResizeEvent();
    
    render(
      <Provider store={store}>
        <ResponsiveFiltersContainer />
      </Provider>
    );

    // Should render mobile filter button
    expect(screen.getByLabelText(/open filters/i)).toBeInTheDocument();
    
    // Should not render desktop filters
    expect(screen.queryByText(/filters/i)).not.toBeInTheDocument();
  });

  test('opens drawer when mobile filter button is clicked', () => {
    mockMobileResizeEvent();
    
    render(
      <Provider store={store}>
        <ResponsiveFiltersContainer />
      </Provider>
    );

    // Initial state - drawer should be closed
    expect(screen.getByTestId('responsive-drawer')).toHaveClass('drawer-closed');
    
    // Click the filter button
    fireEvent.click(screen.getByLabelText(/open filters/i));
    
    // Drawer should be open
    expect(screen.getByTestId('responsive-drawer')).toHaveClass('drawer-open');
  });

  test('closes drawer when close button is clicked', () => {
    mockMobileResizeEvent();
    
    render(
      <Provider store={store}>
        <ResponsiveFiltersContainer />
      </Provider>
    );
    
    // Open the drawer first
    fireEvent.click(screen.getByLabelText(/open filters/i));
    expect(screen.getByTestId('responsive-drawer')).toHaveClass('drawer-open');
    
    // Close the drawer
    fireEvent.click(screen.getByTestId('close-drawer'));
    
    // Drawer should be closed
    expect(screen.getByTestId('responsive-drawer')).toHaveClass('drawer-closed');
  });

  test('shows active collaborators', () => {
    render(
      <Provider store={store}>
        <ResponsiveFiltersContainer />
      </Provider>
    );

    // Should show user avatars (first letters) or indicators
    expect(screen.getByText('U')).toBeInTheDocument();
    
    // On mobile it shows as a badge
    mockMobileResizeEvent();
    
    render(
      <Provider store={store}>
        <ResponsiveFiltersContainer />
      </Provider>
    );
    
    // Badge should show number of active users
    expect(screen.getByText('2')).toBeInTheDocument();
  });
});