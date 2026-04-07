

# Fix Login Session & Navbar Auth State

## Root Cause

Two issues:

1. **Race condition in `useAuth`**: `onAuthStateChange` can fire an `INITIAL_SESSION` event with `null` session *before* `getSession()` restores from storage, briefly setting user to null and triggering redirects in layouts.

2. **Navbar is auth-unaware**: The homepage Navbar always shows "Login" regardless of session state. When a logged-in user visits `/`, they see "Login" (appearing logged out), and there's no way to get back to dashboard.

## Changes

### 1. Fix `useAuth.ts` — Eliminate race condition
- Set up `onAuthStateChange` listener first but don't set `loading = false` until `getSession()` completes
- Use a flag to prevent the `INITIAL_SESSION` event from overwriting the session before `getSession` resolves
- This matches the pattern from the Supabase best practices

### 2. Update `Navbar.tsx` — Show auth-aware buttons
- Import and use `useAuth` hook
- When user is logged in: show "Dashboard" button (links to `/admin` or `/client/dashboard` based on role) instead of "Login"
- When not logged in: show "Login" as before
- While loading: show nothing (or a subtle skeleton) in place of the button

**Files modified:** `src/hooks/useAuth.ts`, `src/components/Navbar.tsx`

