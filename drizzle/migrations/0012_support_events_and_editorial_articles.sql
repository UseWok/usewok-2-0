ALTER TABLE public.support_messages ADD COLUMN kind text NOT NULL DEFAULT 'message';
ALTER TABLE public.support_messages ADD CONSTRAINT support_messages_kind_check CHECK (kind IN ('message','joined'));

CREATE TABLE public.editorial_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  edition text NOT NULL DEFAULT 'blog' CHECK (edition IN ('blog','advertise')),
  scope text NOT NULL DEFAULT 'main',
  title text NOT NULL DEFAULT '',
  excerpt text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT '',
  cover text NOT NULL DEFAULT '',
  thumb text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','scheduled')),
  published_at timestamptz,
  seo_title text NOT NULL DEFAULT '',
  meta_description text NOT NULL DEFAULT '',
  canonical_url text NOT NULL DEFAULT '',
  og_image text NOT NULL DEFAULT '',
  sponsored boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.editorial_articles TO service_role;
ALTER TABLE public.editorial_articles ENABLE ROW LEVEL SECURITY;
CREATE INDEX editorial_articles_status_idx ON public.editorial_articles (status, published_at DESC);