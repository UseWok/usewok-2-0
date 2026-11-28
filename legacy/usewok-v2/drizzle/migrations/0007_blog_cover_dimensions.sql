ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS cover_image_width integer,
  ADD COLUMN IF NOT EXISTS cover_image_height integer;