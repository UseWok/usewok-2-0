-- Content-type pack features become deliverables (one source for workspace, admin, agents).
CREATE OR REPLACE FUNCTION public.sync_order_deliverables(_order_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o record; nets text[] := '{}'; c int := 0;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id AND status = 'paid';
  IF NOT FOUND OR o.customer_id IS NULL THEN RETURN 0; END IF;
  IF o.organization_id IS NOT NULL THEN SELECT coalesce(selected_social_networks,'{}') INTO nets FROM public.organizations WHERE id = o.organization_id; END IF;
  PERFORM set_config('app.actor_type', 'system', true);
  CREATE TEMP TABLE IF NOT EXISTS _want(k text, ft text, n int, title text, planned timestamptz) ON COMMIT DROP;
  DELETE FROM _want;
  INSERT INTO _want
  SELECT 'plan:' || _order_id || ':' || ft || ':' || n, ft, n, title, scheduled_for FROM (
    SELECT p.resource_snapshot->>'feature_type' ft, p.title, p.scheduled_for,
      row_number() OVER (PARTITION BY p.resource_snapshot->>'feature_type' ORDER BY p.idx)::int n
    FROM public.plan_order(_order_id) p
    WHERE p.resource_snapshot->>'feature_type' IN ('editorial_article','aeo_article','seo_article','long_term_seo','social_post','youtube_video','youtube_short')
  ) s;
  -- create missing
  INSERT INTO public.deliverables(workspace_id, order_id, customer_id, category, type, channel, title, status, planned_at, idempotency_key, metadata, customer_visible)
  SELECT _order_id, _order_id, o.customer_id,
    CASE WHEN w.ft = 'editorial_article' THEN 'editorial' WHEN w.ft IN ('aeo_article','seo_article','long_term_seo') THEN 'aeo_seo' ELSE 'social' END,
    CASE WHEN w.ft = 'social_post' THEN (CASE WHEN 'x' = ANY(nets) AND (NOT ('linkedin' = ANY(nets)) OR w.n % 2 = 0) THEN 'x_post' ELSE 'linkedin_post' END) ELSE w.ft END,
    CASE WHEN w.ft = 'social_post' THEN (CASE WHEN 'x' = ANY(nets) AND (NOT ('linkedin' = ANY(nets)) OR w.n % 2 = 0) THEN 'x' ELSE 'linkedin' END) WHEN w.ft LIKE 'youtube%' THEN 'youtube' ELSE NULL END,
    w.title || ' ' || w.n, 'planned', w.planned, w.k, jsonb_build_object('created_by','system','source','plan'), true
  FROM _want w WHERE NOT EXISTS (SELECT 1 FROM public.deliverables d WHERE d.idempotency_key = w.k);
  GET DIAGNOSTICS c = ROW_COUNT;
  -- respread unfinished
  UPDATE public.deliverables d SET planned_at = w.planned FROM _want w
    WHERE d.idempotency_key = w.k AND d.status IN ('planned','preparing') AND d.planned_at IS DISTINCT FROM w.planned;
  -- features removed from the plan: cancel work not started
  UPDATE public.deliverables d SET status = 'cancelled'
    WHERE d.order_id = _order_id AND d.idempotency_key LIKE 'plan:%' AND d.status IN ('planned','preparing')
      AND NOT EXISTS (SELECT 1 FROM _want w WHERE w.k = d.idempotency_key);
  RETURN c;
END $$;

-- Placement items only for directory / backlink / custom features.
CREATE OR REPLACE FUNCTION public.generate_order_items(_order_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE c integer := 0;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.orders WHERE id = _order_id AND status = 'paid') THEN RETURN 0; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.order_delivery_items WHERE order_id = _order_id) THEN
    INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, rule_id, title, description, resource_snapshot, scheduled_for, sort_order, status)
    SELECT _order_id, p.delivery_resource_id, p.rule_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx,
      CASE WHEN p.scheduled_for <= now() THEN 'ready' ELSE 'scheduled' END
    FROM public.plan_order(_order_id) p
    WHERE coalesce(p.resource_snapshot->>'feature_type','custom') IN ('directory','backlink','custom');
    GET DIAGNOSTICS c = ROW_COUNT;
  END IF;
  PERFORM public.sync_order_deliverables(_order_id);
  UPDATE public.orders SET fulfillment_status = 'active' WHERE id = _order_id AND fulfillment_status = 'pending';
  RETURN c;
END $function$;

CREATE OR REPLACE FUNCTION public.recalc_pending(_order_id uuid, _revision_id uuid DEFAULT NULL::uuid, _apply boolean DEFAULT false)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE added jsonb; removed jsonb; moved jsonb;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  CREATE TEMP TABLE IF NOT EXISTS _plan(k text, rule_id uuid, delivery_resource_id uuid, title text, description text, resource_snapshot jsonb, scheduled_for timestamptz, idx int) ON COMMIT DROP;
  CREATE TEMP TABLE IF NOT EXISTS _cur(id uuid, k text, status text, locked boolean, scheduled_for timestamptz, title text) ON COMMIT DROP;
  DELETE FROM _plan; DELETE FROM _cur;
  INSERT INTO _plan SELECT coalesce(p.delivery_resource_id::text, 'internal:' || p.title) || '#' || row_number() OVER (PARTITION BY coalesce(p.delivery_resource_id::text, 'internal:' || p.title) ORDER BY p.idx),
    p.rule_id, p.delivery_resource_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx FROM public.plan_order(_order_id, _revision_id) p
    WHERE coalesce(p.resource_snapshot->>'feature_type','custom') IN ('directory','backlink','custom');
  INSERT INTO _cur SELECT i.id, coalesce(i.delivery_resource_id::text, 'internal:' || i.title) || '#' || row_number() OVER (PARTITION BY coalesce(i.delivery_resource_id::text, 'internal:' || i.title) ORDER BY i.sort_order, i.created_at),
    i.status, (i.schedule_locked OR i.manually_overridden OR i.status NOT IN ('scheduled','ready')), i.scheduled_for, i.title
    FROM public.order_delivery_items i WHERE i.order_id = _order_id AND i.status <> 'cancelled' AND i.rule_id IS NOT NULL;
  SELECT coalesce(jsonb_agg(jsonb_build_object('title', p.title, 'scheduled_for', p.scheduled_for) ORDER BY p.idx), '[]') INTO added FROM _plan p WHERE NOT EXISTS (SELECT 1 FROM _cur c WHERE c.k = p.k);
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'scheduled_for', c.scheduled_for)), '[]') INTO removed FROM _cur c WHERE NOT c.locked AND NOT EXISTS (SELECT 1 FROM _plan p WHERE p.k = c.k);
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'from', c.scheduled_for, 'to', p.scheduled_for)), '[]') INTO moved FROM _cur c JOIN _plan p ON p.k = c.k WHERE NOT c.locked AND c.scheduled_for <> p.scheduled_for;
  IF _apply THEN
    PERFORM set_config('app.recalc', 'on', true);
    IF _revision_id IS NOT NULL THEN UPDATE public.orders SET product_revision_id = _revision_id WHERE id = _order_id; END IF;
    UPDATE public.order_delivery_items i SET status = 'cancelled' FROM _cur c WHERE i.id = c.id AND NOT c.locked AND NOT EXISTS (SELECT 1 FROM _plan p WHERE p.k = c.k);
    UPDATE public.order_delivery_items i SET scheduled_for = p.scheduled_for, sort_order = p.idx FROM _cur c JOIN _plan p ON p.k = c.k WHERE i.id = c.id AND NOT c.locked;
    INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, rule_id, title, description, resource_snapshot, scheduled_for, sort_order, status)
      SELECT _order_id, p.delivery_resource_id, p.rule_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx,
        CASE WHEN p.scheduled_for <= now() THEN 'ready' ELSE 'scheduled' END
      FROM _plan p WHERE NOT EXISTS (SELECT 1 FROM _cur c WHERE c.k = p.k);
    PERFORM public.sync_order_deliverables(_order_id);
    PERFORM set_config('app.recalc', 'off', true);
  END IF;
  RETURN jsonb_build_object('added', added, 'removed', removed, 'rescheduled', moved);
END $function$;

-- Publishing a pack version now updates every active customer on it: new length, new contents, unfinished work respread.
CREATE OR REPLACE FUNCTION public.publish_product_revision(_product_id uuid, _rules jsonb)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE p record; nextn int; rid uuid; r jsonb; i int := 0; o record;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO p FROM public.products WHERE id = _product_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown product'; END IF;
  SELECT coalesce(max(revision_number), 0) + 1 INTO nextn FROM public.product_revisions WHERE product_id = _product_id;
  UPDATE public.product_revisions SET active = false WHERE product_id = _product_id AND active;
  INSERT INTO public.product_revisions(product_id, revision_number, configuration_snapshot, created_by)
  VALUES (_product_id, nextn, jsonb_build_object('code', p.code, 'name', p.name, 'type', p.type, 'duration_days', p.default_duration_days, 'stripe_price_id', p.stripe_price_id, 'rules', coalesce(_rules, '[]'::jsonb)), auth.uid())
  RETURNING id INTO rid;
  FOR r IN SELECT * FROM jsonb_array_elements(coalesce(_rules, '[]'::jsonb)) LOOP
    INSERT INTO public.product_resource_rules(product_revision_id, delivery_resource_id, quantity, sort_order, required, audience_condition, social_network_condition, task_title_override, task_description_override, feature_type)
    VALUES (rid, nullif(r->>'delivery_resource_id','')::uuid, greatest(1, least(1000, coalesce((r->>'quantity')::int, 1))), i,
      coalesce((r->>'required')::boolean, true), coalesce(nullif(r->>'audience_condition',''), 'both'), nullif(r->>'social_network_condition',''),
      nullif(r->>'task_title_override',''), nullif(r->>'task_description_override',''), coalesce(nullif(r->>'feature_type',''), 'custom'));
    i := i + 1;
  END LOOP;
  FOR o IN SELECT id, coalesce(starts_at, purchased_at, created_at) st FROM public.orders
    WHERE product_id = _product_id AND status = 'paid' AND archived_at IS NULL AND fulfillment_status <> 'completed' LOOP
    UPDATE public.orders SET starts_at = o.st, ends_at = o.st + make_interval(days => p.default_duration_days) WHERE id = o.id;
    PERFORM public.recalc_pending(o.id, rid, true);
  END LOOP;
  RETURN rid;
END $function$;