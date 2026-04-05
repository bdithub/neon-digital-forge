

# Chat Settings Panel — Admin Dashboard

## Overview

Add a comprehensive "Chat Settings" page at `/admin/chat-settings` where admin can configure the live chat system: pre-chat form fields, departments, auto messages, behavior, notifications, shortcuts, and UI appearance. Settings stored in a new `chat_settings` table (single JSON row) and `chat_departments` table.

## Database Changes (1 Migration)

### New Tables

**`chat_settings`** — Single-row config store
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | Single row |
| prechat_enabled | boolean | Default true |
| prechat_fields | jsonb | Array of field configs (label, type, placeholder, required, order) |
| departments_enabled | boolean | Default false |
| welcome_message | text | Auto greeting |
| auto_reply | text | Auto reply when admin unavailable |
| chat_enabled | boolean | Default true |
| offline_message | text | Shown when chat disabled |
| auto_close_minutes | integer | 0 = disabled |
| browser_notifications | boolean | Default true |
| sound_notifications | boolean | Default true |
| button_text | text | FAB label |
| button_position | text | 'right' or 'left' |
| theme_color | text | Default '#d5f244' |

RLS: Admin ALL, anon/authenticated SELECT.

**`chat_departments`** — Department list
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| name | text | e.g. Sales, Support |
| sort_order | integer | Default 0 |

RLS: Admin ALL, anon SELECT.

### Modify `chats` table
- Add column `department_id` (uuid, nullable, FK → chat_departments)

### Seed default settings
Insert one default row into `chat_settings` with sensible defaults and default prechat_fields JSON:
```json
[
  {"id":"name","label":"Name","type":"text","placeholder":"Your name","required":true,"order":0},
  {"id":"email","label":"Email","type":"email","placeholder":"Your email","required":true,"order":1},
  {"id":"phone","label":"Phone","type":"number","placeholder":"Phone number","required":false,"order":2},
  {"id":"service_type","label":"Service Type","type":"dropdown","placeholder":"Select service","required":true,"order":3,"options":["Website","Software","Automation","Other"]},
  {"id":"message","label":"Message","type":"textarea","placeholder":"How can we help?","required":false,"order":4}
]
```

## New Files

### 1. `src/pages/admin/ChatSettings.tsx`

Tabbed settings page with sections:

- **Pre-Chat Form**: Toggle enable/disable. List of fields with inline editing (label, type, placeholder, required toggle, reorder via up/down buttons). Add/remove fields.
- **Departments**: CRUD list. Enable/disable department dropdown in pre-chat form.
- **Auto Messages**: Welcome message and auto-reply textareas.
- **Behavior**: Chat enable/disable toggle, offline message, auto-close minutes input.
- **Notifications**: Browser and sound notification toggles.
- **Quick Replies**: Existing shortcode management (moved from LiveChat admin page or duplicated).
- **Appearance**: Button text, position (left/right radio), theme color input.

All settings fetched via `useQuery` from `chat_settings` table, saved via UPDATE on change/save button.

### 2. `src/hooks/useChatSettings.ts`

Shared hook that fetches `chat_settings` row + `chat_departments`. Used by both the admin settings page and the visitor `LiveChat.tsx` widget to dynamically render the correct form fields and behavior.

## Updated Files

### 3. `src/components/LiveChat.tsx`

- Import `useChatSettings` hook
- If `chat_enabled` is false, show nothing (or offline message on FAB click)
- Dynamically render pre-chat form fields from `prechat_fields` JSON (instead of hardcoded fields)
- If `departments_enabled`, add department dropdown from `chat_departments`
- Apply `button_position` (left/right), `theme_color`, `button_text` from settings
- Show `welcome_message` as first system message when chat starts
- Store selected `department_id` in the `chats` row on creation

### 4. `src/pages/admin/LiveChat.tsx`

- Remove the quick replies management section (moved to Chat Settings)
- Keep the shortcode suggestion/autocomplete in chat input (reads from same `chat_quick_replies` table)
- Show department badge on each chat in the list

### 5. `src/components/dashboard/AdminSidebar.tsx`

- Add "Chat Settings" nav item with Settings icon → `/admin/chat-settings`

### 6. `src/App.tsx`

- Add route `/admin/chat-settings` → ChatSettings component

### 7. `src/integrations/supabase/types.ts`

- Will be auto-updated after migration

## Technical Notes

- Pre-chat field builder uses a simple array of objects in JSONB — no separate table needed for dynamic fields
- Field reordering uses up/down buttons (no drag-and-drop library to keep it simple)
- Department assignment to specific admins is deferred (would require a junction table + admin user list) — for now departments are tags on chats that admin can filter by
- `chat_settings` is always a single row; queries use `.single()` or `.limit(1)`
- The visitor widget fetches settings with the anon role (SELECT policy allows it)

## Files Summary

1. **Migration SQL** — `chat_settings` table, `chat_departments` table, add `department_id` to `chats`, seed defaults
2. **Create** `src/hooks/useChatSettings.ts`
3. **Create** `src/pages/admin/ChatSettings.tsx`
4. **Update** `src/components/LiveChat.tsx` — Dynamic form fields, departments, behavior settings
5. **Update** `src/pages/admin/LiveChat.tsx` — Remove quick reply management, add department badges
6. **Update** `src/components/dashboard/AdminSidebar.tsx` — Add Chat Settings nav
7. **Update** `src/App.tsx` — Add route

