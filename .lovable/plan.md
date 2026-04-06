

# Custom Mouse Cursor System

## What We're Building
A premium custom cursor with a neon dot + outer ring, smooth follow animation, click ripple effects, and hover detection for interactive elements. Disabled on mobile/touch devices.

## Implementation

### New File: `src/components/CustomCursor.tsx`
- React component using `useEffect` + `useRef` for mouse tracking
- Two elements: inner dot (#d5f244, ~8px) and outer ring (~36px, border with glow)
- `mousemove` listener updates dot position instantly; ring follows with `lerp` via `requestAnimationFrame`
- `mousedown`/`mouseup` triggers a scale pulse + ripple on the outer ring
- Detects hover on `a, button, input, textarea, select, [role="button"], label[for]` via `mouseover`/`mouseout` — enlarges cursor and adds glow class
- Uses `window.matchMedia('(pointer: fine)')` to only render on non-touch devices
- Adds `cursor: none` to `body` on mount, removes on unmount
- Optional subtle trail: 3-4 fading dots that follow with increasing delay

### Update: `src/App.tsx`
- Import and render `<CustomCursor />` at the top level (inside `BrowserRouter`, outside `Routes`)

### Update: `src/index.css`
- Add `cursor: none` utility class and keyframes for the ripple/pulse animation
- Keyframe `cursor-ripple`: scale from 1 to 2.5, opacity 1 to 0

### Performance Notes
- Uses `requestAnimationFrame` for smooth 60fps animation
- No React state updates on mouse move (direct DOM manipulation via refs)
- Single event listeners, no per-element attachment

