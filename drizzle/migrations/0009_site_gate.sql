CREATE TABLE public.site_gate (id int PRIMARY KEY DEFAULT 1 CHECK (id = 1), coming_soon boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.site_gate TO anon, authenticated;
GRANT UPDATE ON public.site_gate TO authenticated;
GRANT ALL ON public.site_gate TO service_role;
ALTER TABLE public.site_gate ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads the gate" ON public.site_gate FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins change the gate" ON public.site_gate FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.site_gate (id, coming_soon) VALUES (1, false) ON CONFLICT DO NOTHING;