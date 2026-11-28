ALTER TABLE public.blog_posts
ADD COLUMN intro TEXT;

COMMENT ON COLUMN public.blog_posts.intro IS 'Optional standalone article introduction rendered between the title and cover image.';