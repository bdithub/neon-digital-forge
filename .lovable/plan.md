

# Global Loading Animation System

## Overview

Create a branded loading system using the "Websiy." text logo with neon glow animations. Includes a full-screen overlay loader and inline mini loaders for buttons/sections.

## New Files

### 1. `src/components/GlobalLoader.tsx` — Full-screen overlay loader

- Black background overlay with `backdrop-blur`, `z-[9999]`, centered content
- "Websiy." text logo (matching Navbar style) with combined pulse + glow-breathing animation
- Subtle "Loading..." text below in muted foreground
- CSS keyframes: scale 1→1.08→1 with neon glow shadow intensity cycling (3s loop)
- Renders via React portal to `document.body`
- Disables interaction via `pointer-events-none` on background

### 2. `src/components/MiniLoader.tsx` — Inline/button loader

- Small "Websiy." text or a simple neon-colored spinner
- Props: `size?: 'sm' | 'md'`, `text?: string` (e.g. "Submitting...")
- Used inside buttons, cards, sections for local loading states

### 3. `src/contexts/LoaderContext.tsx` — Global loader state

- React Context with `showLoader()` / `hideLoader()` functions
- Internal counter (supports nested show/hide calls)
- Renders `<GlobalLoader />` when count > 0
- Wrap app in `<LoaderProvider>` in `App.tsx`

## Updated Files

### 4. `src/App.tsx`

- Wrap `AppContent` with `<LoaderProvider>`
- Add initial page load: show loader until first render completes (useEffect with short delay)

### 5. `src/index.css`

- Add `@keyframes logo-pulse` and `@keyframes logo-glow` animations
- Add `.animate-logo-pulse` and `.animate-logo-glow` utility classes

### 6. `src/layouts/AdminLayout.tsx`

- Show `<GlobalLoader />` while `useAuth()` is in `loading` state (replace current "Loading..." text)

### 7. `src/layouts/ClientLayout.tsx`

- Same: show loader during auth loading

### 8. Key pages using MiniLoader

- `src/pages/admin/AdminDashboard.tsx` — Show mini loader while dashboard data loads
- `src/pages/AuthPage.tsx` — Button loader on form submit
- `src/components/LiveChat.tsx` — Loader while chat initializes

## Design

```text
┌─────────────────────────────┐
│                             │
│      (black overlay)        │
│                             │
│        Websiy.              │  ← pulsing scale + neon glow breathing
│       Loading...            │  ← subtle muted text
│                             │
└─────────────────────────────┘
```

- Logo text: `text-2xl font-bold`, "Websiy" in white, "." in primary (#d5f244)
- Glow: `text-shadow` and `box-shadow` cycling with neon color
- Background: `bg-black/90 backdrop-blur-md`

## Technical Notes

- Text-based logo (no image) — matches existing Navbar/Footer branding
- Counter-based show/hide prevents premature hiding when multiple loaders overlap
- Portal rendering ensures overlay sits above everything including modals
- MiniLoader is a simple standalone component, not tied to context

