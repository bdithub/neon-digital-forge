

# Live Chat Support System

## Overview

Build a real-time live chat system where website visitors can chat with admin directly. Includes a floating chat widget, pre-chat form, real-time messaging via Supabase Realtime, admin chat dashboard, quick replies, and sound/browser notifications.

## Database Changes (1 Migration)

### New Tables

**`chats`** — Chat sessions
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| guest_name | text | From pre-chat form |
| guest_email | text | |
| guest_phone | text | |
| service_type | text | Website/Software/Automation/Other |
| status | text | 'active' or 'closed', default 'active' |
| created_at | timestamptz | |
| updated_at | timestamptz | |

RLS: Admin ALL, anon INSERT + SELECT (own session via id match).

**`chat_messages`** — Individual messages
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| chat_id | uuid FK → chats | |
| sender | text | 'guest' or 'admin' |
| message | text | |
| is_read | boolean | default false |
| created_at | timestamptz | |

RLS: Admin ALL, anon INSERT + SELECT (where chat_id matches their session).

**`chat_quick_replies`** — Admin shortcode templates
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| shortcode | text | e.g. 'hello', 'price' |
| message | text | Full expanded message |

RLS: Admin ALL.

### Notes on guest access
Since visitors are anonymous, the chat widget will store the `chat_id` in localStorage. RLS for anon will scope access by matching the chat_id passed in queries. We'll use a simple approach: anon can INSERT messages and SELECT messages for any chat (since chat IDs are UUIDs and effectively unguessable). Admin has full access.

## Frontend Components

### 1. Floating Chat Widget — `src/components/LiveChat.tsx`
- Replaces/sits alongside the existing WhatsApp FAB in the bottom-right corner
- The WhatsApp button moves up; chat button sits at the very bottom-right
- States: closed (just icon) → pre-chat form → active chat
- Stores `chatId` in localStorage to persist across page refreshes
- Dark theme (#000/#111) with neon accent (#d5f244)

**Pre-chat form fields:**
- Name, Email, Phone, Service Type (dropdown), Initial Message (optional)
- On submit: creates row in `chats` table, stores returned `chat_id`

**Chat UI:**
- Message bubbles (guest right, admin left)
- Input field + send button
- Auto-scroll on new messages
- Typing indicator ("Admin is typing...") via Supabase Realtime broadcast
- Real-time subscription on `chat_messages` for this `chat_id`

### 2. Admin Chat Dashboard — `src/pages/admin/LiveChat.tsx`
- List of all chats (active first, then closed) with guest details
- Click a chat to open conversation view
- Real-time message updates via Supabase subscription
- Quick reply: typing `#shortcode` in input auto-expands to full message
- Close chat button (sets status to 'closed')
- Sound notification (short beep via Web Audio API) on new message
- Browser notification (Notification API) on new message when tab not focused
- Manage quick replies section (CRUD for shortcodes)

### 3. Integration Points
- **AdminSidebar.tsx**: Add "Live Chat" item with `MessageSquare` icon → `/admin/live-chat`
- **App.tsx**: Add route `/admin/live-chat` → LiveChat component
- **Index.tsx or App.tsx**: Mount `<LiveChat />` globally so it appears on all public pages
- **Contact.tsx**: Adjust WhatsApp FAB position to accommodate chat button (move WhatsApp up to `bottom-20`)

## Files Summary

1. **Migration SQL** — 3 new tables (`chats`, `chat_messages`, `chat_quick_replies`) with RLS
2. **Create** `src/components/LiveChat.tsx` — Floating chat widget with pre-chat form + chat UI
3. **Create** `src/pages/admin/LiveChat.tsx` — Admin chat dashboard with conversations, quick replies, notifications
4. **Update** `src/components/dashboard/AdminSidebar.tsx` — Add "Live Chat" nav item
5. **Update** `src/App.tsx` — Add admin route + mount LiveChat widget globally
6. **Update** `src/components/Contact.tsx` — Adjust WhatsApp FAB positioning

## Technical Notes

- Real-time messaging uses `supabase.channel().on('postgres_changes', ...)` for INSERT events on `chat_messages`
- Typing indicator uses Supabase Realtime broadcast (not DB) — `channel.send({ type: 'broadcast', event: 'typing' })`
- Sound uses Web Audio API (no audio files needed) — generates a short tone programmatically
- Browser notifications use the Notification API with permission request
- Quick replies: admin input is checked for `#keyword` pattern before send; if matched, the shortcode's message replaces it
- Guest chat persistence: `chatId` stored in localStorage; on reload, chat resumes if status is still 'active'
- No auth required for guests — uses anon Supabase role
- Input validation: name/email required, phone optional, message max 1000 chars

