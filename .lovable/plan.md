

# Project Credential Management System

## Overview
Add a secure credential storage system per project, accessible by both admin and client, with visibility controls, password masking, and copy-to-clipboard functionality.

## Database

### Migration: `project_credentials` table

```sql
CREATE TABLE public.project_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL,
  title text NOT NULL,
  email text NOT NULL DEFAULT '',
  username text NOT NULL DEFAULT '',
  password_encrypted text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  visibility text NOT NULL DEFAULT 'shared',  -- 'admin_only' | 'shared'
  tags text[] NOT NULL DEFAULT '{}',
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.project_credentials ENABLE ROW LEVEL SECURITY;

-- Admin full access
CREATE POLICY "Admin full access on credentials"
  ON public.project_credentials FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

-- Client can view shared credentials for own projects
CREATE POLICY "Client can view shared credentials"
  ON public.project_credentials FOR SELECT TO authenticated
  USING (
    visibility = 'shared'
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

-- Client can insert credentials for own projects
CREATE POLICY "Client can insert credentials"
  ON public.project_credentials FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

-- Client can update own credentials (shared only)
CREATE POLICY "Client can update own credentials"
  ON public.project_credentials FOR UPDATE TO authenticated
  USING (
    created_by = auth.uid()
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  )
  WITH CHECK (
    created_by = auth.uid()
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

-- Client can delete own credentials
CREATE POLICY "Client can delete own credentials"
  ON public.project_credentials FOR DELETE TO authenticated
  USING (
    created_by = auth.uid()
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

-- Updated_at trigger
CREATE TRIGGER update_project_credentials_updated_at
  BEFORE UPDATE ON public.project_credentials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

**Security note**: Passwords will be base64-encoded for basic obfuscation in the database. True encryption would require an edge function with a secret key -- we'll use base64 as a practical first step and can upgrade later.

## New Component: `ProjectCredentials.tsx`

**Location**: `src/components/dashboard/ProjectCredentials.tsx`

Shared component used by both admin and client views. Props: `projectId`, `isAdmin`.

Features:
- Fetches credentials from `project_credentials` table filtered by project
- **Add/Edit dialog** with fields: Title, Email, Username, Password, URL, Notes, Tags (multi-select chips: Hosting/Domain/Website/API), Visibility toggle (admin only -- shown only to admin)
- **Card layout** displaying each credential with masked password (`••••••••`)
- **Show/Hide password** toggle button per card
- **Copy buttons** for email, password, URL with "Copied!" toast feedback
- **Edit/Delete** buttons (admin sees all; client sees only their own)
- Passwords encoded with `btoa()` on save, decoded with `atob()` on display

## File Changes

| File | Change |
|------|--------|
| `src/components/dashboard/ProjectCredentials.tsx` | **New** - Credential CRUD component |
| `src/pages/client/ProjectDetail.tsx` | Add `<ProjectCredentials projectId={id} isAdmin={false} />` section |
| `src/pages/admin/ProjectList.tsx` | Add credentials dialog/section accessible per project |
| `src/integrations/supabase/types.ts` | Auto-updated after migration |
| Migration SQL | New `project_credentials` table with RLS |

## Technical Details

- Tags stored as `text[]` array, rendered as colored badges
- Visibility: `admin_only` credentials hidden from client queries via RLS
- Copy uses `navigator.clipboard.writeText()` with sonner toast
- Password toggle uses local state per credential card
- Component uses `supabase.from('project_credentials' as any)` until types regenerate

