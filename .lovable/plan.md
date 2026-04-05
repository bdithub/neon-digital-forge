

# Frontend CMS Control System for Websiy Agency

## Overview

Create a database-driven CMS that lets admin manage all homepage content from the admin panel. All hardcoded content in frontend components will be replaced with dynamic data fetched from Supabase.

## Database Changes (1 Migration)

### New Tables

**`site_content`** — Key-value store for section content (hero, about, CTA, contact info, footer)
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| section | text | e.g. 'hero', 'about', 'cta', 'contact', 'footer' |
| content | jsonb | Section-specific JSON blob |
| updated_at | timestamptz | auto-updated |

RLS: Admin ALL, anon/authenticated SELECT.

**`site_tech_stack`** — Tech stack items
| Column | Type |
|--------|------|
| id | uuid PK |
| name | text |
| icon_url | text (uploaded PNG) |
| sort_order | int |

RLS: Admin ALL, public SELECT.

**`site_portfolio`** — Portfolio projects
| Column | Type |
|--------|------|
| id | uuid PK |
| title | text |
| category | text |
| image_url | text |
| project_link | text |
| sort_order | int |

RLS: Admin ALL, public SELECT.

**`site_testimonials`** — Testimonials
| Column | Type |
|--------|------|
| id | uuid PK |
| client_name | text |
| role | text |
| feedback | text |
| rating | int (1-5) |
| avatar_url | text |
| sort_order | int |

RLS: Admin ALL, public SELECT.

**`contact_messages`** — Form submissions
| Column | Type |
|--------|------|
| id | uuid PK |
| name | text |
| email | text |
| message | text |
| is_read | boolean default false |
| created_at | timestamptz |

RLS: anon INSERT, admin ALL.

**`site_footer_links`** — Footer menu items
| Column | Type |
|--------|------|
| id | uuid PK |
| label | text |
| url | text |
| sort_order | int |

RLS: Admin ALL, public SELECT.

### Storage Bucket
- Create **`site-assets`** (public) for tech stack icons, portfolio images, testimonial avatars.

### `site_content` JSON structure per section:

**hero:**
```json
{
  "headline": "We Build Powerful",
  "headline_line2": "Websites &",
  "highlight_word": "Software",
  "subtext": "Expert WordPress & Laravel...",
  "badge_text": "Premium Web & Software Agency",
  "button1_text": "Get Started",
  "button1_link": "#contact",
  "button2_text": "Book a Call",
  "whatsapp_number": "8801XXXXXXXXX"
}
```

**about:**
```json
{
  "title": "Building the future of web",
  "description": "Websiy Agency is a Bangladesh-based...",
  "stats": [
    { "value": "50+", "label": "Projects" },
    { "value": "30+", "label": "Clients" },
    { "value": "99%", "label": "Satisfaction" },
    { "value": "3+", "label": "Years" }
  ]
}
```

**contact:**
```json
{
  "phone": "+880...",
  "address": "...",
  "facebook_link": "https://facebook.com/..."
}
```

**cta:**
```json
{
  "title": "Ready to Build Your",
  "highlight": "Next Project?",
  "description": "Let's turn your idea...",
  "button_text": "Let's Talk"
}
```

## Frontend Changes

### 1. Create shared hook: `src/hooks/useSiteContent.ts`
- Custom hook to fetch from `site_content` by section key
- Returns data + loading state
- Used by all homepage components

### 2. Update Homepage Components (7 files)
Each component fetches its data dynamically, falling back to current hardcoded values while loading:

- **Hero.tsx** — Fetch `hero` section. "Book a Call" links to `wa.me/{whatsapp_number}`. Hover text color set to black.
- **TechStack.tsx** — Fetch from `site_tech_stack` table. Show uploaded PNG icons via `<img>` instead of emojis.
- **Portfolio.tsx** — Fetch from `site_portfolio` table. Show uploaded images. "View Project" links to `project_link`.
- **About.tsx** — Fetch `about` section content + stats.
- **Testimonials.tsx** — Fetch from `site_testimonials`. Show avatar images, dynamic star ratings.
- **Contact.tsx** — Fetch `contact` section for phone/address/facebook. Form submits to `contact_messages` table. WhatsApp fab uses admin-configured number.
- **Footer.tsx** — Fetch from `site_footer_links`. Include "Tracking Page" link to `/track` by default.
- **CTA.tsx** — Fetch `cta` section content.

### 3. Admin Panel: Create `src/pages/admin/WebsiteSettings.tsx`
Tabbed interface with sections:

- **Hero** — Edit headline, highlight word, subtext, badge, button texts/links, WhatsApp number
- **About** — Edit title, description, 4 stat cards (value + label)
- **Tech Stack** — CRUD table with icon upload, name, sort order
- **Portfolio** — CRUD table with image upload, title, category, link
- **Testimonials** — CRUD table with avatar upload, name, role, feedback, rating
- **Contact Info** — Phone, address, Facebook link
- **Contact Messages** — Read-only table of submitted messages with read/unread status
- **CTA** — Edit title, highlight, description, button text
- **Footer Links** — CRUD table of menu items (label + URL)

### 4. Update AdminSidebar.tsx
- Add "Website" nav item with `Globe` icon → `/admin/website`

### 5. Update App.tsx
- Add route: `/admin/website` → `WebsiteSettings`

## Files Summary

1. **Migration SQL** — 6 new tables + storage bucket + seed default data
2. **Create** `src/hooks/useSiteContent.ts`
3. **Update** `src/components/Hero.tsx`
4. **Update** `src/components/TechStack.tsx`
5. **Update** `src/components/Portfolio.tsx`
6. **Update** `src/components/About.tsx`
7. **Update** `src/components/Testimonials.tsx`
8. **Update** `src/components/Contact.tsx`
9. **Update** `src/components/CTA.tsx`
10. **Update** `src/components/Footer.tsx`
11. **Create** `src/pages/admin/WebsiteSettings.tsx`
12. **Update** `src/components/dashboard/AdminSidebar.tsx`
13. **Update** `src/App.tsx`

## Technical Notes

- All components use fallback hardcoded defaults so the site works even before admin seeds data
- Migration includes INSERT statements to seed current content as initial data
- Image uploads use the `site-assets` public storage bucket
- `site_content` uses upsert (one row per section) for simple key-value updates
- Contact form INSERT uses anon role — no auth required for visitors

