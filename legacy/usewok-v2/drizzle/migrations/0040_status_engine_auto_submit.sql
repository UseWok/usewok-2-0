ALTER TABLE public.order_delivery_items ADD COLUMN IF NOT EXISTS processing_started_at timestamptz;
UPDATE public.order_delivery_items SET processing_started_at = coalesce(processing_started_at, updated_at) WHERE status = 'in_progress';
CREATE OR REPLACE FUNCTION public.promote_ready_items()
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE c int; c2 int; c3 int; c4 int;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  -- Scheduled -> In progress when its time arrives
  UPDATE public.order_delivery_items SET status = 'in_progress', processing_started_at = now()
  WHERE status IN ('scheduled','ready') AND scheduled_for <= now();
  GET DIAGNOSTICS c = ROW_COUNT;
  -- In progress -> Submitted after the processing duration (never Live without proof)
  UPDATE public.order_delivery_items SET status = 'submitted'
  WHERE status = 'in_progress' AND coalesce(processing_started_at, updated_at) <= now() - interval '15 minutes';
  GET DIAGNOSTICS c2 = ROW_COUNT;
  UPDATE public.deliverables SET status = 'preparing', processing_started_at = coalesce(processing_started_at, now())
  WHERE status = 'planned' AND planned_at IS NOT NULL AND planned_at <= now();
  GET DIAGNOSTICS c3 = ROW_COUNT;
  UPDATE public.deliverables SET status = 'submitted'
  WHERE status = 'preparing' AND category IN ('authority') AND processing_started_at <= now() - interval '15 minutes';
  GET DIAGNOSTICS c4 = ROW_COUNT;
  WITH done AS (
    UPDATE public.orders o SET fulfillment_status = 'completed' WHERE fulfillment_status = 'active'
      AND NOT EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id AND i.status NOT IN ('delivered','verified','cancelled'))
      AND EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id)
    RETURNING o.id, o.customer_id
  )
  INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
  SELECT customer_id, id, 'plan_completed', 'Plan completed', 'All deliveries in your plan are complete.', '/app/impact'
  FROM done WHERE customer_id IS NOT NULL;
  RETURN c + c2 + c3 + c4;
END $function$;