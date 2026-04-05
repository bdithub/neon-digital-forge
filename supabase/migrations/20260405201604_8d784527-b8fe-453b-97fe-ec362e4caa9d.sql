-- Site visits table for visitor analytics
CREATE TABLE public.site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path text NOT NULL DEFAULT '/',
  referrer text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'direct',
  device text NOT NULL DEFAULT 'desktop',
  browser text NOT NULL DEFAULT '',
  ip_address text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  session_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can insert site_visits"
  ON public.site_visits FOR INSERT TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated can insert site_visits"
  ON public.site_visits FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admin can manage site_visits"
  ON public.site_visits FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_site_visits_created_at ON public.site_visits (created_at DESC);
CREATE INDEX idx_site_visits_session_id ON public.site_visits (session_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.site_visits;