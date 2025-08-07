import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState, useMemo } from "react";
import { RootState } from "@/store/store";
import axios from "axios";
import { setPlanets } from "@/store/slice";
import { Planet as PlanetType } from "../lib/types";
import filterPlanet from "@/lib/action/filterPlanets";
import { FixedSizeList as List } from 'react-window';
import { useInView } from 'react-intersection-observer';
import EntityCard from "./ui/EntityCard";
import { Entity } from "@/lib/types/entities";

// How many items to render in each batch
const BATCH_SIZE = 20;

export default function OptimizedResults() {
  const dispatch = useDispatch();
  const planets = useSelector((state: RootState) => state.counter.planets);
  const colorFilter = useSelector((state: RootState) => state.counter.colorFilter);
  const sizeFilter = useSelector((state: RootState) => state.counter.sizeFilter);
  const shapeFilter = useSelector((state: RootState) => state.counter.shapeFilter);
  const planetText = useSelector((state: RootState) => state.counter.planetText);
  
  // Track loading state
  const [isLoading, setIsLoading] = useState(true);
  
  // Track which items are visible for lazy loading images
  const [visibleRange, setVisibleRange] = useState({ startIndex: 0, endIndex: BATCH_SIZE });
  
  // For infinite scrolling
  const [ref, inView] = useInView({
    threshold: 0.1,
  });
  
  // Visible count of items (for progressive rendering)
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  useEffect(() => {
    async function fetchPlanets() {
      try {
        setIsLoading(true);
        const planets = await axios.get("https://api-planets.vercel.app/planets");
        dispatch(setPlanets(planets.data));
      } catch (error) {
        console.error("Error fetching planets:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchPlanets();
  }, [dispatch]);

  // Calculate window dimensions for virtualized list
  const [windowDimensions, setWindowDimensions] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Memoized filtered planets to prevent unnecessary recalculation
  const filteredPlanets = useMemo(() => 
    filterPlanet(planetText, planets, colorFilter, shapeFilter, sizeFilter),
    [planetText, planets, colorFilter, shapeFilter, sizeFilter]
  );

  // Load more items when user scrolls to the bottom
  useEffect(() => {
    if (inView && visibleCount < filteredPlanets.length) {
      setVisibleCount(prev => Math.min(prev + BATCH_SIZE, filteredPlanets.length));
    }
  }, [inView, filteredPlanets.length, visibleCount]);

  // For small result sets, don't use virtualization
  if (filteredPlanets.length <= BATCH_SIZE) {
    return (
      <div className="w-full">
        {isLoading ? (
          // Skeleton loading state
          Array.from({ length: 5 }).map((_, idx) => (
            <EntityCard 
              key={`skeleton-${idx}`} 
              entity={{ id: `skeleton-${idx}`, name: '', color: '', size: '', shape: '', type: 'planet' } as Entity}
              isLoading={true}
            />
          ))
        ) : (
          <div className="flex flex-col w-full">
            {filteredPlanets.slice(0, visibleCount).map((planet: PlanetType) => (
              <EntityCard
                key={planet.id}
                entity={{ ...planet, type: 'planet' } as Entity}
                onClick={(entity) => console.log("Selected entity:", entity)}
              />
            ))}
            {filteredPlanets.length > 0 && (
              <div ref={ref} className="h-10" />
            )}
          </div>
        )}
      </div>
    );
  }

  // Row renderer for virtualized list
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const planet = filteredPlanets[index];
    const isVisible = index >= visibleRange.startIndex && index <= visibleRange.endIndex;
    
    if (!planet) return null;

    return (
      <div style={style}>
        <EntityCard
          key={planet.id}
          entity={{ ...planet, type: 'planet' } as Entity}
          variant={isVisible ? 'default' : 'compact'}
          onClick={(entity) => console.log("Selected entity:", entity)}
        />
      </div>
    );
  };

  // Update visible range when list scrolls
  const handleItemsRendered = ({ visibleStartIndex, visibleStopIndex }: { 
    visibleStartIndex: number, 
    visibleStopIndex: number 
  }) => {
    setVisibleRange({ 
      startIndex: Math.max(0, visibleStartIndex - 5),
      endIndex: Math.min(filteredPlanets.length - 1, visibleStopIndex + 5) 
    });
  };

  return (
    <div className="w-full">
      {isLoading ? (
        // Skeleton loading state
        Array.from({ length: 5 }).map((_, idx) => (
          <EntityCard 
            key={`skeleton-${idx}`} 
            entity={{ id: `skeleton-${idx}`, name: '', color: '', size: '', shape: '', type: 'planet' } as Entity}
            isLoading={true}
          />
        ))
      ) : (
        <List
          height={Math.min(windowDimensions.height * 0.7, filteredPlanets.length * 80)}
          itemCount={filteredPlanets.length}
          itemSize={80}
          width="100%"
          onItemsRendered={handleItemsRendered}
        >
          {Row}
        </List>
      )}
    </div>
  );
}