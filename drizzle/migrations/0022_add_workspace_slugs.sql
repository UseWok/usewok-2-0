ALTER TABLE public.organizations ADD COLUMN IF NOT EXISTS slug text;
UPDATE public.organizations SET slug = id::text WHERE slug IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS organizations_slug_lower_unique ON public.organizations (lower(slug)) WHERE slug IS NOT NULL;
ALTER TABLE public.organizations DROP CONSTRAINT IF EXISTS organizations_slug_format;
ALTER TABLE public.organizations ADD CONSTRAINT organizations_slug_format CHECK (slug IS NULL OR (char_length(slug) BETWEEN 3 AND 48 AND slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'));