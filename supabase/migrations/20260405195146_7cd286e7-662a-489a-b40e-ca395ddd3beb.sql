
-- Create chat_settings table (single-row config)
CREATE TABLE public.chat_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prechat_enabled boolean NOT NULL DEFAULT true,
  prechat_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  departments_enabled boolean NOT NULL DEFAULT false,
  welcome_message text NOT NULL DEFAULT 'Hello! How can we help you?',
  auto_reply text NOT NULL DEFAULT 'We will respond shortly.',
  chat_enabled boolean NOT NULL DEFAULT true,
  offline_message text NOT NULL DEFAULT 'We are currently offline. Please leave a message.',
  auto_close_minutes integer NOT NULL DEFAULT 0,
  browser_notifications boolean NOT NULL DEFAULT true,
  sound_notifications boolean NOT NULL DEFAULT true,
  button_text text NOT NULL DEFAULT 'Chat with us',
  button_position text NOT NULL DEFAULT 'right',
  theme_color text NOT NULL DEFAULT '#d5f244'
);

ALTER TABLE public.chat_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can manage chat_settings" ON public.chat_settings FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view chat_settings" ON public.chat_settings FOR SELECT TO anon, authenticated USING (true);

-- Seed default row
INSERT INTO public.chat_settings (prechat_fields) VALUES (
  '[{"id":"name","label":"Name","type":"text","placeholder":"Your name","required":true,"order":0},{"id":"email","label":"Email","type":"email","placeholder":"Your email","required":true,"order":1},{"id":"phone","label":"Phone","type":"number","placeholder":"Phone number","required":false,"order":2},{"id":"service_type","label":"Service Type","type":"dropdown","placeholder":"Select service","required":true,"order":3,"options":["Website","Software","Automation","Other"]},{"id":"message","label":"Message","type":"textarea","placeholder":"How can we help?","required":false,"order":4}]'
);

-- Create chat_departments table
CREATE TABLE public.chat_departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);

ALTER TABLE public.chat_departments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can manage chat_departments" ON public.chat_departments FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view chat_departments" ON public.chat_departments FOR SELECT TO anon, authenticated USING (true);

-- Add department_id to chats
ALTER TABLE public.chats ADD COLUMN department_id uuid REFERENCES public.chat_departments(id) ON DELETE SET NULL;
