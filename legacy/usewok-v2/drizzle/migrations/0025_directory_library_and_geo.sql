ALTER TABLE public.delivery_resources
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS submission_url text,
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS region text NOT NULL DEFAULT 'Global',
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS industry_tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS priority integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS domain_rating integer,
  ADD COLUMN IF NOT EXISTS normalized_name text,
  ADD COLUMN IF NOT EXISTS domain text;

CREATE OR REPLACE FUNCTION public.normalize_resource()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.normalized_name := regexp_replace(lower(coalesce(NEW.name,'')), '[^a-z0-9]', '', 'g');
  NEW.domain := nullif(regexp_replace(lower(split_part(regexp_replace(coalesce(NEW.website_url, NEW.submission_url, NEW.destination_url, ''), '^[a-z]+://', '', 'i'), '/', 1)), '^www\.', ''), '');
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS delivery_resources_normalize ON public.delivery_resources;
CREATE TRIGGER delivery_resources_normalize BEFORE INSERT OR UPDATE ON public.delivery_resources FOR EACH ROW EXECUTE FUNCTION public.normalize_resource();
CREATE INDEX IF NOT EXISTS delivery_resources_norm_idx ON public.delivery_resources(normalized_name);
CREATE INDEX IF NOT EXISTS delivery_resources_domain_idx ON public.delivery_resources(domain);

ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS target_market text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS timezone text;

-- Confirmed onboarding market -> workspace market + timezone (never guessed from IP).
CREATE OR REPLACE FUNCTION public.org_market_from_answers()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE m text := upper(coalesce(NEW.questionnaire_answers->>'market', ''));
BEGIN
  IF NEW.target_market IS NULL AND m <> '' THEN
    NEW.target_market := CASE WHEN m = 'US' THEN 'United States' WHEN m IN ('GB','UK') THEN 'United Kingdom'
      WHEN m IN ('WORLD','OTHER') THEN 'Worldwide'
      WHEN m IN ('EU','FR','DE','ES','IT','NL','BE','PT','IE','AT','SE','DK','FI','PL','CH','NO') THEN 'Europe' ELSE 'Worldwide' END;
    NEW.country := CASE WHEN length(m) = 2 THEN m ELSE NULL END;
  END IF;
  IF NEW.timezone IS NULL THEN
    NEW.timezone := CASE NEW.target_market WHEN 'United States' THEN 'America/New_York' WHEN 'United Kingdom' THEN 'Europe/London' WHEN 'Europe' THEN 'Europe/Paris' ELSE 'UTC' END;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS organizations_market ON public.organizations;
CREATE TRIGGER organizations_market BEFORE INSERT OR UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.org_market_from_answers();
UPDATE public.organizations SET questionnaire_answers = questionnaire_answers WHERE target_market IS NULL;

CREATE OR REPLACE FUNCTION public.region_matches(_resource_region text, _market text)
 RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT coalesce(_resource_region,'Global') IN ('Global','Worldwide') OR coalesce(_market,'Worldwide') = 'Worldwide'
    OR lower(_resource_region) = lower(_market)
    OR (_market = 'United Kingdom' AND _resource_region = 'Europe')
$$;

-- Assign directories to an order: explicit list, or auto (region, category, industry, language, unused, active, priority).
CREATE OR REPLACE FUNCTION public.assign_directories(_order_id uuid, _resource_ids uuid[] DEFAULT NULL, _count integer DEFAULT 10)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o record; org record; dur int; st timestamptz; tz text; c int;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown order'; END IF;
  SELECT * INTO org FROM public.organizations WHERE id = o.organization_id;
  tz := coalesce(org.timezone, 'UTC');
  dur := greatest(1, coalesce(ceil(extract(epoch FROM (o.ends_at - o.starts_at)) / 86400.0)::int, 14));
  st := date_trunc('day', coalesce(o.starts_at, o.purchased_at, now()) AT TIME ZONE tz) AT TIME ZONE tz;
  WITH used AS (
    SELECT i.delivery_resource_id FROM public.order_delivery_items i JOIN public.orders x ON x.id = i.order_id
    WHERE i.delivery_resource_id IS NOT NULL AND i.status <> 'cancelled' AND (x.id = _order_id OR (org.id IS NOT NULL AND x.organization_id = org.id))
  ), pick AS (
    SELECT d.* FROM public.delivery_resources d
    WHERE d.active AND d.quality_status = 'approved' AND d.id NOT IN (SELECT delivery_resource_id FROM used)
      AND (CASE WHEN _resource_ids IS NOT NULL THEN d.id = ANY(_resource_ids)
           ELSE public.region_matches(d.region, org.target_market)
             AND (d.audience_fit = 'both' OR org.audience_type IS NULL OR d.audience_fit = org.audience_type OR org.audience_type IN ('mixed','unknown')) END)
    ORDER BY (lower(d.region) = lower(coalesce(org.target_market,''))) DESC, d.priority DESC, d.domain_rating DESC NULLS LAST, d.name
    LIMIT CASE WHEN _resource_ids IS NOT NULL THEN 1000 ELSE greatest(1, least(_count, 500)) END
  ), n AS (SELECT p.*, (row_number() OVER () - 1)::int AS i, count(*) OVER ()::int AS total FROM pick p),
  dd AS (SELECT n.*, CASE WHEN total <= 1 THEN 0 ELSE floor(i * dur::numeric / total)::int END AS dn FROM n),
  s AS (SELECT dd.*, row_number() OVER (PARTITION BY dn ORDER BY i) AS k, count(*) OVER (PARTITION BY dn) AS per_day FROM dd)
  INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, title, description, resource_snapshot, scheduled_for, sort_order, status)
  SELECT _order_id, s.id, coalesce(nullif(s.default_task_title,''), 'Submit to ' || s.name), s.default_task_description,
    jsonb_build_object('name', s.name, 'type', s.resource_type, 'url', coalesce(s.submission_url, s.website_url, s.destination_url), 'region', s.region, 'category', s.category),
    st + make_interval(days => s.dn, mins => (540 + floor((s.k - 0.5) * 540.0 / s.per_day) + (abs(hashtext(s.id::text)) % 17) - 8)::int),
    1000 + s.i, 'scheduled'
  FROM s;
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.order_delivery_items SET status = 'ready' WHERE order_id = _order_id AND status = 'scheduled' AND scheduled_for <= now();
  RETURN c;
END $$;
REVOKE ALL ON FUNCTION public.assign_directories(uuid, uuid[], integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.assign_directories(uuid, uuid[], integer) TO authenticated;