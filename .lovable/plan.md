

# Upgrade Live Chat System — Minimize, Message Preview, Smart Shortcodes

## Overview

Enhance both the visitor chat widget and admin chat dashboard with minimize/restore, message preview popups, and smart shortcode autocomplete suggestions.

## Changes

### 1. Update `src/components/LiveChat.tsx` — Visitor Widget

**Minimize/Restore:**
- Add new state `'minimized'` to `ChatState` type (becomes `'closed' | 'form' | 'chat' | 'minimized'`)
- Add a minimize button (Minus icon) next to the close (X) button in the chat header
- When minimized: hide chat window, show the floating bubble with an unread badge count
- Track `unreadWhileMinimized` counter — increments when new admin messages arrive while minimized
- Clicking the bubble restores to `'chat'` state and resets unread count

**Message Preview Popup:**
- When minimized and a new admin message arrives, show a small toast-style popup above the FAB
- Shows sender label ("Support") + truncated message (2 lines max)
- Auto-hides after 3 seconds using a timeout
- Styled as a dark card with neon accent border, positioned above the chat bubble

**Auto-focus input:**
- Add `autoFocus` on the chat input field, plus a `useEffect` to focus when transitioning to chat state

### 2. Update `src/pages/admin/LiveChat.tsx` — Admin Dashboard

**Smart Shortcode Suggestions:**
- Add state: `shortcodeSuggestions` array and `selectedSuggestionIndex` number
- On input change, detect `#` followed by 2+ characters using regex (`/#(\w{2,})$/`)
- Filter `quickReplies` where shortcode starts with the typed prefix (case-insensitive)
- Render a floating suggestion dropdown above the input field (max 5 items)
- Each suggestion shows `#shortcode` and a truncated preview of the full message
- Click a suggestion OR press Tab/Enter when suggestion is highlighted to replace the `#prefix` with the full shortcode message
- Arrow keys navigate suggestions; Escape dismisses
- Styled with dark background (#111), neon highlight on selected item

**Shortcode Management — Add Edit:**
- Add an "edit" mode to existing quick reply cards — click an edit icon to inline-edit the shortcode and message
- Save via upsert, cancel restores original values

### 3. No Database Changes

All features are purely frontend UX improvements. No new tables or columns needed.

## Files

1. **Update** `src/components/LiveChat.tsx` — Add minimize state, unread badge, message preview popup, auto-focus
2. **Update** `src/pages/admin/LiveChat.tsx` — Add smart shortcode suggestion dropdown with keyboard nav, edit quick replies

## Technical Notes

- Message preview popup uses a simple `useState` + `setTimeout(3000)` pattern, not the sonner toast (to control positioning near the FAB)
- Shortcode matching regex: `/#(\w{2,})$/` applied to current input value on every change
- Keyboard navigation for suggestions: ArrowUp/ArrowDown change `selectedSuggestionIndex`, Enter/Tab selects, Escape closes
- Minimize state persists only in-memory (not localStorage) — refreshing page restores full chat view if session is active

