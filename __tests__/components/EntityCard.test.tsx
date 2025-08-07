import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import axios from 'axios';
import EntityCard from '../../components/ui/EntityCard';
import { Entity } from '../../lib/types/entities';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: any) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt} />;
  },
}));

const mockStore = configureStore([]);

describe('EntityCard Component', () => {
  let store: any;
  const mockEntity: Entity = {
    id: 'planet-1',
    name: 'Earth',
    color: 'blue',
    size: 'medium',
    shape: 'round',
    type: 'planet'
  };

  beforeEach(() => {
    store = mockStore({
      counter: {}
    });
    store.dispatch = jest.fn();

    // Setup mock responses for API calls
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes('colors')) {
        return Promise.resolve({ data: [{ name: 'Blue' }] });
      } else if (url.includes('shapes')) {
        return Promise.resolve({ data: [{ name: 'Round' }] });
      } else if (url.includes('sizes')) {
        return Promise.resolve({ data: [{ name: 'Medium' }] });
      }
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders entity card with correct information', async () => {
    render(
      <Provider store={store}>
        <EntityCard entity={mockEntity} />
      </Provider>
    );

    expect(screen.getByText('Earth')).toBeInTheDocument();
    
    // Wait for API data to load
    await waitFor(() => {
      expect(screen.getByText(/earth is a round and medium planet with blue color/i)).toBeInTheDocument();
    });
  });

  test('renders loading skeleton when isLoading is true', () => {
    render(
      <Provider store={store}>
        <EntityCard entity={mockEntity} isLoading={true} />
      </Provider>
    );

    // Should find animation/skeleton elements
    expect(screen.getByTestId('entity-card')).toHaveClass('animate-pulse');
  });

  test('renders compact variant correctly', async () => {
    render(
      <Provider store={store}>
        <EntityCard entity={mockEntity} variant="compact" />
      </Provider>
    );

    expect(screen.getByText('Earth')).toBeInTheDocument();
    expect(screen.getByText('planet')).toBeInTheDocument();
    
    // Compact view shouldn't have the description
    await waitFor(() => {
      expect(screen.queryByText(/earth is a round and medium planet with blue color/i)).not.toBeInTheDocument();
    });
  });

  test('renders detailed variant with image', async () => {
    render(
      <Provider store={store}>
        <EntityCard entity={mockEntity} variant="detailed" />
      </Provider>
    );

    expect(screen.getByText('Earth')).toBeInTheDocument();
    
    // Should display entity image
    expect(screen.getByAltText('Earth')).toBeInTheDocument();
    
    // Should display detailed information
    await waitFor(() => {
      expect(screen.getByText(/round · medium · blue/i)).toBeInTheDocument();
    });
  });

  test('calls onClick handler when card is clicked', async () => {
    const handleClick = jest.fn();
    
    render(
      <Provider store={store}>
        <EntityCard entity={mockEntity} onClick={handleClick} />
      </Provider>
    );

    const card = screen.getByText('Earth').closest('div');
    await userEvent.click(card!);
    
    expect(handleClick).toHaveBeenCalledWith(mockEntity);
  });

  test('displays asteroid-specific details for asteroid type', async () => {
    const asteroidEntity: Entity = {
      ...mockEntity,
      type: 'asteroid',
      composition: 'metallic',
    };

    render(
      <Provider store={store}>
        <EntityCard entity={asteroidEntity} variant="detailed" />
      </Provider>
    );

    // Should display asteroid-specific information
    await waitFor(() => {
      expect(screen.getByText(/composition: metallic/i)).toBeInTheDocument();
    });
  });

  test('displays moon-specific details for moon type', async () => {
    const moonEntity: Entity = {
      ...mockEntity,
      type: 'moon',
      orbitsPlanet: 'Jupiter',
    };

    render(
      <Provider store={store}>
        <EntityCard entity={moonEntity} variant="detailed" />
      </Provider>
    );

    // Should display moon-specific information
    await waitFor(() => {
      expect(screen.getByText(/orbits: jupiter/i)).toBeInTheDocument();
    });
  });

  test('handles API errors gracefully', async () => {
    // Make one of the API calls fail
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes('colors')) {
        return Promise.reject(new Error('API error'));
      } else if (url.includes('shapes')) {
        return Promise.resolve({ data: [{ name: 'Round' }] });
      } else if (url.includes('sizes')) {
        return Promise.resolve({ data: [{ name: 'Medium' }] });
      }
      return Promise.reject(new Error('Unknown URL'));
    });

    render(
      <Provider store={store}>
        <EntityCard entity={mockEntity} />
      </Provider>
    );

    // Component should not crash
    expect(screen.getByText('Earth')).toBeInTheDocument();
    
    // Wait for dispatch to be called with error handling
    await waitFor(() => {
      expect(store.dispatch).toHaveBeenCalledWith(expect.anything());
    });
  });
});