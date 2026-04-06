
CREATE TABLE public.project_credentials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  email text NOT NULL DEFAULT '',
  username text NOT NULL DEFAULT '',
  password_encrypted text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  visibility text NOT NULL DEFAULT 'shared',
  tags text[] NOT NULL DEFAULT '{}',
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.project_credentials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on credentials"
  ON public.project_credentials FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Client can view shared credentials"
  ON public.project_credentials FOR SELECT TO authenticated
  USING (
    visibility = 'shared'
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

CREATE POLICY "Client can insert credentials"
  ON public.project_credentials FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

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

CREATE POLICY "Client can delete own credentials"
  ON public.project_credentials FOR DELETE TO authenticated
  USING (
    created_by = auth.uid()
    AND project_id IN (SELECT id FROM public.projects WHERE client_id = auth.uid())
  );

CREATE TRIGGER update_project_credentials_updated_at
  BEFORE UPDATE ON public.project_credentials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
