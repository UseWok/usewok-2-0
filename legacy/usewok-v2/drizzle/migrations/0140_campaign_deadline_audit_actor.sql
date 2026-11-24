CREATE OR REPLACE FUNCTION public.admin_postpone_campaign(_order_id uuid,_deadline timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders%ROWTYPE; previous_deadline timestamptz;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Active paid workspace not found' USING ERRCODE='22023'; END IF;
 IF o.brief_locked_at IS NOT NULL THEN RAISE EXCEPTION 'Work has already started' USING ERRCODE='22023'; END IF;
 previous_deadline:=coalesce(o.brief_deadline_at,coalesce(o.starts_at,o.purchased_at,o.created_at)+interval '48 hours');
 IF _deadline IS NULL OR NOT isfinite(_deadline) OR _deadline<=now() OR _deadline<=previous_deadline THEN RAISE EXCEPTION 'Choose a future date later than the current start' USING ERRCODE='22023'; END IF;
 UPDATE public.orders SET brief_deadline_at=_deadline WHERE id=o.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data)
 VALUES(auth.uid(),'user','campaign.start_postponed','order',o.id::text,jsonb_build_object('brief_deadline_at',previous_deadline),jsonb_build_object('brief_deadline_at',_deadline));
 RETURN jsonb_build_object('order_id',o.id,'brief_deadline_at',_deadline);
END $$;