ALTER TABLE public.blog_subscribers ADD COLUMN IF NOT EXISTS unsubscribe_token uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE public.blog_subscribers ADD COLUMN IF NOT EXISTS unsubscribed_at timestamptz;
ALTER TABLE public.blog_subscribers ADD COLUMN IF NOT EXISTS welcomed_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS blog_subscribers_unsubscribe_token_key ON public.blog_subscribers (unsubscribe_token);