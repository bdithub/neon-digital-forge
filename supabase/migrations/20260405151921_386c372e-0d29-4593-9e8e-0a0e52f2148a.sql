
-- Site Content (key-value for hero, about, cta, contact sections)
CREATE TABLE public.site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL UNIQUE,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin can manage site_content" ON public.site_content FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view site_content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);

-- Site Tech Stack
CREATE TABLE public.site_tech_stack (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon_url text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.site_tech_stack ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin can manage site_tech_stack" ON public.site_tech_stack FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view site_tech_stack" ON public.site_tech_stack FOR SELECT TO anon, authenticated USING (true);

-- Site Portfolio
CREATE TABLE public.site_portfolio (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  project_link text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.site_portfolio ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin can manage site_portfolio" ON public.site_portfolio FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view site_portfolio" ON public.site_portfolio FOR SELECT TO anon, authenticated USING (true);

-- Site Testimonials
CREATE TABLE public.site_testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  role text NOT NULL DEFAULT '',
  feedback text NOT NULL DEFAULT '',
  rating int NOT NULL DEFAULT 5,
  avatar_url text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.site_testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin can manage site_testimonials" ON public.site_testimonials FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view site_testimonials" ON public.site_testimonials FOR SELECT TO anon, authenticated USING (true);

-- Contact Messages
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anon can submit contact messages" ON public.contact_messages FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Admin can manage contact_messages" ON public.contact_messages FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Site Footer Links
CREATE TABLE public.site_footer_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  url text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0
);
ALTER TABLE public.site_footer_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin can manage site_footer_links" ON public.site_footer_links FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view site_footer_links" ON public.site_footer_links FOR SELECT TO anon, authenticated USING (true);

-- Storage bucket for site assets
INSERT INTO storage.buckets (id, name, public) VALUES ('site-assets', 'site-assets', true);
CREATE POLICY "Admin can upload site assets" ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (bucket_id = 'site-assets' AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view site assets" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'site-assets');

-- Seed default content
INSERT INTO public.site_content (section, content) VALUES
('hero', '{"headline":"We Build Powerful","headline_line2":"Websites &","highlight_word":"Software","subtext":"Expert WordPress & Laravel development. We deliver scalable web applications, automation, and payment solutions that drive growth.","badge_text":"Premium Web & Software Agency","button1_text":"Get Started","button1_link":"#contact","button2_text":"Book a Call","whatsapp_number":"8801XXXXXXXXX"}'::jsonb),
('about', '{"title":"Building the future of web","description":"Websiy Agency is a Bangladesh-based web and software company specializing in modern, scalable digital solutions. We combine WordPress flexibility with Laravel power to deliver products that drive real growth.","stats":[{"value":"50+","label":"Projects"},{"value":"30+","label":"Clients"},{"value":"99%","label":"Satisfaction"},{"value":"3+","label":"Years"}]}'::jsonb),
('cta', '{"title":"Ready to Build Your","highlight":"Next Project?","description":"Let''s turn your idea into a powerful digital product. Get in touch and let''s start building something amazing.","button_text":"Let''s Talk"}'::jsonb),
('contact', '{"phone":"+8801XXXXXXXXX","address":"Bangladesh","facebook_link":"https://facebook.com/websiy"}'::jsonb);

-- Seed default footer links
INSERT INTO public.site_footer_links (label, url, sort_order) VALUES
('Services', '#services', 1),
('Work', '#portfolio', 2),
('About', '#about', 3),
('Contact', '#contact', 4),
('Tracking Page', '/track', 5);

-- Seed default tech stack
INSERT INTO public.site_tech_stack (name, icon_url, sort_order) VALUES
('WordPress', '', 1),
('Laravel', '', 2),
('MySQL', '', 3),
('API', '', 4),
('n8n', '', 5);

-- Seed default portfolio
INSERT INTO public.site_portfolio (title, category, project_link, sort_order) VALUES
('E-Commerce Platform', 'WordPress / WooCommerce', '', 1),
('SaaS Dashboard', 'Laravel / React', '', 2),
('Booking System', 'Laravel / API', '', 3),
('Corporate Website', 'WordPress / Custom', '', 4),
('Payment Portal', 'Laravel / Stripe', '', 5),
('Automation Suite', 'n8n / REST API', '', 6);

-- Seed default testimonials
INSERT INTO public.site_testimonials (client_name, role, feedback, rating, sort_order) VALUES
('Rahim Ahmed', 'Business Owner', 'Websiy Agency completely transformed our online presence. Their WordPress expertise and attention to detail helped us launch a fast, modern website that truly represents our brand.', 5, 1),
('Tanvir Hasan', 'Startup Founder', 'We needed a custom Laravel system for our operations, and they delivered beyond expectations. The platform is smooth, scalable, and exactly what we needed.', 5, 2),
('Nusrat Jahan', 'eCommerce Manager', 'Their automation and API integration saved us countless hours of manual work. Highly professional team with strong technical skills.', 5, 3),
('Mahmudul Karim', 'Entrepreneur', 'From design to development, everything was handled perfectly. If you''re looking for a reliable web and software agency, Websiy is the right choice.', 5, 4);
