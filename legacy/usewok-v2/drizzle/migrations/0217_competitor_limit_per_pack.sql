-- Owner rule (Nov 13): competitors per pack (free 1, Starter/Foundation 3, Growth/All-in 5, Bundle 10).
-- Mirrors supabase/functions/_shared/competitor-limits.js. Customers can never add above the limit;
-- existing lists above it are kept (never deleted) and may only shrink, so the app asks which to remove.
CREATE OR REPLACE FUNCTION public.campaign_competitor_limit(_order_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN _order_id IS NULL THEN 1
    ELSE COALESCE((
      SELECT CASE p.code WHEN 'growth' THEN 5 WHEN 'allin' THEN 5 WHEN 'bundle' THEN 10 ELSE 3 END
      FROM public.orders o LEFT JOIN public.products p ON p.id = o.product_id
      WHERE o.id = _order_id
    ), 3)
  END
$$;

CREATE OR REPLACE FUNCTION public.guard_campaign_competitors()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  _new integer := COALESCE(jsonb_array_length(CASE WHEN jsonb_typeof(to_jsonb(NEW.competitors)) = 'array' THEN to_jsonb(NEW.competitors) ELSE '[]'::jsonb END), 0);
  _old integer := 0;
BEGIN
  IF auth.role() = 'service_role' OR auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN
    _old := COALESCE(jsonb_array_length(CASE WHEN jsonb_typeof(to_jsonb(OLD.competitors)) = 'array' THEN to_jsonb(OLD.competitors) ELSE '[]'::jsonb END), 0);
  END IF;
  IF _new > public.campaign_competitor_limit(NEW.order_id) AND _new > _old THEN
    RAISE EXCEPTION 'competitor_limit' USING HINT = 'This pack cannot follow that many competitors.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_campaign_competitors ON public.writing_campaigns;
CREATE TRIGGER guard_campaign_competitors
BEFORE INSERT OR UPDATE OF competitors ON public.writing_campaigns
FOR EACH ROW EXECUTE FUNCTION public.guard_campaign_competitors();