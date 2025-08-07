import { useEffect, useState, memo } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setLoader } from "@/store/slice";
import { Entity, EntityType } from "@/lib/types/entities";
import Image from "next/image";

interface EntityCardProps {
  entity: Entity;
  variant?: 'default' | 'compact' | 'detailed';
  onClick?: (entity: Entity) => void;
  isLoading?: boolean;
}

/**
 * A reusable card component that can display different entity types
 * (planets, moons, asteroids) with proper TypeScript interfaces and variant support.
 */
const EntityCard = memo(function EntityCard({
  entity,
  variant = 'default',
  onClick,
  isLoading = false,
}: EntityCardProps) {
  const [colorName, setColorName] = useState("");
  const [shapeName, setShapeName] = useState("");
  const [sizeName, setSizeName] = useState("");
  const [imageLoaded, setImageLoaded] = useState(false);
  
  const dispatch = useDispatch();

  useEffect(() => {
    // Using an IIFE for cleaner async code
    (async () => {
      try {
        // Using Promise.all for parallel requests
        const [colorRes, shapeRes, sizeRes] = await Promise.all([
          axios.get(`https://api-planets.vercel.app/colors/?id=${entity.color}`),
          axios.get(`https://api-planets.vercel.app/shapes/?id=${entity.shape}`),
          axios.get(`https://api-planets.vercel.app/sizes/?id=${entity.size}`)
        ]);
        
        // Format color, shape and size names properly
        setColorName(formatName(colorRes.data[0].name));
        setShapeName(formatName(shapeRes.data[0].name));
        setSizeName(formatName(sizeRes.data[0].name));
        
        dispatch(setLoader(false));
      } catch (error) {
        console.error("Error fetching entity details:", error);
        dispatch(setLoader(false));
      }
    })();
  }, [entity, dispatch]);

  // Helper function to format names (lowercase first letter)
  const formatName = (name: string): string => {
    return name.charAt(0).toLowerCase() + name.slice(1);
  };

  // Get the appropriate icon/image based on entity type
  const getEntityImage = () => {
    const imagePath = `/images/${entity.type}s/${entity.id}.webp`;
    const fallbackPath = `/images/${entity.type}-default.svg`;
    
    return (
      <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-800">
        {!imageLoaded && <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
          <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
        </div>}
        <Image 
          src={imagePath}
          alt={entity.name}
          width={64}
          height={64}
          onLoad={() => setImageLoaded(true)}
          onError={(e) => {
            // Fallback to default image
            (e.target as HTMLImageElement).src = fallbackPath;
            setImageLoaded(true);
          }}
          className={`object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>
    );
  };

  // Get CSS class based on entity color
  const getColorClass = () => {
    return `text-${entity.color.toLowerCase()}-500`;
  };
  
  // Get type-specific details to display
  const getTypeSpecificDetails = () => {
    switch (entity.type) {
      case 'moon':
        return <span className="text-white/60">Orbits: {(entity as any).orbitsPlanet}</span>;
      case 'asteroid':
        return <span className="text-white/60">Composition: {(entity as any).composition}</span>;
      default:
        return null;
    }
  };

  // Skeleton loading state
  if (isLoading) {
    return (
      <div className="w-full pl-5 md:pr-24 pr-6 mb-2 animate-pulse">
        <div className="h-6 bg-white/10 rounded w-1/3 mb-2"></div>
        <div className="h-4 bg-white/10 rounded w-full"></div>
      </div>
    );
  }

  // Different layouts based on variant prop
  if (variant === 'compact') {
    return (
      <div 
        className="w-full pl-3 pr-3 py-2 mb-1 hover:bg-white/5 transition-colors rounded cursor-pointer"
        onClick={() => onClick?.(entity)}
      >
        <div className={`${getColorClass()} font-medium`}>
          {entity.name} <span className="text-white/40 text-xs">{entity.type}</span>
        </div>
      </div>
    );
  }
  
  if (variant === 'detailed') {
    return (
      <div 
        className="w-full p-4 mb-3 bg-white/5 hover:bg-white/10 transition-all rounded-lg cursor-pointer"
        onClick={() => onClick?.(entity)}
      >
        <div className="flex items-start gap-4">
          {getEntityImage()}
          <div className="flex-1">
            <div className={`${getColorClass()} text-lg font-semibold`}>{entity.name}</div>
            <div className="text-white/70 text-sm mt-1">{shapeName} · {sizeName} · {colorName}</div>
            <div className="mt-2 text-sm">{getTypeSpecificDetails()}</div>
            <div className="text-white/40 text-sm mt-2 pb-1">
              {entity.name} is a {shapeName} and {sizeName} {entity.type} with {colorName} color.
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Default variant
  return (
    <div 
      className="w-full pl-5 md:pr-24 pr-6 mb-2 hover:bg-white/5 transition-colors rounded cursor-pointer"
      onClick={() => onClick?.(entity)}
    >
      <div className={`${getColorClass()} text-lg font-semibold`}>{entity.name}</div>
      <div className="text-white/40 text-sm mt-1 font-light border-b border-white/20 pb-3">
        {entity.name} is a {shapeName} and {sizeName} {entity.type} with {colorName} color.
      </div>
    </div>
  );
});

export default EntityCard;