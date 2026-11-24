ALTER TABLE public.blog_posts ALTER COLUMN slug DROP NOT NULL;
ALTER TABLE public.blog_posts ADD CONSTRAINT blog_posts_published_slug_required CHECK (status <> 'published' OR coalesce(btrim(slug), '') <> '') NOT VALID;
ALTER TABLE public.blog_posts VALIDATE CONSTRAINT blog_posts_published_slug_required;
COMMENT ON COLUMN public.blog_posts.slug IS 'Empty only on a new draft before a title exists; required to publish.';