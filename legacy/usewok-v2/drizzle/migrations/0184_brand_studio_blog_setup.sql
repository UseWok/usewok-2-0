ALTER TABLE public.brand_studio_blogs
  ADD COLUMN IF NOT EXISTS blog_name text,
  ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'mailcheap',
  ADD COLUMN IF NOT EXISTS setup_completed_at timestamptz;
ALTER TABLE public.brand_studio_blogs DROP CONSTRAINT IF EXISTS brand_studio_blogs_theme_check;
ALTER TABLE public.brand_studio_blogs ADD CONSTRAINT brand_studio_blogs_theme_check
  CHECK (theme IN ('mailcheap','broadsheet','garden','midnight','poster','swiss','typewriter','sunset'));
ALTER TABLE public.brand_studio_blogs DROP CONSTRAINT IF EXISTS brand_studio_blogs_blog_name_check;
ALTER TABLE public.brand_studio_blogs ADD CONSTRAINT brand_studio_blogs_blog_name_check
  CHECK (blog_name IS NULL OR char_length(btrim(blog_name)) BETWEEN 1 AND 80);