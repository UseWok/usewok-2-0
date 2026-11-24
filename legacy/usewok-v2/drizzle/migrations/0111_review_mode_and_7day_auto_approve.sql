ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS review_mode_chosen_at timestamptz;

CREATE OR REPLACE FUNCTION public.choose_review_mode(_order_id uuid, _auto boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  UPDATE public.orders SET review_mode_chosen_at = now() WHERE id=_order_id AND customer_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'not found' USING ERRCODE='42501'; END IF;
  PERFORM public.set_auto_approve_content(_order_id, _auto);
  RETURN _auto;
END $$;
REVOKE ALL ON FUNCTION public.choose_review_mode(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.choose_review_mode(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_order_auto_approve(_order_id uuid, _enabled boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE='42501'; END IF;
  UPDATE public.orders SET auto_approve_content=_enabled WHERE id=_order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  INSERT INTO public.audit_logs(actor_id, action, entity_type, entity_id, metadata)
  SELECT auth.uid(), 'order.auto_approve', 'order', _order_id::text, jsonb_build_object('enabled', _enabled)
  WHERE EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='audit_logs' AND column_name='entity_type');
  RETURN _enabled;
END $$;
REVOKE ALL ON FUNCTION public.admin_set_order_auto_approve(uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_order_auto_approve(uuid, boolean) TO authenticated;

-- 7 days in review without a client answer ⇒ approved (user rule).
CREATE OR REPLACE FUNCTION public.approve_stale_reviews()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n integer;
BEGIN
  WITH stale AS (
    SELECT d.id, d.order_id, d.customer_id FROM public.deliverables d
    WHERE d.status='needs_review' AND d.customer_visible
      AND coalesce(d.phase_changed_at, d.updated_at) < now() - interval '7 days'
  ), ins AS (
    INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name)
    SELECT id, order_id, customer_id, 'approve', 'No reply after 7 days', customer_id, 'Auto-approval (7 days)' FROM stale RETURNING 1
  )
  UPDATE public.deliverables d SET status='approved', needs_review=false, approved_version=d.version FROM stale WHERE d.id=stale.id;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.approve_stale_reviews() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.approve_stale_reviews() TO service_role;