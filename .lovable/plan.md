

# Mobile Responsive Upgrade — Admin Dashboard & Live Chat

## Overview

Make the entire admin dashboard and live chat system fully mobile responsive. The admin live chat page gets a WhatsApp-style single-screen flow on mobile. All admin pages get proper responsive layouts.

## Changes

### 1. `src/layouts/AdminLayout.tsx` — Mobile-friendly admin shell

- Reduce main padding from `p-6` to `p-4 md:p-6`
- The sidebar already uses shadcn's `collapsible="icon"` which handles mobile collapse via `SidebarTrigger` — no changes needed to sidebar itself

### 2. `src/pages/admin/LiveChat.tsx` — WhatsApp-style mobile chat

This is the biggest change. Add mobile detection via `useIsMobile()` hook.

**Desktop (unchanged):** Side-by-side chat list + chat area.

**Mobile layout:**
- Track a `mobileView` state: `'list' | 'chat'`
- When `mobileView === 'list'`: Show only the chat list (full width, no chat area)
- When user taps a chat: Set `mobileView = 'chat'`, show only the chat conversation (full screen)
- Chat header on mobile: Add a back arrow button (←) that sets `mobileView = 'list'` and clears selection
- Show guest name + status badge in mobile chat header
- Input area: sticky at bottom, full width, touch-friendly sizing
- Remove the fixed `w-80` on chat list — use `w-full` on mobile, `w-80` on desktop
- Remove the `gap-4` flex layout on mobile — use conditional rendering instead

### 3. `src/components/LiveChat.tsx` — Mobile visitor chat widget

- Change chat window width from fixed `360px` to responsive: `w-[calc(100vw-1rem)] sm:w-[360px]` on mobile
- Increase `maxHeight` on mobile to nearly full screen: `max-h-[90vh] sm:max-h-[520px]`
- Make input area and send button touch-friendly (min-h-[44px] tap targets)
- Position adjustments: `bottom-3 right-2 sm:bottom-6 sm:right-6`

### 4. `src/pages/admin/AdminDashboard.tsx` — Responsive stat cards

- Already uses `grid-cols-1 md:grid-cols-2 lg:grid-cols-4` — mostly fine
- Reduce heading size on mobile: `text-xl md:text-2xl`

### 5. `src/pages/admin/VisitorAnalytics.tsx` — Responsive charts & tables

- Wrap tables in `overflow-x-auto` containers
- Make chart height responsive: shorter on mobile
- Stack date filter inputs vertically on mobile
- Make tabs scrollable on mobile if needed

### 6. `src/pages/admin/ChatSettings.tsx` — Responsive forms

- Ensure all form inputs are `w-full` on mobile
- Stack horizontal button groups vertically on mobile

### 7. `src/pages/admin/SeoSettings.tsx` — Responsive forms

- Same pattern: full-width inputs, stacked layouts on mobile

### 8. Other admin pages (ClientList, ProjectList, InvoiceList, etc.)

- Wrap all `<Table>` components in `<div className="overflow-x-auto">` for horizontal scroll on mobile
- This is a lightweight fix that works for all table-based pages

## Technical Notes

- Uses existing `useIsMobile()` hook from `src/hooks/use-mobile.tsx` (breakpoint: 768px)
- No new dependencies needed
- Mobile chat view transition: simple conditional render (no animation library needed), smooth feel via CSS transitions
- The shadcn sidebar already supports mobile overlay mode via `SidebarProvider` — the `SidebarTrigger` hamburger works out of the box

## Files Summary

1. **Update** `src/layouts/AdminLayout.tsx` — Responsive padding
2. **Update** `src/pages/admin/LiveChat.tsx` — WhatsApp-style mobile chat flow
3. **Update** `src/components/LiveChat.tsx` — Full-width mobile chat widget
4. **Update** `src/pages/admin/AdminDashboard.tsx` — Minor responsive tweaks
5. **Update** `src/pages/admin/VisitorAnalytics.tsx` — Responsive charts/tables
6. **Update** `src/pages/admin/ChatSettings.tsx` — Responsive forms
7. **Update** `src/pages/admin/SeoSettings.tsx` — Responsive forms
8. **Update** table-based admin pages — Add `overflow-x-auto` wrappers

