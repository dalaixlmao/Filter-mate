import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import EnhancedSearchBar from '../../components/EnhancedSearchBar';
import { setPlanetText } from '../../store/slice';

// Mock debounce to execute immediately in tests
jest.mock('lodash', () => ({
  ...jest.requireActual('lodash'),
  debounce: (fn: Function) => {
    fn.cancel = jest.fn();
    return fn;
  },
}));

// Mock the websocket service
jest.mock('../../lib/services/websocketService', () => ({
  syncFilters: jest.fn(),
}));

const mockStore = configureStore([]);

describe('EnhancedSearchBar Component', () => {
  let store: any;

  beforeEach(() => {
    store = mockStore({
      counter: {
        planetText: '',
      },
    });
    store.dispatch = jest.fn();
  });

  test('renders search input and button', () => {
    render(
      <Provider store={store}>
        <EnhancedSearchBar />
      </Provider>
    );

    expect(screen.getByPlaceholderText(/search planets/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  test('updates search text on input change', async () => {
    render(
      <Provider store={store}>
        <EnhancedSearchBar />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search planets/i);
    await userEvent.type(searchInput, 'Mars');

    // Check that setPlanetText action was dispatched with correct text
    await waitFor(() => {
      expect(store.dispatch).toHaveBeenCalledWith(setPlanetText('Mars'));
    });
  });

  test('dispatches search action on Enter key press', () => {
    render(
      <Provider store={store}>
        <EnhancedSearchBar />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search planets/i);
    fireEvent.change(searchInput, { target: { value: 'Jupiter' } });
    fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

    expect(store.dispatch).toHaveBeenCalledWith(setPlanetText('Jupiter'));
  });

  test('dispatches search action on button click', () => {
    render(
      <Provider store={store}>
        <EnhancedSearchBar />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search planets/i);
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'Venus' } });
    fireEvent.click(searchButton);

    expect(store.dispatch).toHaveBeenCalledWith(setPlanetText('Venus'));
  });

  test('clears input when clear button is clicked', async () => {
    render(
      <Provider store={store}>
        <EnhancedSearchBar />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search planets/i);
    
    // Enter text first
    await userEvent.type(searchInput, 'Neptune');
    
    // The clear button should appear
    const clearButton = screen.getByLabelText('Clear search');
    expect(clearButton).toBeInTheDocument();
    
    // Click the clear button
    fireEvent.click(clearButton);
    
    // Input should be empty
    expect(searchInput).toHaveValue('');
    
    // After clearing, setPlanetText should be called with empty string
    await waitFor(() => {
      expect(store.dispatch).toHaveBeenCalledWith(setPlanetText(''));
    });
  });

  test('adds focus styling when input is focused', () => {
    render(
      <Provider store={store}>
        <EnhancedSearchBar />
      </Provider>
    );

    const searchInput = screen.getByPlaceholderText(/search planets/i);
    const inputContainer = searchInput.parentElement;
    
    // Before focus
    expect(inputContainer).not.toHaveClass('ring-2');
    
    // Focus the input
    fireEvent.focus(searchInput);
    expect(inputContainer).toHaveClass('ring-2');
    
    // Blur the input
    fireEvent.blur(searchInput);
    expect(inputContainer).not.toHaveClass('ring-2');
  });
});