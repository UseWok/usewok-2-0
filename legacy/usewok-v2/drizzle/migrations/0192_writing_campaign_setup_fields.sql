ALTER TABLE public.writing_campaigns
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS countries text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS goals text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS positioning text,
  ADD COLUMN IF NOT EXISTS social_channels text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS competitor jsonb,
  ADD COLUMN IF NOT EXISTS setup_step integer NOT NULL DEFAULT 0;

GRANT INSERT (website_url, countries, goals, positioning, social_channels, competitor, setup_step) ON public.writing_campaigns TO authenticated;
GRANT UPDATE (website_url, countries, goals, positioning, social_channels, competitor, setup_step) ON public.writing_campaigns TO authenticated;

CREATE OR REPLACE FUNCTION public.writing_campaign_normalize()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
DECLARE k text; seen text[] := '{}'; out text[] := '{}';
  allowed_goals text[] := ARRAY['Get mentioned by AI','Rank for search','Explain the product','Win vs alternatives','Recruit / trust'];
  allowed_social text[] := ARRAY['Reddit','LinkedIn','X','YouTube','TikTok','Facebook'];
BEGIN
  NEW.name := left(btrim(coalesce(NEW.name, '')), 80);
  IF NEW.name = '' THEN NEW.name := 'Untitled campaign'; END IF;
  NEW.description := left(coalesce(NEW.description, ''), 1200);
  NEW.audience := nullif(left(btrim(coalesce(NEW.audience, '')), 400), '');
  NEW.avoid := nullif(left(btrim(coalesce(NEW.avoid, '')), 400), '');
  NEW.positioning := nullif(left(btrim(coalesce(NEW.positioning, '')), 600), '');
  NEW.website_url := nullif(left(btrim(coalesce(NEW.website_url, '')), 300), '');
  FOREACH k IN ARRAY coalesce(NEW.keywords, '{}') LOOP
    k := left(btrim(k), 80);
    IF k <> '' AND NOT (lower(k) = ANY (seen)) THEN seen := seen || lower(k); out := out || k; END IF;
  END LOOP;
  NEW.keywords := out[1:40];
  NEW.countries := (SELECT coalesce(array_agg(DISTINCT left(btrim(c), 60)) FILTER (WHERE btrim(c) <> ''), '{}') FROM unnest(coalesce(NEW.countries, '{}')) c);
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
    NEW.status := CASE WHEN char_length(btrim(NEW.name)) >= 1
      AND NEW.audience IS NOT NULL
      AND cardinality(NEW.countries) >= 1
      AND char_length(coalesce(NEW.positioning, '')) >= 20
      AND char_length(btrim(NEW.description)) >= 40
      AND cardinality(NEW.keywords) >= 3 THEN 'ready' ELSE 'draft' END;
  END IF;
  IF TG_OP = 'INSERT' OR (NEW.name, NEW.description, NEW.keywords, NEW.audience, NEW.avoid, NEW.language, NEW.status, NEW.website_url, NEW.countries, NEW.goals, NEW.positioning, NEW.social_channels, NEW.competitor, NEW.setup_step)
     IS DISTINCT FROM (OLD.name, OLD.description, OLD.keywords, OLD.audience, OLD.avoid, OLD.language, OLD.status, OLD.website_url, OLD.countries, OLD.goals, OLD.positioning, OLD.social_channels, OLD.competitor, OLD.setup_step) THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $function$;

-- Recompute status for existing rows under the new rule.
UPDATE public.writing_campaigns SET status = status WHERE status <> 'paused';