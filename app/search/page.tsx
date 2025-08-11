"use client";

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { setPlanetText } from '@/store/slice';
import { useAppDispatch } from '@/store/hook';
import Loader from '@/components/Loader';
import { fetchPresets } from '@/store/searchPresets';
import VirtualizedEntityList from '@/components/VirtualizedEntityList';
import AccessibleSearchBar from '@/components/AccessibleSearchBar';
import FilterTag from '@/components/ui/FilterTag';
import websocketService from '@/lib/services/websocketService';
import axios from 'axios';
import { Entity } from '@/lib/types/entities';

type FilterType = 'color' | 'shape' | 'size';

export default function SearchPage() {
  const appDispatch = useAppDispatch();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [filteredEntities, setFilteredEntities] = useState<Entity[]>([]);
  const [searchValue, setSearchValue] = useState('');
  
  const planetText = useSelector((state: RootState) => state.counter.planetText);
  const colorFilter = useSelector((state: RootState) => state.counter.colorFilter);
  const sizeFilter = useSelector((state: RootState) => state.counter.sizeFilter);
  const shapeFilter = useSelector((state: RootState) => state.counter.shapeFilter);
  
  // Available filters
  const [availableFilters, setAvailableFilters] = useState({
    colors: [] as { id: string, name: string, count: number }[],
    sizes: [] as { id: string, name: string, count: number }[],
    shapes: [] as { id: string, name: string, count: number }[]
  });
  
  // Recently searched suggestions
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Websocket sync status
  const [syncStatus, setSyncStatus] = useState({
    isSynced: true,
    lastSyncedBy: '',
    timestamp: Date.now()
  });
  
  // Initialize websocket connection
  useEffect(() => {
    // Initialize the websocket service
    websocketService.initialize(appDispatch);
    
    // Connect to default room
    const username = `User_${Math.floor(Math.random() * 1000)}`;
    websocketService.connect('space-explorer-default', username);
    
    // Fetch saved search presets
    appDispatch(fetchPresets());
    
    // Cleanup on unmount
    return () => {
      websocketService.disconnect();
    };
  }, [appDispatch]);
  
  // Fetch entities and filter options
  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const [entitiesRes, colorsRes, sizesRes, shapesRes] = await Promise.all([
          axios.get("https://api-planets.vercel.app/planets"),
          axios.get("https://api-planets.vercel.app/colors"),
          axios.get("https://api-planets.vercel.app/sizes"),
          axios.get("https://api-planets.vercel.app/shapes")
        ]);
        
        // Process entities
        const processedEntities = entitiesRes.data.map((planet: any) => ({
          ...planet,
          type: 'planet'
        })) as Entity[];
        
        setEntities(processedEntities);
        
        // Process filter options
        setAvailableFilters({
          colors: colorsRes.data.map((color: any) => ({
            ...color,
            count: processedEntities.filter(p => p.color === color.id).length
          })),
          sizes: sizesRes.data.map((size: any) => ({
            ...size,
            count: processedEntities.filter(p => p.size === size.id).length
          })),
          shapes: shapesRes.data.map((shape: any) => ({
            ...shape,
            count: processedEntities.filter(p => p.shape === shape.id).length
          }))
        });
        
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchData();
  }, []);
  
  // Filter entities when criteria changes
  useEffect(() => {
    if (entities.length === 0) return;
    
    let filtered = [...entities];
    
    // Apply text search
    if (searchValue) {
      const searchLower = searchValue.toLowerCase();
      filtered = filtered.filter(entity => 
        entity.name.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply attribute filters
    if (colorFilter.length > 0) {
      filtered = filtered.filter(entity => 
        colorFilter.some(filter => filter.id === entity.color)
      );
    }
    
    if (sizeFilter.length > 0) {
      filtered = filtered.filter(entity => 
        sizeFilter.some(filter => filter.id === entity.size)
      );
    }
    
    if (shapeFilter.length > 0) {
      filtered = filtered.filter(entity => 
        shapeFilter.some(filter => filter.id === entity.shape)
      );
    }
    
    setFilteredEntities(filtered);
  }, [entities, searchValue, colorFilter, sizeFilter, shapeFilter]);
  
  // Handling search
  const handleSearch = (value: string) => {
    setSearchValue(value);
    dispatch(setPlanetText(value));
    
    // Add to recent searches if not already present
    if (value && !recentSearches.includes(value)) {
      setRecentSearches(prev => [value, ...prev.slice(0, 4)]); 
    }
    
    // Sync with collaborators
    websocketService.syncFilters({
      planetText: value
    });
    
    // Update sync status
    setSyncStatus({
      isSynced: true,
      lastSyncedBy: 'You',
      timestamp: Date.now()
    });
  };
  
  // Convert recent searches to suggestions format
  const searchSuggestions = recentSearches.map((text, index) => ({
    id: `recent-${index}`,
    text
  }));
  
  // Handle filter toggle
  const toggleFilter = (type: FilterType, filterId: string) => {
    const filterStatePath = `${type}Filter`;
    const currentFilters = type === 'color' ? colorFilter : 
                          type === 'size' ? sizeFilter : shapeFilter;
    
    // Check if filter is already applied
    const isAlreadyFiltered = currentFilters.some(f => f.id === filterId);
    
    // Find filter data
    const filterData = availableFilters[`${type}s`].find(f => f.id === filterId);
    
    if (!filterData) return;
    
    // Toggle the filter
    let newFilters;
    if (isAlreadyFiltered) {
      newFilters = currentFilters.filter(f => f.id !== filterId);
    } else {
      newFilters = [...currentFilters, { id: filterId, name: filterData.name }];
    }
    
    // Dispatch to store based on filter type
    if (type === 'color') {
      dispatch({ type: 'counter/setColorFilter', payload: newFilters });
    } else if (type === 'size') {
      dispatch({ type: 'counter/setSizeFilter', payload: newFilters });
    } else {
      dispatch({ type: 'counter/setShapeFilter', payload: newFilters });
    }
    
    // Sync with collaborators
    websocketService.syncFilters({
      [`${type}Filter`]: newFilters
    });
  };
  
  return (
    <div className="h-screen w-screen flex flex-col items-center transition-all">
      {isLoading && (
        <div className="absolute h-full w-full bg-black/50 backdrop-blur-md flex flex-col justify-center items-center">
          <Loader/>
        </div>
      )}
      
      <div className="md:w-4/5 lg:w-3/5 bg-white/10 h-full">
        <div className="h-[15%] flex flex-col items-center justify-center pt-8 px-4">
          <h1 className="text-2xl font-bold mb-4 text-white">Space Entity Explorer</h1>
          
          <AccessibleSearchBar
            initialValue={searchValue}
            onSearch={handleSearch}
            placeholder="Search planets, moons, asteroids..."
            isLoading={isLoading}
            suggestions={searchSuggestions}
            syncStatus={syncStatus}
            className="w-full max-w-2xl"
          />
        </div>
        
        {/* Applied filters */}
        <div className="px-4 mb-4 flex flex-wrap gap-2">
          {colorFilter.map(filter => (
            <FilterTag
              key={`color-${filter.id}`}
              label={filter.name}
              isSelected={true}
              variant="primary"
              onClick={() => toggleFilter('color', filter.id)}
            />
          ))}
          
          {sizeFilter.map(filter => (
            <FilterTag
              key={`size-${filter.id}`}
              label={filter.name}
              isSelected={true}
              variant="success"
              onClick={() => toggleFilter('size', filter.id)}
            />
          ))}
          
          {shapeFilter.map(filter => (
            <FilterTag
              key={`shape-${filter.id}`}
              label={filter.name}
              isSelected={true}
              variant="warning"
              onClick={() => toggleFilter('shape', filter.id)}
            />
          ))}
        </div>
        
        <div className="h-[75%] flex flex-col md:flex-row">
          {/* Filters panel */}
          <div className="w-full md:w-1/4 p-4 border-r border-white/10">
            <h2 className="font-semibold mb-3 text-white/80">Filters</h2>
            
            {/* Color filters */}
            <div className="mb-4">
              <h3 className="text-sm text-white/60 mb-2">Color</h3>
              <div className="flex flex-wrap gap-2">
                {availableFilters.colors.map(color => (
                  <FilterTag
                    key={`color-filter-${color.id}`}
                    label={color.name}
                    count={color.count}
                    isSelected={colorFilter.some(f => f.id === color.id)}
                    onClick={() => toggleFilter('color', color.id)}
                    size="sm"
                  />
                ))}
              </div>
            </div>
            
            {/* Size filters */}
            <div className="mb-4">
              <h3 className="text-sm text-white/60 mb-2">Size</h3>
              <div className="flex flex-wrap gap-2">
                {availableFilters.sizes.map(size => (
                  <FilterTag
                    key={`size-filter-${size.id}`}
                    label={size.name}
                    count={size.count}
                    isSelected={sizeFilter.some(f => f.id === size.id)}
                    onClick={() => toggleFilter('size', size.id)}
                    size="sm"
                    variant="success"
                  />
                ))}
              </div>
            </div>
            
            {/* Shape filters */}
            <div className="mb-4">
              <h3 className="text-sm text-white/60 mb-2">Shape</h3>
              <div className="flex flex-wrap gap-2">
                {availableFilters.shapes.map(shape => (
                  <FilterTag
                    key={`shape-filter-${shape.id}`}
                    label={shape.name}
                    count={shape.count}
                    isSelected={shapeFilter.some(f => f.id === shape.id)}
                    onClick={() => toggleFilter('shape', shape.id)}
                    size="sm"
                    variant="warning"
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* Results */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="mb-4 flex justify-between items-center">
              <h2 className="font-semibold text-white/80">
                Results <span className="text-white/60 text-sm">({filteredEntities.length})</span>
              </h2>
              
              <div className="text-sm text-white/60">
                {searchValue && (
                  <span>Searching for: &ldquo;{searchValue}&rdquo;</span>
                )}
              </div>
            </div>
            
            <VirtualizedEntityList
              entities={filteredEntities}
              isLoading={isLoading}
              loadingSkeletonCount={5}
              emptyMessage={`No entities found${searchValue ? ` for \u201c${searchValue}\u201d` : ''}`}
              variant="detailed"
              itemHeight={120}
              containerClassName="h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}