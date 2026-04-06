

# Fix: Client Can't See Admin Role on Credentials

## Root Cause

The `user_roles` table RLS policy only lets users view **their own** role (`user_id = auth.uid()`) or admins view all. When a **client** queries `user_roles` to resolve who created a credential, they get no results for admin user IDs — so every credential defaults to "Client".

## Solution

Store the creator's role directly on the `project_credentials` row at insert time, instead of resolving it client-side from `user_roles`.

### 1. Database Migration

Add a `created_by_role` column:

```sql
ALTER TABLE public.project_credentials
ADD COLUMN created_by_role text NOT NULL DEFAULT 'client';
```

### 2. `ProjectCredentials.tsx` Changes

- **On save**: Set `created_by_role` from the current user's known role (passed via props or fetched once for self).
- **On display**: Use `c.created_by_role` directly instead of looking up `creatorRoles[c.created_by]`.
- **Remove** the `creatorRoles` state and the `user_roles` query in `fetchCredentials` — no longer needed.
- **Filter**: Use `c.created_by_role` for the All/Admin/Client filter.

### 3. Props Update

Add `userRole` prop (or use existing `isAdmin` to derive it):
- `isAdmin ? 'admin' : 'client'` when inserting `created_by_role`.

### Files Modified
- Migration SQL (new column)
- `src/components/dashboard/ProjectCredentials.tsx`

