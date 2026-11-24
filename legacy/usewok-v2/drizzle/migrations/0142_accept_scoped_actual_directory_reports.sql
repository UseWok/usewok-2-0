CREATE OR REPLACE FUNCTION public.record_agent_directory(_agent_id uuid,_order_id uuid,_name text,_website_url text,_status text,_proof_url text DEFAULT NULL,_proof_note text DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.agent_api_keys; o public.orders; i public.order_delivery_items; site text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 SELECT * INTO a FROM public.agent_api_keys WHERE id=_agent_id AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>now());
 IF NOT FOUND OR NOT ('placements:write'=ANY(a.scopes)) OR (a.workspace_ids IS NOT NULL AND NOT (_order_id=ANY(a.workspace_ids))) THEN RAISE EXCEPTION 'Workspace access denied' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL AND brief_locked_at IS NOT NULL AND automation_prepared_at IS NOT NULL FOR UPDATE;
 IF NOT FOUND OR o.environment<>'live' OR (o.payment_source NOT IN('stripe','complimentary')) THEN RAISE EXCEPTION 'Launched workspace required' USING ERRCODE='42501'; END IF;
 IF o.automation_test AND _status IN('delivered','verified') THEN RAISE EXCEPTION 'Test campaigns cannot publish externally'; END IF;
 IF length(trim(_name)) NOT BETWEEN 1 AND 120 OR _website_url !~ '^https?://' OR _status NOT IN('submitted','delivered','verified') THEN RAISE EXCEPTION 'Actual directory identity and submission status required'; END IF;
 IF _status IN('delivered','verified') AND coalesce(_proof_url,'') !~ '^https?://' THEN RAISE EXCEPTION 'A real publication URL is required'; END IF;
 site:=lower(regexp_replace(regexp_replace(_website_url,'^https?://(www\.)?','','i'),'/.*$',''));
 SELECT * INTO i FROM public.order_delivery_items WHERE order_id=o.id AND status<>'cancelled' AND (lower(coalesce(resource_snapshot->>'name',title))=lower(trim(_name)) OR lower(resource_snapshot->>'domain')=site OR lower(regexp_replace(regexp_replace(resource_snapshot->>'website_url','^https?://(www\.)?','','i'),'/.*$',''))=site) ORDER BY CASE status WHEN 'verified' THEN 5 WHEN 'delivered' THEN 4 WHEN 'submitted' THEN 3 ELSE 1 END DESC LIMIT 1 FOR UPDATE;
 IF FOUND THEN
  IF i.status IN('delivered','verified') OR (i.status='submitted' AND _status='submitted') THEN RETURN jsonb_build_object('success',true,'placement',to_jsonb(i),'duplicate',true,'workspace_updated',false); END IF;
  UPDATE public.order_delivery_items SET status=_status,proof_url=coalesce(_proof_url,proof_url),proof_note=coalesce(_proof_note,proof_note),resource_snapshot=coalesce(resource_snapshot,'{}')||jsonb_build_object('name',trim(_name),'website_url',_website_url,'domain',site,'type','directory','feature_type','directory','identity_source','assigned_agent_report'),title=trim(_name),completed_at=coalesce(completed_at,now()),phase=CASE WHEN _status='submitted' THEN 'submitted' ELSE 'live' END WHERE id=i.id RETURNING * INTO i;
 ELSE
  INSERT INTO public.order_delivery_items(order_id,title,status,proof_url,proof_note,resource_snapshot,completed_at,customer_visible,sort_order,phase) VALUES(o.id,trim(_name),_status,_proof_url,_proof_note,jsonb_build_object('name',trim(_name),'website_url',_website_url,'domain',site,'type','directory','feature_type','directory','identity_source','assigned_agent_report'),now(),true,2000,CASE WHEN _status='submitted' THEN 'submitted' ELSE 'live' END) RETURNING * INTO i;
 END IF;
 RETURN jsonb_build_object('success',true,'placement',to_jsonb(i),'workspace_updated',true);
END $$;
REVOKE ALL ON FUNCTION public.record_agent_directory(uuid,uuid,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_agent_directory(uuid,uuid,text,text,text,text,text) TO service_role;