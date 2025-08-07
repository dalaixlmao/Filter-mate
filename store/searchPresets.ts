import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "./store";
import { Attributes } from "@/lib/types";

export interface SearchPreset {
  id: string;
  name: string;
  planetText: string;
  colorFilter: Attributes[];
  sizeFilter: Attributes[];
  shapeFilter: Attributes[];
  createdAt: string;
  updatedAt: string;
}

interface SearchPresetState {
  presets: SearchPreset[];
  isLoading: boolean;
  error: string | null;
  activePreset: string | null; // ID of the active preset
}

// Mock backend storage - in a real app, this would be API calls
const localStorageKey = 'space_explorer_search_presets';

// Async thunks
export const fetchPresets = createAsyncThunk(
  'searchPresets/fetchPresets',
  async () => {
    try {
      // Simulate API latency
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const savedPresets = localStorage.getItem(localStorageKey);
      if (!savedPresets) return [];
      return JSON.parse(savedPresets) as SearchPreset[];
    } catch (error) {
      throw new Error('Failed to fetch saved search presets');
    }
  }
);

export const savePreset = createAsyncThunk(
  'searchPresets/savePreset',
  async (preset: Omit<SearchPreset, 'id' | 'createdAt' | 'updatedAt'>, { getState }) => {
    try {
      // Simulate API latency
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const state = getState() as RootState;
      const existingPresets = state.searchPresets.presets;
      
      const newPreset: SearchPreset = {
        ...preset,
        id: `preset_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const updatedPresets = [...existingPresets, newPreset];
      localStorage.setItem(localStorageKey, JSON.stringify(updatedPresets));
      
      return newPreset;
    } catch (error) {
      throw new Error('Failed to save search preset');
    }
  }
);

export const updatePreset = createAsyncThunk(
  'searchPresets/updatePreset',
  async (preset: SearchPreset, { getState }) => {
    try {
      // Simulate API latency
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const state = getState() as RootState;
      const existingPresets = state.searchPresets.presets;
      
      const updatedPreset = {
        ...preset,
        updatedAt: new Date().toISOString()
      };
      
      const updatedPresets = existingPresets.map(p => 
        p.id === preset.id ? updatedPreset : p
      );
      
      localStorage.setItem(localStorageKey, JSON.stringify(updatedPresets));
      return updatedPreset;
    } catch (error) {
      throw new Error('Failed to update search preset');
    }
  }
);

export const deletePreset = createAsyncThunk(
  'searchPresets/deletePreset',
  async (presetId: string, { getState }) => {
    try {
      // Simulate API latency
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const state = getState() as RootState;
      const existingPresets = state.searchPresets.presets;
      
      const updatedPresets = existingPresets.filter(p => p.id !== presetId);
      localStorage.setItem(localStorageKey, JSON.stringify(updatedPresets));
      
      return presetId;
    } catch (error) {
      throw new Error('Failed to delete search preset');
    }
  }
);

const initialState: SearchPresetState = {
  presets: [],
  isLoading: false,
  error: null,
  activePreset: null
};

const searchPresetsSlice = createSlice({
  name: 'searchPresets',
  initialState,
  reducers: {
    setActivePreset: (state, action: PayloadAction<string | null>) => {
      state.activePreset = action.payload;
    },
    clearActivePreset: (state) => {
      state.activePreset = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch presets
    builder.addCase(fetchPresets.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchPresets.fulfilled, (state, action) => {
      state.isLoading = false;
      state.presets = action.payload;
    });
    builder.addCase(fetchPresets.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to fetch presets';
    });
    
    // Save preset
    builder.addCase(savePreset.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(savePreset.fulfilled, (state, action) => {
      state.isLoading = false;
      state.presets.push(action.payload);
    });
    builder.addCase(savePreset.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to save preset';
    });
    
    // Update preset
    builder.addCase(updatePreset.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(updatePreset.fulfilled, (state, action) => {
      state.isLoading = false;
      const index = state.presets.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.presets[index] = action.payload;
      }
    });
    builder.addCase(updatePreset.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to update preset';
    });
    
    // Delete preset
    builder.addCase(deletePreset.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(deletePreset.fulfilled, (state, action) => {
      state.isLoading = false;
      state.presets = state.presets.filter(p => p.id !== action.payload);
      // If the active preset is deleted, clear it
      if (state.activePreset === action.payload) {
        state.activePreset = null;
      }
    });
    builder.addCase(deletePreset.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Failed to delete preset';
    });
  }
});

export const { setActivePreset, clearActivePreset } = searchPresetsSlice.actions;

export const selectPresets = (state: RootState) => state.searchPresets.presets;
export const selectActivePreset = (state: RootState) => {
  const activePresetId = state.searchPresets.activePreset;
  if (!activePresetId) return null;
  return state.searchPresets.presets.find(p => p.id === activePresetId) || null;
};

export default searchPresetsSlice.reducer;