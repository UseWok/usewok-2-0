CREATE OR REPLACE FUNCTION public.record_agent_directory(_agent_id uuid,_order_id uuid,_name text,_website_url text,_status text,_proof_url text DEFAULT NULL,_proof_note text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.agent_api_keys; o public.orders; i public.order_delivery_items; site text; next_status text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 SELECT * INTO a FROM public.agent_api_keys WHERE id=_agent_id AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>now());
 IF NOT FOUND OR NOT ('placements:write'=ANY(a.scopes)) OR (a.workspace_ids IS NOT NULL AND NOT (_order_id=ANY(a.workspace_ids))) THEN RAISE EXCEPTION 'Workspace access denied' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL AND brief_locked_at IS NOT NULL AND automation_prepared_at IS NOT NULL FOR UPDATE;
 IF NOT FOUND OR o.environment<>'live' OR NOT ((o.payment_source='stripe' AND o.amount_paid_cents>0 AND (o.stripe_checkout_session_id IS NOT NULL OR o.stripe_invoice_id IS NOT NULL)) OR (o.payment_source='complimentary' AND (o.automation_test OR (o.metadata->>'activation_source'='authorized_complimentary' AND EXISTS(SELECT 1 FROM public.audit_logs x WHERE x.entity_id=o.id::text AND x.action='workspace.complimentary_activated' AND x.actor_id::text=o.metadata->>'activated_by'))))) OR EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=o.customer_id AND p.deletion_scheduled_for IS NOT NULL) THEN RAISE EXCEPTION 'Launched workspace required' USING ERRCODE='42501'; END IF;
 IF o.automation_test AND _status IN('delivered','verified') THEN RAISE EXCEPTION 'Test campaigns cannot publish externally'; END IF;
 IF _name IS NULL OR _website_url IS NULL OR _status IS NULL OR length(trim(_name)) NOT BETWEEN 1 AND 120 OR _website_url !~ '^https?://' OR _status NOT IN('submitted','delivered','verified') THEN RAISE EXCEPTION 'Actual directory identity and submission status required'; END IF;
 IF _status IN('delivered','verified') AND coalesce(_proof_url,'') !~ '^https?://' THEN RAISE EXCEPTION 'A real publication URL is required'; END IF;
 site:=lower(regexp_replace(regexp_replace(_website_url,'^https?://(www\.)?','','i'),'/.*$',''));
 SELECT * INTO i FROM public.order_delivery_items WHERE order_id=o.id AND status<>'cancelled' AND (lower(coalesce(resource_snapshot->>'name',title))=lower(trim(_name)) OR lower(resource_snapshot->>'domain')=site OR lower(regexp_replace(regexp_replace(resource_snapshot->>'website_url','^https?://(www\.)?','','i'),'/.*$',''))=site OR lower(regexp_replace(regexp_replace(proof_url,'^https?://(www\.)?','','i'),'/.*$',''))=site) ORDER BY CASE status WHEN 'verified' THEN 5 WHEN 'delivered' THEN 4 WHEN 'submitted' THEN 3 ELSE 1 END DESC, (proof_url IS NOT NULL) DESC LIMIT 1 FOR UPDATE;
 IF FOUND THEN
  next_status:=CASE WHEN i.status='verified' THEN 'verified' WHEN i.status='delivered' AND _status='submitted' THEN 'delivered' ELSE _status END;
  UPDATE public.order_delivery_items SET status=next_status,proof_url=coalesce(proof_url,_proof_url),proof_note=coalesce(_proof_note,proof_note),resource_snapshot=coalesce(resource_snapshot,'{}')||jsonb_build_object('name',trim(_name),'website_url',_website_url,'domain',site,'type','directory','feature_type','directory','identity_source','assigned_agent_report'),title=trim(_name),completed_at=coalesce(completed_at,now()),phase=CASE WHEN next_status='submitted' THEN 'submitted' ELSE 'live' END WHERE id=i.id RETURNING * INTO i;
 ELSE
  INSERT INTO public.order_delivery_items(order_id,title,status,proof_url,proof_note,resource_snapshot,completed_at,customer_visible,sort_order,phase) VALUES(o.id,trim(_name),_status,_proof_url,_proof_note,jsonb_build_object('name',trim(_name),'website_url',_website_url,'domain',site,'type','directory','feature_type','directory','identity_source','assigned_agent_report'),now(),true,2000,CASE WHEN _status='submitted' THEN 'submitted' ELSE 'live' END) RETURNING * INTO i;
 END IF;
 RETURN jsonb_build_object('success',true,'placement',to_jsonb(i),'workspace_updated',true);
END $$;
REVOKE ALL ON FUNCTION public.record_agent_directory(uuid,uuid,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_agent_directory(uuid,uuid,text,text,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.guard_campaign_production() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE changed boolean:=false;
BEGIN
 IF TG_TABLE_NAME='deliverables' THEN
  IF TG_OP='INSERT' THEN changed:=coalesce(trim(NEW.content),'')<>'' OR NEW.status NOT IN('planned','scheduled','cancelled');
  ELSE changed:=(NEW.content IS DISTINCT FROM OLD.content AND coalesce(trim(NEW.content),'')<>'') OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN('planned','scheduled','cancelled','failed','rejected')); END IF;
 ELSE
  IF NEW.status IN('submitted','delivered','verified') AND (TG_OP='INSERT' OR NEW.status IS DISTINCT FROM OLD.status) AND NOT EXISTS(SELECT 1 FROM public.orders o WHERE o.id=NEW.order_id AND o.status='paid' AND o.archived_at IS NULL AND o.brief_locked_at IS NOT NULL AND o.automation_prepared_at IS NOT NULL) THEN RAISE EXCEPTION 'Submission requires launched work' USING ERRCODE='42501'; END IF;
  IF TG_OP='INSERT' THEN changed:=NEW.status='in_progress'; ELSE changed:=NEW.status='in_progress' AND NEW.status IS DISTINCT FROM OLD.status; END IF;
 END IF;
 IF changed AND NOT public.campaign_production_open(NEW.order_id) THEN RAISE EXCEPTION 'Production requires launched work and no active pause' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $$;