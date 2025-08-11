import { useState, useEffect } from 'react';

interface FilterTagProps {
  /** The label to display on the filter tag */
  label: string;
  /** Optional value when the tag represents key:value pair */
  value?: string;
  /** Whether the filter tag is selected/active */
  isSelected?: boolean;
  /** Called when the tag is clicked */
  onClick?: () => void;
  /** Whether the tag can be toggled off */
  isToggleable?: boolean;
  /** Optional icon to display before the label */
  icon?: React.ReactNode;
  /** Optional badge count to display */
  count?: number;
  /** Optional color variant */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Additional CSS classes */
  className?: string;
  /** ARIA pressed state override */
  ariaPressed?: boolean;
}

/**
 * A flexible filter tag component that can be used for toggleable filters,
 * badges, or indicators with various styles and states.
 */
const FilterTag: React.FC<FilterTagProps> = ({
  label,
  value,
  isSelected = false,
  onClick,
  isToggleable = true,
  icon,
  count,
  variant = 'default',
  size = 'md',
  className = '',
  ariaPressed,
}) => {
  // Animation state for click feedback
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Apply animation effect when clicked
  const handleClick = () => {
    if (onClick) {
      setIsAnimating(true);
      onClick();
    }
  };
  
  // Reset animation after it completes
  useEffect(() => {
    if (isAnimating) {
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isAnimating]);
  
  // Get appropriate color classes based on variant and selected state
  const getColorClasses = () => {
    if (isSelected) {
      switch (variant) {
        case 'primary':
          return 'bg-blue-600 text-white border-blue-700';
        case 'success':
          return 'bg-green-600 text-white border-green-700';
        case 'warning':
          return 'bg-yellow-500 text-black border-yellow-600';
        case 'danger':
          return 'bg-red-600 text-white border-red-700';
        default:
          return 'bg-white/20 text-white border-white/30';
      }
    } else {
      switch (variant) {
        case 'primary':
          return 'bg-transparent text-blue-400 border-blue-400/30 hover:bg-blue-500/10';
        case 'success':
          return 'bg-transparent text-green-400 border-green-400/30 hover:bg-green-500/10';
        case 'warning':
          return 'bg-transparent text-yellow-400 border-yellow-400/30 hover:bg-yellow-500/10';
        case 'danger':
          return 'bg-transparent text-red-400 border-red-400/30 hover:bg-red-500/10';
        default:
          return 'bg-transparent text-white/70 border-white/10 hover:bg-white/5';
      }
    }
  };
  
  // Get size-related classes
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-xs px-2 py-0.5';
      case 'lg':
        return 'text-base px-4 py-2';
      default: // md
        return 'text-sm px-3 py-1';
    }
  };
  
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`
        inline-flex items-center gap-1 rounded-full
        border transition-all font-medium
        ${getColorClasses()}
        ${getSizeClasses()}
        ${isToggleable ? 'cursor-pointer' : 'cursor-default'}
        ${isAnimating ? 'scale-95' : ''}
        ${className}
      `}
      disabled={!isToggleable}
      role={isToggleable ? 'switch' : undefined}
      aria-checked={isToggleable ? isSelected : undefined}
      aria-pressed={ariaPressed !== undefined ? ariaPressed : isToggleable ? isSelected : undefined}
    >
      {icon && (
        <span className="filter-tag-icon">
          {icon}
        </span>
      )}
      
      <span className="filter-tag-label">
        {label}
        {value && <span className="opacity-75 ml-1">: {value}</span>}
      </span>
      
      {typeof count === 'number' && (
        <span className={`
          inline-flex items-center justify-center rounded-full text-xs
          ${isSelected 
            ? 'bg-white/30 text-white min-w-5 h-5 px-1' 
            : 'bg-white/10 text-white/70 min-w-5 h-5 px-1'
          }
        `}>
          {count}
        </span>
      )}
    </button>
  );
};

export default FilterTag;