

# Set Mobile Browser Top Bar Color

Add theme-color meta tags to `index.html` and dynamic support in `SeoHead.tsx`.

## Changes

### 1. `index.html`
Add inside `<head>`:
```html
<meta name="theme-color" content="#d5f244">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
```

### 2. `src/components/SeoHead.tsx`
Add a `useEffect` to dynamically update `theme-color` if admin sets a custom brand color via `seo_branding`. Fallback to `#d5f244`.

**Files modified:** `index.html`, `src/components/SeoHead.tsx`

