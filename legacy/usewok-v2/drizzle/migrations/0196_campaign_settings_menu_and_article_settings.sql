-- Campaign = settings menu: brand fields, keyword job state; Ready = name + description >= 40 + >= 3 keywords + >= 1 country.
ALTER TABLE public.writing_campaigns
  ADD COLUMN IF NOT EXISTS tagline text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS keywords_state text NOT NULL DEFAULT 'idle',
  ADD COLUMN IF NOT EXISTS keywords_error text,
  ADD COLUMN IF NOT EXISTS keywords_requested_at timestamptz,
  ADD COLUMN IF NOT EXISTS bootstrapped_at timestamptz;
ALTER TABLE public.writing_campaigns DROP CONSTRAINT IF EXISTS writing_campaigns_keywords_state_check;
ALTER TABLE public.writing_campaigns ADD CONSTRAINT writing_campaigns_keywords_state_check CHECK (keywords_state IN ('idle','pending','ready','error'));
GRANT INSERT (tagline, logo_url) ON public.writing_campaigns TO authenticated;
GRANT UPDATE (tagline, logo_url) ON public.writing_campaigns TO authenticated;

CREATE OR REPLACE FUNCTION public.writing_campaign_normalize()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
DECLARE k text; seen text[] := '{}'; out text[] := '{}';
  allowed_goals text[] := ARRAY['Get mentioned by AI','Rank on Google','Rank for search','Win vs alternatives','Explain the product','Recruit / trust'];
  allowed_social text[] := ARRAY['Reddit','LinkedIn','X','YouTube','TikTok','Facebook'];
BEGIN
  NEW.name := left(btrim(coalesce(NEW.name, '')), 80);
  IF NEW.name = '' THEN NEW.name := 'Untitled campaign'; END IF;
  NEW.description := left(coalesce(NEW.description, ''), 1200);
  NEW.audience := nullif(left(btrim(coalesce(NEW.audience, '')), 400), '');
  NEW.avoid := nullif(left(btrim(coalesce(NEW.avoid, '')), 400), '');
  NEW.positioning := nullif(left(btrim(coalesce(NEW.positioning, '')), 600), '');
  NEW.website_url := nullif(left(btrim(coalesce(NEW.website_url, '')), 300), '');
  NEW.tagline := nullif(left(btrim(coalesce(NEW.tagline, '')), 160), '');
  NEW.logo_url := nullif(left(btrim(coalesce(NEW.logo_url, '')), 2000), '');
  IF NEW.logo_url IS NOT NULL AND NEW.logo_url !~* '^https://' THEN NEW.logo_url := NULL; END IF;
  FOREACH k IN ARRAY coalesce(NEW.keywords, '{}') LOOP
    k := left(btrim(k), 80);
    IF k <> '' AND NOT (lower(k) = ANY (seen)) THEN seen := seen || lower(k); out := out || k; END IF;
  END LOOP;
  NEW.keywords := out[1:40];
  NEW.countries := (SELECT coalesce(array_agg(c ORDER BY o), '{}') FROM (SELECT DISTINCT ON (lower(left(btrim(c), 60))) left(btrim(c), 60) c, o FROM unnest(coalesce(NEW.countries, '{}')) WITH ORDINALITY u(c, o) WHERE btrim(c) <> '' ORDER BY lower(left(btrim(c), 60)), o) s);
  NEW.countries := NEW.countries[1:30];
  NEW.goals := (SELECT coalesce(array_agg(g ORDER BY array_position(allowed_goals, g)), '{}') FROM (SELECT DISTINCT g FROM unnest(coalesce(NEW.goals, '{}')) g WHERE g = ANY (allowed_goals)) s);
  NEW.social_channels := (SELECT coalesce(array_agg(g ORDER BY array_position(allowed_social, g)), '{}') FROM (SELECT DISTINCT g FROM unnest(coalesce(NEW.social_channels, '{}')) g WHERE g = ANY (allowed_social)) s);
  IF NEW.competitor IS NOT NULL THEN
    IF jsonb_typeof(NEW.competitor) <> 'object' OR btrim(coalesce(NEW.competitor->>'name', '')) = '' THEN NEW.competitor := NULL;
    ELSE NEW.competitor := jsonb_build_object('name', left(btrim(NEW.competitor->>'name'), 120), 'url', nullif(left(btrim(coalesce(NEW.competitor->>'url', '')), 300), ''), 'domain', nullif(left(btrim(coalesce(NEW.competitor->>'domain', '')), 200), ''));
    END IF;
  END IF;
  NEW.setup_step := greatest(0, least(coalesce(NEW.setup_step, 0), 8));
  IF NEW.status IS DISTINCT FROM 'paused' THEN
    NEW.status := CASE WHEN char_length(btrim(NEW.name)) >= 1 AND NEW.name <> 'Untitled campaign'
      AND cardinality(NEW.countries) >= 1
      AND char_length(btrim(NEW.description)) >= 40
      AND cardinality(NEW.keywords) >= 3 THEN 'ready' ELSE 'draft' END;
  END IF;
  IF TG_OP = 'INSERT' OR (NEW.name, NEW.description, NEW.keywords, NEW.audience, NEW.avoid, NEW.language, NEW.status, NEW.website_url, NEW.countries, NEW.goals, NEW.positioning, NEW.social_channels, NEW.competitor, NEW.setup_step, NEW.tagline, NEW.logo_url)
     IS DISTINCT FROM (OLD.name, OLD.description, OLD.keywords, OLD.audience, OLD.avoid, OLD.language, OLD.status, OLD.website_url, OLD.countries, OLD.goals, OLD.positioning, OLD.social_channels, OLD.competitor, OLD.setup_step, OLD.tagline, OLD.logo_url) THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $function$;
UPDATE public.writing_campaigns SET status = status WHERE status <> 'paused';

-- Idea rows: auto-generated titles waiting for an explicit Generate.
ALTER TABLE public.brand_studio_items DROP CONSTRAINT IF EXISTS brand_studio_items_status_check;
ALTER TABLE public.brand_studio_items ADD CONSTRAINT brand_studio_items_status_check CHECK (status IN ('draft','idea','suggested','ignored','generating','ready','error','published','scheduled'));

-- Title job state per workspace scope.
CREATE TABLE public.studio_title_jobs (
  scope_key text PRIMARY KEY,
  user_id uuid NOT NULL,
  campaign_id uuid,
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','ready','error')),
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.studio_title_jobs TO authenticated;
GRANT ALL ON public.studio_title_jobs TO service_role;
ALTER TABLE public.studio_title_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their title jobs" ON public.studio_title_jobs FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Article settings: one row per website scope, written only through the brand-studio function (validated there).
CREATE TABLE public.studio_article_settings (
  scope_key text PRIMARY KEY,
  user_id uuid NOT NULL,
  order_id uuid,
  free_website_id uuid,
  settings jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.studio_article_settings TO authenticated;
GRANT ALL ON public.studio_article_settings TO service_role;
ALTER TABLE public.studio_article_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their article settings" ON public.studio_article_settings FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Style previews: 3 per website per UTC month, counted server-side (shared by image style and cover style).
CREATE TABLE public.studio_style_previews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_key text NOT NULL,
  user_id uuid NOT NULL,
  period text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('image','cover')),
  prompt text NOT NULL DEFAULT '',
  image_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX studio_style_previews_scope_period ON public.studio_style_previews (scope_key, period);
GRANT SELECT ON public.studio_style_previews TO authenticated;
GRANT ALL ON public.studio_style_previews TO service_role;
ALTER TABLE public.studio_style_previews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their style previews" ON public.studio_style_previews FOR SELECT TO authenticated USING (user_id = auth.uid());