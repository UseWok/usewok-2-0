ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

GRANT INSERT, UPDATE, DELETE ON public.blog_posts TO authenticated;

CREATE POLICY "Admins read every post"
ON public.blog_posts FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins create posts"
ON public.blog_posts FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update posts"
ON public.blog_posts FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete posts"
ON public.blog_posts FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Editorial media metadata (URL, intrinsic size, alt, caption).
CREATE TABLE public.blog_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES public.blog_posts(id) ON DELETE SET NULL,
  storage_path text NOT NULL,
  url text NOT NULL,
  width integer,
  height integer,
  alt text,
  caption text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.blog_media TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_media TO authenticated;
GRANT ALL ON public.blog_media TO service_role;

ALTER TABLE public.blog_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Media is publicly readable"
ON public.blog_media FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins manage media"
ON public.blog_media FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));