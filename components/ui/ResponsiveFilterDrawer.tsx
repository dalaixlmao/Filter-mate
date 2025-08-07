import { useState, useRef, useEffect } from "react";
import FilterType from "../FilterType";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store/store";
import websocketService from "@/lib/services/websocketService";
import { setActivePreset, selectPresets, selectActivePreset } from "@/store/searchPresets";
import { useAppDispatch } from "@/store/hook";
import { setColorFilter, setShapeFilter, setSizeFilter, setPlanetText } from "@/store/slice";

interface ResponsiveFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ResponsiveFilterDrawer({ 
  isOpen, 
  onClose 
}: ResponsiveFilterDrawerProps) {
  const dispatch = useAppDispatch();
  const drawerRef = useRef<HTMLDivElement>(null);
  const colorFilter = useSelector((state: RootState) => state.counter.colorFilter);
  const shapeFilter = useSelector((state: RootState) => state.counter.shapeFilter);
  const sizeFilter = useSelector((state: RootState) => state.counter.sizeFilter);
  const planetText = useSelector((state: RootState) => state.counter.planetText);
  
  // Get search presets
  const presets = useSelector(selectPresets);
  const activePreset = useSelector(selectActivePreset);
  
  // Track if user is currently interacting with filters
  const [isInteracting, setIsInteracting] = useState(false);
  
  // Handle closing drawer on outside click (mobile)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (drawerRef.current && 
          !drawerRef.current.contains(event.target as Node) && 
          isOpen) {
        onClose();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);
  
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
  
  // Sync filter changes with collaborators
  useEffect(() => {
    if (isInteracting) {
      websocketService.syncFilters({
        colorFilter,
        shapeFilter,
        sizeFilter,
        planetText
      });
    }
  }, [colorFilter, shapeFilter, sizeFilter, planetText, isInteracting]);
  
  // Update user activity status
  useEffect(() => {
    websocketService.updateActivity(isInteracting);
    return () => {
      websocketService.updateActivity(false);
    };
  }, [isInteracting]);
  
  // Handle filter interaction start/end
  const handleInteractionStart = () => setIsInteracting(true);
  const handleInteractionEnd = () => setIsInteracting(false);
  
  // Apply a saved preset
  const applyPreset = (presetId: string) => {
    const preset = presets.find(p => p.id === presetId);
    if (!preset) return;
    
    dispatch(setColorFilter(preset.colorFilter));
    dispatch(setShapeFilter(preset.shapeFilter));
    dispatch(setSizeFilter(preset.sizeFilter));
    dispatch(setPlanetText(preset.planetText));
    dispatch(setActivePreset(presetId));
    
    // Sync with collaborators
    websocketService.syncFilters({
      colorFilter: preset.colorFilter,
      shapeFilter: preset.shapeFilter,
      sizeFilter: preset.sizeFilter,
      planetText: preset.planetText
    });
  };
  
  return (
    <div 
      className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 ${
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Filters panel"
    >
      <div
        ref={drawerRef}
        className={`fixed top-0 bottom-0 right-0 w-80 max-w-full bg-black border-l border-white/10 p-4 shadow-lg transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-white" id="drawer-heading">Filters</h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Close filters panel"
          >
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Search Presets */}
        <div className="mb-6">
          <h3 className="text-white text-sm font-medium mb-2">Saved Searches</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
            {presets.length === 0 ? (
              <p className="text-white/40 text-sm">No saved searches yet</p>
            ) : (
              presets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset.id)}
                  className={`w-full text-left px-3 py-2 rounded text-sm transition-colors ${
                    activePreset?.id === preset.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/5 text-white/80 hover:bg-white/10'
                  }`}
                  aria-pressed={activePreset?.id === preset.id}
                >
                  {preset.name}
                </button>
              ))
            )}
          </div>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col w-full h-auto space-y-4 overflow-y-auto"
             onFocus={handleInteractionStart}
             onBlur={handleInteractionEnd}
             onMouseDown={handleInteractionStart}
             onMouseUp={handleInteractionEnd}
        >
          <FilterType name={"Color"} />
          <FilterType name={"Shape"} />
          <FilterType name={"Size"} />
        </div>
      </div>
    </div>
  );
}