CREATE OR REPLACE FUNCTION public.promote_ready_items()
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE c int;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  UPDATE public.order_delivery_items SET status = 'ready' WHERE status = 'scheduled' AND scheduled_for <= now();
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
END $function$;