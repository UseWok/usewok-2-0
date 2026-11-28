CREATE TABLE public.blog_redirects (
  from_host text NOT NULL,
  from_path text NOT NULL,
  to_url text NOT NULL,
  reason text NOT NULL DEFAULT 'duplicate',
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (from_host, from_path)
);
GRANT SELECT ON public.blog_redirects TO anon, authenticated;
GRANT ALL ON public.blog_redirects TO service_role;
ALTER TABLE public.blog_redirects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads article redirects" ON public.blog_redirects FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.seo_index_status (
  url text PRIMARY KEY,
  post_id uuid,
  indexed boolean NOT NULL DEFAULT false,
  coverage_state text,
  impressions integer NOT NULL DEFAULT 0,
  inspected_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seo_index_status TO authenticated;
GRANT ALL ON public.seo_index_status TO service_role;
ALTER TABLE public.seo_index_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read index status" ON public.seo_index_status FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.seo_maintenance_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ran_at timestamptz NOT NULL DEFAULT now(),
  trigger text NOT NULL DEFAULT 'schedule',
  summary jsonb NOT NULL DEFAULT '{}'::jsonb
);
GRANT SELECT ON public.seo_maintenance_runs TO authenticated;
GRANT ALL ON public.seo_maintenance_runs TO service_role;
ALTER TABLE public.seo_maintenance_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read maintenance runs" ON public.seo_maintenance_runs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));