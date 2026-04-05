

# SEO Settings, Tracking Integrations & Visitor Analytics Dashboard

## Overview

Add admin-controlled SEO settings, Google Analytics/Facebook Pixel integration, and a visitor analytics dashboard with real-time tracking. Uses existing `site_content` table for SEO/tracking config and a new `site_visits` table for analytics.

## Database Changes (1 Migration)

### New Table

**`site_visits`** — Visitor tracking
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| page_path | text | e.g. "/" |
| referrer | text | Traffic source URL |
| source | text | "direct", "google", "facebook", "referral" |
| device | text | "mobile" or "desktop" |
| browser | text | e.g. "Chrome" |
| ip_address | text | |
| country | text | Optional, derived later |
| session_id | text | Random ID per browser session |
| created_at | timestamptz | Default now() |

RLS: Anon INSERT (for tracking), Admin SELECT/ALL.

Enable Realtime on `site_visits` for live visitor count.

No new tables needed for SEO — store all SEO config as JSON in existing `site_content` table under sections like `"seo_global"`, `"seo_tracking"`, `"seo_branding"`.

## New Files

### 1. `src/pages/admin/SeoSettings.tsx`

Tabbed admin page with:

- **General SEO**: Meta title, description, keywords, author name
- **Open Graph**: OG title, description, OG image upload (to `site-assets` bucket)
- **Branding**: Favicon upload, logo upload, social share image upload
- **Tracking**: Google Analytics ID/script field, Facebook Pixel ID field
- All saved to `site_content` table via upsert (reuses existing `useUpsertContent` pattern from WebsiteSettings)

### 2. `src/pages/admin/AnalyticsDashboard.tsx`

Dashboard showing:

- **Stat Cards**: Total visitors (lifetime), today, this week, this month, this year, live visitors count
- **Charts**: Line graph (daily/weekly/monthly toggle) using Recharts (already installed via chart.tsx)
- **Visitor Table**: Recent visits with page, device, browser, source, time — filterable by date range
- **Live Visitors**: Real-time count via Supabase channel subscription on `site_visits` INSERT events + count of visits in last 5 minutes
- **Traffic Sources**: Pie/bar chart showing direct/google/facebook/referral breakdown

### 3. `src/components/SeoHead.tsx`

Component that fetches SEO settings from `site_content` and dynamically updates `document.title` and meta tags via `useEffect`. Also injects GA/FB Pixel scripts into `<head>` if configured.

### 4. `src/hooks/useVisitorTracking.ts`

Hook used in `App.tsx` or `Index.tsx` that:
- On page load, sends a POST to `site_visits` with page path, referrer, device (from `navigator.userAgent`), browser, session ID (from `sessionStorage`)
- Derives `source` from referrer URL (google.com → "google", facebook.com → "facebook", empty → "direct", else → "referral")
- Runs once per page navigation, debounced per session

## Updated Files

### 5. `src/App.tsx`
- Add routes: `/admin/seo-settings`, `/admin/analytics`
- Import and render `<SeoHead />` and `useVisitorTracking()` at app level (outside admin routes)

### 6. `src/components/dashboard/AdminSidebar.tsx`
- Add "SEO Settings" nav item (Search icon) → `/admin/seo-settings`
- Add "Analytics" nav item (BarChart3 or Activity icon) → `/admin/analytics`

### 7. `src/integrations/supabase/types.ts`
- Auto-updated after migration

## Technical Notes

- SEO meta tags injected via `document.querySelector('meta[name="..."]')?.setAttribute('content', ...)` in a useEffect — no SSR needed since this is a SPA
- GA script injection: create `<script>` element with `async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"` + inline gtag config script
- FB Pixel: inject standard `fbq('init', PIXEL_ID)` script into head, noscript img fallback into body
- Live visitor count: query `SELECT count(DISTINCT session_id) FROM site_visits WHERE created_at > now() - interval '5 minutes'` with real-time subscription to refresh
- Charts use existing `ChartContainer` from `src/components/ui/chart.tsx` with Recharts `LineChart`, `PieChart`
- Device detection: simple regex on `navigator.userAgent` for mobile/desktop
- Session ID: `sessionStorage.getItem('visit_sid') || crypto.randomUUID()` — persists per tab session

## Files Summary

1. **Migration** — `site_visits` table with RLS + realtime
2. **Create** `src/components/SeoHead.tsx` — Dynamic meta tags + tracking script injection
3. **Create** `src/hooks/useVisitorTracking.ts` — Client-side visit logging
4. **Create** `src/pages/admin/SeoSettings.tsx` — SEO/branding/tracking admin panel
5. **Create** `src/pages/admin/AnalyticsDashboard.tsx` — Visitor analytics dashboard with charts
6. **Update** `src/App.tsx` — Routes + SeoHead + tracking hook
7. **Update** `src/components/dashboard/AdminSidebar.tsx` — Nav items

