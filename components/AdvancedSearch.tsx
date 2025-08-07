import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useAppDispatch } from "@/store/hook";
import { 
  savePreset,
  updatePreset,
  deletePreset,
  selectPresets,
  selectActivePreset,
  clearActivePreset
} from "@/store/searchPresets";
import { 
  setColorFilter, 
  setShapeFilter, 
  setSizeFilter, 
  setPlanetText 
} from "@/store/slice";

export default function AdvancedSearch() {
  const dispatch = useAppDispatch();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Current filter state
  const colorFilter = useSelector((state: RootState) => state.counter.colorFilter);
  const sizeFilter = useSelector((state: RootState) => state.counter.sizeFilter);
  const shapeFilter = useSelector((state: RootState) => state.counter.shapeFilter);
  const planetText = useSelector((state: RootState) => state.counter.planetText);
  
  // Search presets
  const presets = useSelector(selectPresets);
  const activePreset = useSelector(selectActivePreset);
  
  const openSaveModal = () => {
    setPresetName(activePreset?.name || "");
    setEditMode(!!activePreset);
    setErrorMessage(null);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setPresetName("");
    setErrorMessage(null);
  };
  
  const handleSave = async () => {
    if (!presetName.trim()) {
      setErrorMessage("Please enter a name for this search");
      return;
    }
    
    // Check if name already exists (only for new presets)
    if (!editMode && presets.some(p => p.name.toLowerCase() === presetName.trim().toLowerCase())) {
      setErrorMessage("A preset with this name already exists");
      return;
    }
    
    try {
      if (editMode && activePreset) {
        // Update existing preset
        await dispatch(updatePreset({
          ...activePreset,
          name: presetName.trim(),
          planetText,
          colorFilter,
          sizeFilter,
          shapeFilter
        })).unwrap();
      } else {
        // Create new preset
        await dispatch(savePreset({
          name: presetName.trim(),
          planetText,
          colorFilter,
          sizeFilter,
          shapeFilter
        })).unwrap();
      }
      closeModal();
    } catch (error) {
      setErrorMessage("Failed to save search preset");
    }
  };
  
  const handleDelete = async () => {
    if (!activePreset) return;
    
    try {
      await dispatch(deletePreset(activePreset.id)).unwrap();
      closeModal();
    } catch (error) {
      setErrorMessage("Failed to delete search preset");
    }
  };
  
  const clearAllFilters = () => {
    dispatch(setColorFilter([]));
    dispatch(setShapeFilter([]));
    dispatch(setSizeFilter([]));
    dispatch(setPlanetText(""));
    dispatch(clearActivePreset());
  };
  
  // Determine if there are any active filters
  const hasActiveFilters = colorFilter.length > 0 || 
                          sizeFilter.length > 0 || 
                          shapeFilter.length > 0 || 
                          planetText.length > 0;
  
  return (
    <div className="flex items-center justify-between px-6 md:px-24 mt-4 mb-2">
      <div className="flex items-center">
        <h2 className="text-white text-sm font-medium mr-2">Advanced Search</h2>
        {activePreset && (
          <span className="bg-blue-600/30 text-blue-300 text-xs px-2 py-1 rounded">
            {activePreset.name}
          </span>
        )}
      </div>
      
      <div className="flex space-x-2">
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="bg-red-800/20 hover:bg-red-800/40 text-red-300 text-xs px-3 py-1 rounded transition-colors"
            aria-label="Clear all filters"
          >
            Clear
          </button>
        )}
        
        <button
          onClick={openSaveModal}
          className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1 rounded transition-colors"
          aria-label={activePreset ? "Edit saved search" : "Save current search"}
        >
          {activePreset ? "Edit" : "Save"} Search
        </button>
      </div>
      
      {/* Save/Edit Preset Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-lg p-6 w-full max-w-md" 
               role="dialog" 
               aria-modal="true"
               aria-labelledby="modal-title">
            <h3 id="modal-title" className="text-xl font-semibold text-white mb-4">
              {editMode ? "Edit Saved Search" : "Save Current Search"}
            </h3>
            
            <div className="mb-4">
              <label htmlFor="preset-name" className="block text-sm font-medium text-white/70 mb-1">
                Name
              </label>
              <input
                type="text"
                id="preset-name"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="w-full bg-black/30 px-3 py-2 rounded-md focus:border-white/60 border-white/10 border"
                placeholder="My favorite planets..."
              />
              {errorMessage && (
                <p className="text-red-400 text-sm mt-1">{errorMessage}</p>
              )}
            </div>
            
            <div className="flex justify-between">
              <div>
                {editMode && (
                  <button
                    onClick={handleDelete}
                    className="bg-red-800/30 hover:bg-red-800/50 text-red-300 px-4 py-2 rounded"
                  >
                    Delete
                  </button>
                )}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={closeModal}
                  className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  {editMode ? "Update" : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}