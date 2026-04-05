

# Plan: Add Admin-Controlled Client Creation via Edge Function

## What's Missing

The system is already built with most features working. The key gap is: **Admin cannot manually create client accounts** because creating a Supabase Auth user requires the service role key, which cannot be used client-side.

## Solution

Create a Supabase Edge Function that uses the Admin API to create auth users on behalf of the admin.

## Changes

### 1. New Edge Function: `supabase/functions/create-client/index.ts`

- Accepts POST with `{ email, password, full_name, phone, company }`
- Validates the caller is an admin (check JWT + `has_role` query)
- Uses `supabase.auth.admin.createUser()` with the service role key to create the auth user
- Updates the auto-created profile with phone and company fields
- Returns the new user ID and generated password (if auto-generated)

### 2. Update `src/pages/admin/ClientList.tsx`

- Add "Add Client" button (currently exists but `openAdd` is defined but never wired to UI)
- Wire the Add Client button into the header
- In the dialog for new clients, add a password field (with auto-generate option)
- On save for new client: call the edge function instead of directly inserting into profiles
- Show success with the client's login credentials so admin can share them

### 3. Minor: Add password generation utility

- Simple random password generator function (8-12 chars, alphanumeric)
- Used in the Add Client dialog when "auto-generate" is toggled

## Technical Details

- Edge function uses `SUPABASE_SERVICE_ROLE_KEY` (already available as a secret)
- The `handle_new_user` trigger will auto-create the profile and assign the `client` role
- After user creation, the edge function updates the profile with phone/company
- No database schema changes needed — existing tables and triggers handle everything

## Files Modified/Created

1. **Create** `supabase/functions/create-client/index.ts` — Edge function for admin user creation
2. **Update** `src/pages/admin/ClientList.tsx` — Add client creation form with password field, wire to edge function, add "Add Client" button to header

