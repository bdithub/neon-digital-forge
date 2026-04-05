
-- Add columns to payment_methods
ALTER TABLE public.payment_methods
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'mobile_banking',
  ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'personal',
  ADD COLUMN IF NOT EXISTS logo_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS bank_details jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Create merchant_config table
CREATE TABLE IF NOT EXISTS public.merchant_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text UNIQUE NOT NULL,
  app_key text NOT NULL DEFAULT '',
  app_secret text NOT NULL DEFAULT '',
  username text NOT NULL DEFAULT '',
  password text NOT NULL DEFAULT '',
  base_url text NOT NULL DEFAULT 'https://tokenized.sandbox.bka.sh/v1.2.0-beta',
  is_live boolean NOT NULL DEFAULT false,
  is_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.merchant_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage merchant config"
  ON public.merchant_config FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create payment-logos storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-logos', 'payment-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to view logos
CREATE POLICY "Public can view logos"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'payment-logos');

-- Admins can upload logos
CREATE POLICY "Admins can upload logos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'payment-logos' AND public.has_role(auth.uid(), 'admin'));

-- Admins can delete logos
CREATE POLICY "Admins can delete logos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'payment-logos' AND public.has_role(auth.uid(), 'admin'));
