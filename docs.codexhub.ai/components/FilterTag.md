# FilterTag Component

A flexible, accessible filter tag component that can be used for toggleable filters, selection indicators, or badges with various styles, sizes, and states.

## Features

- **Toggleable State**: Can be toggled on/off for filter selection
- **Multiple Variants**: Color variants for different states or categories
- **Size Options**: Different size variations for various contexts
- **Badges**: Optional badge count display
- **Icons**: Support for icons within the tag
- **Accessibility**: Fully accessible with proper ARIA attributes
- **Animation**: Subtle animation feedback on interaction

## Usage

```tsx
import FilterTag from '@/components/ui/FilterTag';

// Basic usage
function SimpleFilterTag() {
  const [isSelected, setIsSelected] = useState(false);
  
  return (
    <FilterTag
      label="Red"
      isSelected={isSelected}
      onClick={() => setIsSelected(!isSelected)}
    />
  );
}

// With badge count
function FilterWithCount() {
  return (
    <FilterTag
      label="Jupiter"
      count={12}
      variant="primary"
      isSelected={true}
    />
  );
}

// With icon and value
function FilterWithIcon() {
  return (
    <FilterTag
      label="Size"
      value="Large"
      icon={<SizeIcon className="w-3 h-3" />}
      variant="success"
      size="lg"
    />
  );
}

// Used as a group
function FilterGroup() {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  
  const handleSelect = (size: string) => {
    setSelectedSize(size === selectedSize ? null : size);
  };
  
  return (
    <div className="flex gap-2">
      <FilterTag
        label="Small"
        isSelected={selectedSize === 'small'}
        onClick={() => handleSelect('small')}
        variant="primary"
      />
      <FilterTag
        label="Medium"
        isSelected={selectedSize === 'medium'}
        onClick={() => handleSelect('medium')}
        variant="primary"
      />
      <FilterTag
        label="Large"
        isSelected={selectedSize === 'large'}
        onClick={() => handleSelect('large')}
        variant="primary"
      />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string` | Required | The label to display on the filter tag |
| `value` | `string` | undefined | Optional value when the tag represents key:value pair |
| `isSelected` | `boolean` | `false` | Whether the filter tag is selected/active |
| `onClick` | `() => void` | undefined | Called when the tag is clicked |
| `isToggleable` | `boolean` | `true` | Whether the tag can be toggled on/off |
| `icon` | `React.ReactNode` | undefined | Optional icon to display before the label |
| `count` | `number` | undefined | Optional badge count to display |
| `variant` | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger'` | `'default'` | Optional color variant |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Size variant |
| `className` | `string` | `''` | Additional CSS classes |
| `ariaPressed` | `boolean` | undefined | ARIA pressed state override |

## Variants

The component supports several color variants:

- **default**: Neutral gray/white styling
- **primary**: Blue accent colors for primary actions/filters
- **success**: Green colors for success/valid states
- **warning**: Yellow/amber colors for warnings or special states
- **danger**: Red colors for errors, danger, or removal actions

## Sizes

Three size variants are available:

- **sm**: Small, compact tags for dense UIs
- **md**: Medium size (default) for general usage
- **lg**: Large size for prominent filters or touch interfaces

## Accessibility

The component implements appropriate accessibility features:

- Uses `role="switch"` for toggleable tags
- Implements `aria-checked` or `aria-pressed` based on context
- Maintains focus visibility for keyboard users
- Can be fully controlled with keyboard

## Examples

### Filter Group with Multiple Selection

```tsx
function MultiSelectFilterGroup() {
  const [selectedColors, setSelectedColors] = useState<Set<string>>(new Set());
  
  const toggleColor = (color: string) => {
    const newSelection = new Set(selectedColors);
    if (newSelection.has(color)) {
      newSelection.delete(color);
    } else {
      newSelection.add(color);
    }
    setSelectedColors(newSelection);
  };
  
  const colors = [
    { id: 'red', label: 'Red', count: 12 },
    { id: 'blue', label: 'Blue', count: 8 },
    { id: 'green', label: 'Green', count: 5 },
  ];
  
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map(color => (
        <FilterTag
          key={color.id}
          label={color.label}
          count={color.count}
          isSelected={selectedColors.has(color.id)}
          onClick={() => toggleColor(color.id)}
        />
      ))}
    </div>
  );
}
```

### Readonly Status Indicators

```tsx
function StatusIndicators() {
  return (
    <div className="flex gap-2">
      <FilterTag 
        label="Active" 
        variant="success" 
        isSelected={true}
        isToggleable={false}
      />
      <FilterTag 
        label="Warning" 
        variant="warning" 
        isSelected={true}
        isToggleable={false}
      />
      <FilterTag 
        label="Error" 
        variant="danger" 
        isSelected={true}
        isToggleable={false}
      />
    </div>
  );
}
```