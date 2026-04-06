

# Fix Favicon, Logo & OG Image System

## Current Issues
1. **No favicon `<link>` tag** in `index.html` — browser falls back to `favicon.ico` (exists but no explicit link)
2. **SeoHead component** doesn't handle favicon or twitter:image dynamically from admin settings
3. **Branding tab** in admin already has favicon/logo/social_image upload fields, but the uploaded values are never applied to the document
4. **Navbar** uses text "Websiy." — no logo image used (this is fine, logo from branding is separate)
5. **OG image** hardcoded to lovable.dev placeholder in `index.html`

## Plan

### 1. `index.html` — Add default favicon link + fix OG defaults
- Add `<link rel="icon" type="image/x-icon" href="/favicon.ico">` as default fallback
- Keep existing OG meta tags as defaults (SeoHead overrides them dynamically)

### 2. `src/components/SeoHead.tsx` — Apply favicon + branding dynamically
- Fetch `seo_branding` section (favicon, logo, social_image)
- Add `useEffect` to dynamically set/update `<link rel="icon">` when `branding.favicon` exists, with `?v=timestamp` for cache busting
- Update `twitter:image` meta tag when `og.og_image` or `branding.social_image` is set
- Fallback: if no admin favicon uploaded, keep default `/favicon.ico`

### 3. `src/pages/admin/SeoSettings.tsx` — Improve Branding tab labels
- Change field labels to be clearer: "Favicon (32×32 PNG)" , "Logo (Header)" , "Social Share Image (OG)"
- Add helper text explaining each field's purpose
- No structural changes needed — upload logic already works

### Files Modified
- `index.html`
- `src/components/SeoHead.tsx`
- `src/pages/admin/SeoSettings.tsx`

### Technical Details

**Favicon injection in SeoHead:**
```typescript
// New: fetch branding section
const { data: branding } = useSiteContent<SeoBranding>('seo_branding', {});

useEffect(() => {
  const href = branding.favicon || '/favicon.ico';
  let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/png';
  link.href = branding.favicon ? `${href}?v=${Date.now()}` : href;
}, [branding.favicon]);
```

**Twitter image sync:**
```typescript
// In OG useEffect, also set twitter:image
const img = og.og_image || branding.social_image;
if (img) {
  setMeta('twitter:image', img, false);
}
```

