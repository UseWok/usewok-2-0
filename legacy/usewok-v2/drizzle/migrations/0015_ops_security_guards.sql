CREATE OR REPLACE FUNCTION public.promote_ready_items() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c int;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  UPDATE public.order_delivery_items SET status = 'ready' WHERE status = 'scheduled' AND scheduled_for <= now();
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.orders o SET fulfillment_status = 'completed' WHERE fulfillment_status = 'active'
    AND NOT EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id AND i.status NOT IN ('delivered','verified','cancelled'))
    AND EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id);
  RETURN c;
END $$;
REVOKE EXECUTE ON FUNCTION public.promote_ready_items() FROM authenticated;
CREATE OR REPLACE FUNCTION public.audit_row() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b jsonb; a jsonb; kind text := CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END;
BEGIN
  IF TG_OP <> 'INSERT' THEN b := to_jsonb(OLD); END IF;
  IF TG_OP <> 'DELETE' THEN a := to_jsonb(NEW); END IF;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
  VALUES (auth.uid(), kind, lower(TG_OP), TG_TABLE_NAME, coalesce(a->>'id', b->>'id', a->>'provider', b->>'provider'), b, a);
  RETURN COALESCE(NEW, OLD);
END $$;
CREATE OR REPLACE FUNCTION public.guard_delivery_item() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND public.is_operator(auth.uid()) AND NOT public.is_staff(auth.uid()) THEN
    IF NEW.operator_id IS DISTINCT FROM OLD.operator_id OR NEW.order_id IS DISTINCT FROM OLD.order_id OR NEW.delivery_resource_id IS DISTINCT FROM OLD.delivery_resource_id OR NEW.resource_snapshot IS DISTINCT FROM OLD.resource_snapshot OR NEW.title IS DISTINCT FROM OLD.title OR NEW.customer_visible IS DISTINCT FROM OLD.customer_visible OR NEW.status IN ('verified','cancelled') THEN RAISE EXCEPTION 'Operator action not allowed'; END IF;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status IN ('delivered','verified') THEN
      IF auth.uid() IS NULL AND coalesce(current_setting('app.integration_proof', true), '') <> 'on' THEN RAISE EXCEPTION 'Delivered/verified requires explicit action'; END IF;
      IF coalesce(NEW.proof_url, '') = '' AND coalesce(NEW.proof_note, '') = '' THEN RAISE EXCEPTION 'Add proof first'; END IF;
      IF NEW.status = 'verified' AND coalesce(NEW.proof_url, '') = '' THEN RAISE EXCEPTION 'Verified requires proof URL'; END IF;
      IF NEW.status = 'delivered' THEN NEW.completed_at := coalesce(NEW.completed_at, now()); END IF;
      IF NEW.status = 'verified' THEN NEW.verified_at := now(); NEW.completed_at := coalesce(NEW.completed_at, now()); END IF;
    END IF;
    IF NEW.status = 'blocked' AND coalesce(trim(NEW.blocked_reason), '') = '' THEN RAISE EXCEPTION 'Blocked task requires reason'; END IF;
    IF OLD.status IN ('delivered','verified') AND NEW.status IN ('scheduled','ready','cancelled') THEN RAISE EXCEPTION 'Delivered work cannot revert to pending'; END IF;
    IF OLD.status IN ('delivered','verified') AND auth.uid() IS NOT NULL AND NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'Completed work is immutable'; END IF;
  END IF;
  IF NEW.scheduled_for IS DISTINCT FROM OLD.scheduled_for AND auth.uid() IS NOT NULL THEN
    NEW.manually_overridden := true; NEW.schedule_locked := true;
  END IF;
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.generate_order_items(_order_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c integer;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  IF EXISTS (SELECT 1 FROM public.order_delivery_items WHERE order_id = _order_id) THEN RETURN 0; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.orders WHERE id = _order_id AND status = 'paid') THEN RETURN 0; END IF;
  INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, rule_id, title, description, resource_snapshot, scheduled_for, sort_order, status)
  SELECT _order_id, p.delivery_resource_id, p.rule_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx,
    CASE WHEN p.scheduled_for <= now() THEN 'ready' ELSE 'scheduled' END
  FROM public.plan_order(_order_id) p;
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.orders SET fulfillment_status = 'active' WHERE id = _order_id AND fulfillment_status = 'pending';
  RETURN c;
END $$;
REVOKE EXECUTE ON FUNCTION public.generate_order_items(uuid) FROM authenticated;
CREATE OR REPLACE FUNCTION public.plan_order(_order_id uuid, _revision_id uuid DEFAULT NULL)
RETURNS TABLE(idx integer, rule_id uuid, delivery_resource_id uuid, title text, description text, resource_snapshot jsonb, scheduled_for timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE o record; rev uuid; aud text := 'unknown'; nets text[] := '{}'; dur integer; st timestamptz;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RETURN; END IF;
  rev := coalesce(_revision_id, o.product_revision_id);
  IF o.organization_id IS NOT NULL THEN SELECT audience_type, selected_social_networks INTO aud, nets FROM public.organizations WHERE id = o.organization_id; END IF;
  SELECT coalesce((configuration_snapshot->>'duration_days')::int, 7) INTO dur FROM public.product_revisions WHERE id = rev;
  IF o.starts_at IS NOT NULL AND o.ends_at IS NOT NULL THEN dur := greatest(1, ceil(extract(epoch FROM (o.ends_at - o.starts_at)) / 86400.0)::int); END IF;
  st := date_trunc('day', coalesce(o.starts_at, o.purchased_at, now()));
  RETURN QUERY WITH expanded AS (
    SELECT r.id AS rid, r.sort_order, g AS copy, d.id AS did,
      coalesce(nullif(r.task_title_override,''), nullif(d.default_task_title,''), d.name, 'Internal task') AS t,
      coalesce(nullif(r.task_description_override,''), d.default_task_description) AS ds,
      CASE WHEN d.id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('name', d.name, 'type', d.resource_type, 'url', d.destination_url, 'audience_fit', d.audience_fit, 'network', d.supported_network) END AS snap
    FROM public.product_resource_rules r LEFT JOIN public.delivery_resources d ON d.id = r.delivery_resource_id
    CROSS JOIN LATERAL generate_series(1, r.quantity) g
    WHERE r.product_revision_id = rev AND r.active AND (d.id IS NULL OR (d.active AND d.quality_status = 'approved'))
      AND (r.audience_condition = 'both' OR r.audience_condition = aud OR aud = 'mixed')
      AND (d.id IS NULL OR d.audience_fit = 'both' OR d.audience_fit = aud OR aud = 'mixed')
      AND (r.social_network_condition IS NULL OR r.social_network_condition = ANY(nets))
  ), numbered AS (SELECT e.*, (row_number() OVER (ORDER BY e.sort_order, e.rid, e.copy) - 1)::int AS i, count(*) OVER ()::int AS total FROM expanded e)
  SELECT nb.i, nb.rid, nb.did, nb.t, nb.ds, nb.snap, st + make_interval(days => CASE WHEN nb.total <= 1 THEN 0 ELSE floor(nb.i * (dur - 1)::numeric / (nb.total - 1))::int END) FROM numbered nb ORDER BY nb.i;
END $$;