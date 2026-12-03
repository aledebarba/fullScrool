# fullScrool

> Full-screen vertical scroll component with infinite loop support, smooth GSAP animations, and accessibility features.

[![npm version](https://img.shields.io/npm/v/fullscrool.svg)](https://www.npmjs.com/package/fullscrool)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://www.typescriptlang.org/)

## Features

- 🎯 **Full-screen sections** - Each section takes 100vh viewport
- 🔄 **Infinite loop** - Seamless looping with `loopFrom`/`loopTo` configuration
- ⚡ **GSAP animations** - Smooth, performant scroll animations
- ♿ **Accessibility** - ARIA roles, keyboard navigation, reduced motion support
- 📱 **Touch & wheel support** - Works with mouse, trackpad, and touch gestures
- 🎨 **Per-section configuration** - Duration, easing, wait time, callbacks
- 🔗 **Deep linking** - Navigate to sections via `Link` component
- 📦 **Lightweight** - Tree-shakeable, zero runtime dependencies (peer deps only)

## Installation

### From GitHub (Recommended)

```bash
# Using pnpm (recommended for GitHub installs)
pnpm add https://github.com/aledebarba/fullScrool.git#v1.0.0

# Using npm
npm install github:aledebarba/fullScrool#v1.0.0

# Using yarn
yarn add https://github.com/aledebarba/fullScrool.git#v1.0.0
```

### Peer Dependencies

You must also install the peer dependencies:

```bash
pnpm add gsap @use-gesture/react @react-spring/web @uidotdev/usehooks react react-dom
# or
npm install gsap @use-gesture/react @react-spring/web @uidotdev/usehooks react react-dom
```

> **Peer dependencies**: `react`, `react-dom`, `gsap`, `@use-gesture/react`, `@react-spring/web`, `@uidotdev/usehooks`

## Quick Start

```tsx
import { FullScreenScroll, Section, Link } from 'fullscrool';
import 'fullscrool/styles.css'; // Optional: default styles

export default function App() {
  return (
    <FullScreenScroll
      options={{
        loop: { enabled: true, from: 0, to: 2 }, // Loop sections 0-2
      }}
    >
      <Section
        snapconfig={{
          target: 'hero',
          duration: 1,
          ease: 'power2.out',
        }}
      >
        <h1>Hero Section</h1>
      </Section>

      <Section
        snapconfig={{
          target: 'about',
          duration: 0.8,
          ease: 'expo.out',
          onEnter: () => console.log('Entered about'),
        }}
      >
        <h1>About Section</h1>
      </Section>

      <Section snapconfig={{ target: 'contact' }}>
        <h1>Contact Section</h1>
        <Link to="hero" duration={1} ease="power2.inOut">
          Back to Hero
        </Link>
      </Section>
    </FullScreenScroll>
  );
}
```

## API Reference

### `<FullScreenScroll>`

Main wrapper component.

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `React.ReactNode` | - | Section components |
| `className` | `string` | `''` | Additional CSS classes |
| `style` | `CSSProperties` | `{}` | Inline styles |
| `options` | `Options` | `{}` | Configuration options |
| `onPageChange` | `(page, direction, isLoop) => void` | - | Called when page changes |
| `onScrollStart` | `(fromPage, toPage, isLoop) => void` | - | Called when scroll animation starts |
| `onScrollComplete` | `(page, isLoop) => void` | - | Called when scroll animation completes |

#### Options

```typescript
interface Options {
  allowNativeScroll?: boolean;      // Allow native browser scroll (default: false)
  keyboardNavigation?: boolean;     // Enable arrow key navigation (default: true)
  touchThreshold?: number;          // Min drag distance for touch (default: 50)
  wheelThreshold?: number;          // Min wheel delta for scroll (default: 1)
  loop?: LoopConfig | boolean;      // Infinite loop configuration
}

interface LoopConfig {
  enabled: boolean;                 // Enable infinite loop
  from?: number;                    // Loop start index (default: 0)
  to?: number;                      // Loop end index (default: last section)
}
```

#### Loop Examples

```tsx
// Loop all sections (0 to last)
<FullScreenScroll options={{ loop: true }}>

// Loop specific range (sections 1 to 3)
<FullScreenScroll options={{ loop: { enabled: true, from: 1, to: 3 } }>

// Loop from section 2 to end
<FullScreenScroll options={{ loop: { enabled: true, from: 2 } }>

// Loop from start to section 4
<FullScreenScroll options={{ loop: { enabled: true, to: 4 } }}>
```

### `<Section>`

Individual full-screen section.

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `children` | `React.ReactNode` | Section content |
| `snapconfig` | `SnapConfig` | Section configuration |
| `className` | `string` | Additional CSS classes |
| `style` | `CSSProperties` | Inline styles |
| `id` | `string` | HTML id attribute |

#### SnapConfig

```typescript
interface SnapConfig {
  target?: string;              // Unique identifier for Link navigation
  duration?: number;            // Animation duration in seconds (default: 0.5)
  ease?: string;                // GSAP ease string (default: 'power0')
  wait?: number;                // Wait time after animation in seconds (default: 0.2)
  once?: boolean | 'done';      // Run onEnter only once
  onEnter?: () => void;         // Called when scrolling TO this section
  onLeave?: () => void;         // Called when scrolling AWAY from this section
  onComplete?: () => void;      // Called when animation completes
  Next?: React.ReactNode;       // Custom next button
  Prev?: React.ReactNode;       // Custom previous button
}
```

### `<Link>`

Navigation link to scroll to a specific section.

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `to` | `string` | Target section's `target` prop or `'top'` |
| `duration` | `number` | Animation duration per screen |
| `ease` | `string` | GSAP ease string |
| `children` | `React.ReactNode` | Link content |
| `className` | `string` | Additional CSS classes |
| `onClick` | `() => void` | Additional click handler |

### `useFullScreenScrollContext()`

Hook to access scroll context in child components.

```typescript
const {
  currentPage,      // Current section index (0-based)
  totalPages,       // Total number of sections
  scrollToTarget,   // (target, duration?, ease?) => void
  scrollToPage,     // (page, duration?, ease?) => void
  scrollToTop,      // (duration?, ease?) => void
  registerSection,  // (element, config) => void
  unregisterSection,// (element) => void
  mainRef,          // Ref to main container
  isScrolling,      // Boolean: currently animating
  reducedMotion,    // Boolean: prefers-reduced-motion
  loopConfig,       // Current loop configuration
} = useFullScreenScrollContext();
```

## Horizontal Scroll

For horizontal carousels within a section:

```tsx
import { HorizontalScroll, HoSection } from 'fullscrool';

<HorizontalScroll options={{ freeScroll: false }}>
  <HoSection>Slide 1</HoSection>
  <HoSection>Slide 2</HoSection>
  <HoSection>Slide 3</HoSection>
</HorizontalScroll>
```

## Styling

The component uses inline styles for layout. You can customize via:

1. **CSS Classes** - Use `className` on `FullScreenScroll` and `Section`
2. **CSS Variables** - Override these in your global CSS:

```css
:root {
  --fullscrool-transition-duration: 0.5s;
  --fullscrool-ease: power0;
}
```

3. **Tailwind** - Works out of the box with Tailwind CSS

## Accessibility

- `role="region"` with `aria-roledescription="slide container"` on container
- Each section has `role="group"` with `aria-roledescription="slide"`
- `aria-current="true"` on active section
- Keyboard navigation: `ArrowUp`, `ArrowDown`, `Home`, `End`
- `prefers-reduced-motion` disables animations
- Focusable navigation elements with proper `aria-label`

## Examples

See the [examples](./examples) directory:

1. **Basic** - Simple 3-section layout with loop
2. **Advanced** - Custom animations, callbacks, deep linking
3. **Horizontal** - Horizontal scroll within vertical sections

## License

MIT © [Alexandre Souza](https://github.com/alexandresouza)