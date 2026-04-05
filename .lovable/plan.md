

# Admin Header Notification System for Contact Messages

## Overview

Add a bell icon with unread count badge to the admin header that opens a dropdown showing recent contact messages. Clicking a message navigates to the Website Settings messages tab and marks it as read. Uses Supabase real-time subscription for live updates.

## No Database Changes Needed

The `contact_messages` table already has `is_read` (boolean) and `created_at` fields.

## Changes

### 1. Create `src/components/dashboard/NotificationBell.tsx`

New component containing all notification logic:

- Fetches unread count and recent messages from `contact_messages` table
- Subscribes to Supabase real-time channel on `contact_messages` for INSERT events to auto-refresh
- Renders a `Bell` icon (lucide) with a neon badge showing unread count (hidden when 0)
- Uses Popover (from shadcn) for the dropdown panel
- Each notification item shows: sender name, message preview (truncated), relative time (e.g. "2 min ago"), bold/glow for unread
- Clicking an item: marks it as read via UPDATE, navigates to `/admin/website` (messages tab)
- "Mark all as read" button at top
- "View All Messages" button at bottom linking to `/admin/website`
- Dark styling (#111 background) with neon accent (#d5f244)

### 2. Update `src/layouts/AdminLayout.tsx`

- Import and add `<NotificationBell />` to the header, positioned at the right side using `ml-auto`
- Header becomes: `SidebarTrigger | "Admin Panel" | ... | NotificationBell`

## Files

1. **Create** `src/components/dashboard/NotificationBell.tsx` — Full notification bell component
2. **Update** `src/layouts/AdminLayout.tsx` — Add bell to header

## Technical Notes

- Real-time subscription via `supabase.channel('contact-messages').on('postgres_changes', ...)` for INSERT events
- Relative time computed with a simple helper (no library needed)
- Query: `select * from contact_messages order by created_at desc limit 10` for dropdown, `select count where is_read = false` for badge
- Uses react-query for data fetching + invalidation on real-time events

