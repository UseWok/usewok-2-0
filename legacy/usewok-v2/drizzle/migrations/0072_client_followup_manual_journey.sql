CREATE TABLE public.client_followups (
 order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
 anchor_date date NOT NULL,
 enabled boolean NOT NULL DEFAULT true,
 paused_on date,
 missing_reply boolean NOT NULL DEFAULT false,
 result_changed boolean NOT NULL DEFAULT false,
 problem boolean NOT NULL DEFAULT false,
 verified_snapshot text,
 verified_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.client_followups TO authenticated;
GRANT ALL ON public.client_followups TO service_role;
ALTER TABLE public.client_followups ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_read_followups ON public.client_followups FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE TABLE public.client_followup_steps (
 order_id uuid NOT NULL REFERENCES public.client_followups(order_id) ON DELETE CASCADE,
 day integer NOT NULL CHECK (day BETWEEN 0 AND 21),
 work_done_at timestamptz,
 email_sent_at timestamptz,
 actor_id uuid,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(order_id,day)
);
GRANT SELECT ON public.client_followup_steps TO authenticated;
GRANT ALL ON public.client_followup_steps TO service_role;
ALTER TABLE public.client_followup_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_read_followup_steps ON public.client_followup_steps FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE FUNCTION public.seed_client_followup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='paid' AND NEW.environment='live' AND NEW.archived_at IS NULL AND NEW.parent_order_id IS NULL AND NOT coalesce((NEW.metadata->>'simulation')::boolean,false) AND EXISTS(SELECT 1 FROM public.products WHERE id=NEW.product_id AND code='growth') THEN
  INSERT INTO public.client_followups(order_id,anchor_date) VALUES(NEW.id,(coalesce(NEW.purchased_at,NEW.created_at) AT TIME ZONE 'Europe/Paris')::date) ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.seed_client_followup() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER seed_paid_client_followup AFTER INSERT OR UPDATE OF status,customer_id,product_id ON public.orders FOR EACH ROW EXECUTE FUNCTION public.seed_client_followup();
CREATE FUNCTION public.client_followup_evidence(_order_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE entries jsonb; placements jsonb; expected integer; actual integer; all_live boolean; snapshot text; seo_url text;
BEGIN
 IF coalesce(auth.role(),'')<>'service_role' AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Staff only' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_array(id,status,public_url,type) ORDER BY id),'[]') INTO entries FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type<>'monthly_report';
 SELECT coalesce(jsonb_agg(jsonb_build_array(id,status,proof_url,verified_at) ORDER BY id),'[]') INTO placements FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible;
 SELECT coalesce(sum(r.quantity),0) INTO expected FROM public.orders o JOIN public.product_resource_rules r ON r.product_revision_id=o.product_revision_id AND r.active WHERE o.id=_order_id AND r.feature_type<>'monthly_report';
 SELECT (SELECT count(*) FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type<>'monthly_report')+(SELECT count(*) FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible) INTO actual;
 all_live:=actual>0 AND expected>0 AND actual>=expected AND NOT EXISTS(SELECT 1 FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type<>'monthly_report' AND (status NOT IN('published','live') OR coalesce(public_url,'')!~'^https?://')) AND NOT EXISTS(SELECT 1 FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible AND (status<>'verified' OR verified_at IS NULL OR coalesce(proof_url,'')!~'^https?://'));
 SELECT public_url INTO seo_url FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type='long_term_seo' AND status IN('published','live') AND public_url~'^https?://' ORDER BY published_at DESC NULLS LAST LIMIT 1;
 snapshot:=md5(entries::text||placements::text||expected::text);
 RETURN jsonb_build_object('all_live',all_live,'snapshot',snapshot,'seo_url',seo_url,'actual',actual,'expected',expected);
END $$;
REVOKE ALL ON FUNCTION public.client_followup_evidence(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.client_followup_evidence(uuid) TO authenticated,service_role;
CREATE FUNCTION public.admin_client_followup(_order_id uuid,_action text DEFAULT 'read',_day integer DEFAULT NULL,_value boolean DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; f public.client_followups; evidence jsonb; current_day integer; today date:=(now() AT TIME ZONE 'Europe/Paris')::date; steps jsonb; closure timestamptz; can_mail boolean;
BEGIN
 IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Staff only' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL;
 IF NOT FOUND OR o.parent_order_id IS NOT NULL OR NOT EXISTS(SELECT 1 FROM public.products WHERE id=o.product_id AND code='growth') THEN RAISE EXCEPTION 'Paid Growth workspace required'; END IF;
 INSERT INTO public.client_followups(order_id,anchor_date) VALUES(o.id,(coalesce(o.purchased_at,o.created_at) AT TIME ZONE 'Europe/Paris')::date) ON CONFLICT DO NOTHING;
 SELECT * INTO f FROM public.client_followups WHERE order_id=o.id FOR UPDATE;
 evidence:=public.client_followup_evidence(o.id);
 IF _action='set_day' THEN
  IF _day IS NULL OR _day NOT BETWEEN 0 AND 21 THEN RAISE EXCEPTION 'Day must be 0 to 21'; END IF;
  UPDATE public.client_followups SET anchor_date=coalesce(paused_on,today)-_day,updated_at=now() WHERE order_id=o.id;
 ELSIF _action='enabled' THEN
  IF _value IS NULL THEN RAISE EXCEPTION 'Enabled value required'; END IF;
  UPDATE public.client_followups SET anchor_date=CASE WHEN _value AND NOT enabled THEN anchor_date+(today-coalesce(paused_on,today)) ELSE anchor_date END,enabled=_value,paused_on=CASE WHEN _value THEN NULL ELSE coalesce(paused_on,today) END,updated_at=now() WHERE order_id=o.id;
 ELSIF _action IN('missing_reply','result_changed','problem') THEN
  IF _value IS NULL THEN RAISE EXCEPTION 'Condition required'; END IF;
  UPDATE public.client_followups SET missing_reply=CASE WHEN _action='missing_reply' THEN _value ELSE missing_reply END,result_changed=CASE WHEN _action='result_changed' THEN _value ELSE result_changed END,problem=CASE WHEN _action='problem' THEN _value ELSE problem END,updated_at=now() WHERE order_id=o.id;
 ELSIF _action='verify_all' THEN
  IF NOT (evidence->>'all_live')::boolean THEN RAISE EXCEPTION 'All promised publications must be live with links; placements must be verified'; END IF;
  UPDATE public.client_followups SET verified_snapshot=evidence->>'snapshot',verified_at=now(),updated_at=now() WHERE order_id=o.id;
 ELSIF _action IN('work_done','email_sent') THEN
  current_day:=greatest(0,coalesce(f.paused_on,today)-f.anchor_date);
  IF _day IS NULL OR _day NOT IN(0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,21) OR _day>current_day OR NOT f.enabled THEN RAISE EXCEPTION 'Step not due or follow-up paused'; END IF;
  IF _action='email_sent' THEN
   SELECT email_sent_at INTO closure FROM public.client_followup_steps WHERE order_id=o.id AND day=17;
   can_mail:=_day IN(0,1,3,7) OR (_day=2 AND f.missing_reply) OR (_day=5 AND evidence->>'seo_url' IS NOT NULL) OR (_day=10 AND f.result_changed) OR (_day=12 AND f.problem) OR (_day=17 AND (evidence->>'all_live')::boolean AND f.verified_snapshot=evidence->>'snapshot') OR (_day=21 AND closure IS NOT NULL);
   IF NOT coalesce(can_mail,false) THEN RAISE EXCEPTION 'Email prerequisites not met'; END IF;
  END IF;
  INSERT INTO public.client_followup_steps(order_id,day,work_done_at,email_sent_at,actor_id) VALUES(o.id,_day,CASE WHEN _action='work_done' THEN now() END,CASE WHEN _action='email_sent' THEN now() END,auth.uid()) ON CONFLICT(order_id,day) DO UPDATE SET work_done_at=coalesce(client_followup_steps.work_done_at,excluded.work_done_at),email_sent_at=coalesce(client_followup_steps.email_sent_at,excluded.email_sent_at),actor_id=auth.uid(),updated_at=now();
 ELSIF _action<>'read' THEN RAISE EXCEPTION 'Invalid action';
 END IF;
 IF _action<>'read' THEN INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(auth.uid(),'admin','client_followup_'||_action,'orders',o.id::text,jsonb_build_object('day',_day,'value',_value)); END IF;
 SELECT * INTO f FROM public.client_followups WHERE order_id=o.id;
 SELECT coalesce(jsonb_agg(to_jsonb(s) ORDER BY day),'[]') INTO steps FROM public.client_followup_steps s WHERE order_id=o.id;
 RETURN to_jsonb(f)||jsonb_build_object('current_day',greatest(0,coalesce(f.paused_on,today)-f.anchor_date),'steps',steps,'evidence',evidence,'all_verified',coalesce(f.verified_snapshot=evidence->>'snapshot' AND (evidence->>'all_live')::boolean,false));
END $$;
REVOKE ALL ON FUNCTION public.admin_client_followup(uuid,text,integer,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_client_followup(uuid,text,integer,boolean) TO authenticated;
CREATE FUNCTION public.admin_client_followup_board() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE rows jsonb;
BEGIN
 IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Staff only' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('order_id',o.id,'company',coalesce(g.name,o.metadata->>'brand',o.customer_email),'email',o.customer_email,'followup',public.admin_client_followup(o.id))),'[]') INTO rows FROM (SELECT * FROM public.orders WHERE status='paid' AND environment='live' AND archived_at IS NULL AND parent_order_id IS NULL AND NOT coalesce((metadata->>'simulation')::boolean,false) ORDER BY purchased_at DESC LIMIT 200) o JOIN public.products p ON p.id=o.product_id AND p.code='growth' LEFT JOIN public.organizations g ON g.id=o.organization_id;
 RETURN rows;
END $$;
REVOKE ALL ON FUNCTION public.admin_client_followup_board() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_client_followup_board() TO authenticated;