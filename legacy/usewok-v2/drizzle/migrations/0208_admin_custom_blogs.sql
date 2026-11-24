ALTER TABLE public.brand_studio_blogs
  ADD COLUMN IF NOT EXISTS admin_managed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS api_key_prefix text UNIQUE,
  ADD COLUMN IF NOT EXISTS api_key_hash text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS tagline text;
COMMENT ON COLUMN public.brand_studio_blogs.api_key_hash IS 'SHA-256 of the per-blog publishing key for admin-created custom blogs; the key itself is shown once.';