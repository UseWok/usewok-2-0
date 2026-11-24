CREATE OR REPLACE FUNCTION public.admin_set_order_auto_approve(_order_id uuid, _enabled boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE='42501'; END IF;
  UPDATE public.orders SET auto_approve_content=_enabled WHERE id=_order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, after_data)
  VALUES (auth.uid(), 'admin', 'order.auto_approve', 'order', _order_id::text, jsonb_build_object('enabled', _enabled));
  RETURN _enabled;
END $$;