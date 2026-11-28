CREATE OR REPLACE FUNCTION public.assign_directories(_order_id uuid, _resource_ids uuid[] DEFAULT NULL, _count integer DEFAULT 10)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE o record; org record; dur int; st timestamptz; tz text; c int;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown order'; END IF;
  SELECT * INTO org FROM public.organizations WHERE id = o.organization_id;
  tz := coalesce(org.timezone, 'UTC');
  dur := greatest(1, coalesce(ceil(extract(epoch FROM (o.ends_at - o.starts_at)) / 86400.0)::int, 10));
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
  INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, title, description, resource_snapshot, scheduled_for, sort_order, status, customer_visible)
  SELECT _order_id, s.id, coalesce(nullif(s.default_task_title,''), 'Submit to ' || s.name), s.default_task_description,
    jsonb_build_object('name', s.name, 'type', s.resource_type, 'url', coalesce(s.submission_url, s.website_url, s.destination_url), 'region', s.region, 'category', s.category),
    st + make_interval(days => s.dn, mins => (540 + floor((s.k - 0.5) * 540.0 / s.per_day) + (abs(hashtext(s.id::text)) % 17) - 8)::int),
    1000 + s.i, CASE WHEN st + make_interval(days => s.dn) <= now() THEN 'in_progress' ELSE 'scheduled' END, true
  FROM s;
  GET DIAGNOSTICS c = ROW_COUNT;
  RETURN c;
END $$;

CREATE OR REPLACE FUNCTION public.promote_ready_items()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE c int;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  UPDATE public.order_delivery_items
  SET status = 'in_progress'
  WHERE status IN ('scheduled','ready') AND scheduled_for <= now();
  GET DIAGNOSTICS c = ROW_COUNT;
  WITH done AS (
    UPDATE public.orders o SET fulfillment_status = 'completed' WHERE fulfillment_status = 'active'
      AND NOT EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id AND i.status NOT IN ('delivered','verified','cancelled'))
      AND EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id)
    RETURNING o.id, o.customer_id
  )
  INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
  SELECT customer_id, id, 'plan_completed', 'Plan completed', 'All deliveries in your plan are complete.', '/app/impact'
  FROM done WHERE customer_id IS NOT NULL;
  RETURN c;
END $$;

CREATE OR REPLACE FUNCTION public.log_delivery_item_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE event_name text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_events(workspace_id, actor_type, event_type, metadata, customer_visible)
    VALUES (NEW.order_id, 'system', 'placement.created', jsonb_build_object('title', NEW.title, 'status', NEW.status, 'target_url', NEW.proof_url), NEW.customer_visible);
  ELSIF NEW.status IS DISTINCT FROM OLD.status OR NEW.proof_url IS DISTINCT FROM OLD.proof_url OR NEW.customer_visible IS DISTINCT FROM OLD.customer_visible THEN
    event_name := CASE WHEN NEW.status IN ('delivered','verified') THEN 'placement.live' ELSE 'placement.status_changed' END;
    INSERT INTO public.activity_events(workspace_id, actor_type, event_type, metadata, customer_visible)
    VALUES (NEW.order_id, CASE WHEN auth.uid() IS NOT NULL AND public.is_staff(auth.uid()) THEN 'admin' ELSE 'system' END, event_name, jsonb_build_object('title', NEW.title, 'from', OLD.status, 'to', NEW.status, 'target_url', NEW.proof_url), NEW.customer_visible);
    IF NEW.customer_visible AND NOT OLD.customer_visible THEN
      INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
      SELECT o.customer_id, NEW.order_id, 'placement_started', 'New placement work added', NEW.title || ' is now in your delivery plan.', '/app/proof'
      FROM public.orders o WHERE o.id = NEW.order_id AND o.customer_id IS NOT NULL;
    ELSIF NEW.status IN ('delivered','verified') AND NEW.proof_url IS NOT NULL THEN
      INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
      SELECT o.customer_id, NEW.order_id, event_name, NEW.title || ' is now live', 'Your placement link is available.', NEW.proof_url
      FROM public.orders o WHERE o.id = NEW.order_id AND o.customer_id IS NOT NULL;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS delivery_items_activity ON public.order_delivery_items;
CREATE TRIGGER delivery_items_activity
AFTER INSERT OR UPDATE OF status, proof_url, customer_visible ON public.order_delivery_items
FOR EACH ROW EXECUTE FUNCTION public.log_delivery_item_activity();