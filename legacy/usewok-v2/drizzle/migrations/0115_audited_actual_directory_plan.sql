CREATE OR REPLACE FUNCTION public.apply_actual_directory_plan(_order_id uuid,_resource_ids uuid[]) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; r public.delivery_resources; slot uuid; reused integer:=0; added integer:=0; n integer:=0; total integer; anchor timestamptz; prior jsonb;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Staff only' USING ERRCODE='42501'; END IF;
 IF coalesce(cardinality(_resource_ids),0) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'A bounded actual directory list is required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('actual-directory-plan:'||_order_id::text,0));
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Paid workspace required'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(_resource_ids) id WHERE NOT EXISTS(SELECT 1 FROM public.delivery_resources d WHERE d.id=id AND d.resource_type='directory' AND d.active)) THEN RAISE EXCEPTION 'Unknown directory'; END IF;
 prior:=o.metadata; total:=cardinality(_resource_ids); anchor:=coalesce(o.brief_locked_at,o.starts_at,o.purchased_at);
 FOR r IN SELECT * FROM public.delivery_resources WHERE id=ANY(_resource_ids) ORDER BY array_position(_resource_ids,id) LOOP
 n:=n+1;
 IF EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status<>'cancelled' AND (i.delivery_resource_id=r.id OR lower(i.resource_snapshot->>'name')=lower(r.name))) THEN CONTINUE; END IF;
 slot:=NULL;
 SELECT i.id INTO slot FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.delivery_resource_id IS NULL AND i.status<>'cancelled' AND r.domain IS NOT NULL AND regexp_replace(regexp_replace(i.proof_url,'^https?://(www\.)?','','i'),'/.*$','')=r.domain ORDER BY i.sort_order,i.id LIMIT 1 FOR UPDATE;
 IF slot IS NULL THEN SELECT i.id INTO slot FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.delivery_resource_id IS NULL AND i.status IN('scheduled','ready') AND i.proof_url IS NULL AND coalesce(i.resource_snapshot->>'name','')='' AND coalesce(i.resource_snapshot->>'feature_type','directory')='directory' ORDER BY i.sort_order,i.id LIMIT 1 FOR UPDATE; END IF;
 IF slot IS NOT NULL THEN
 UPDATE public.order_delivery_items SET delivery_resource_id=r.id,title=r.name,resource_snapshot=coalesce(resource_snapshot,'{}')||jsonb_build_object('name',r.name,'type','directory','website_url',r.website_url,'domain',r.domain,'feature_type','directory','identity_source','user_actual_list_2026_10_27') WHERE id=slot; reused:=reused+1;
 ELSE
 INSERT INTO public.order_delivery_items(order_id,delivery_resource_id,title,description,resource_snapshot,scheduled_for,sort_order,status,customer_visible) VALUES(o.id,r.id,r.name,'Submit the company to the selected directory. Report genuine submission evidence.',jsonb_build_object('name',r.name,'type','directory','website_url',r.website_url,'domain',r.domain,'feature_type','directory','identity_source','user_actual_list_2026_10_27'),anchor+make_interval(days=>least(9,floor((n-1)*10.0/total)::integer)),1000+n,'scheduled',true); added:=added+1;
 END IF;
 END LOOP;
 UPDATE public.orders SET metadata=coalesce(metadata,'{}')||jsonb_build_object('actual_directory_resource_ids',to_jsonb(_resource_ids),'directory_identity_reconciliation_required',EXISTS(SELECT 1 FROM public.order_delivery_items WHERE order_id=o.id AND status IN('submitted','delivered','verified') AND delivery_resource_id IS NULL)) WHERE id=o.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END,'directory.actual_plan','order',o.id::text,prior,jsonb_build_object('resource_ids',to_jsonb(_resource_ids),'reused',reused,'added',added,'existing_submissions_unchanged',true));
 RETURN jsonb_build_object('reused',reused,'added',added,'selected',total,'existing_submissions_unchanged',true);
END $$;
REVOKE ALL ON FUNCTION public.apply_actual_directory_plan(uuid,uuid[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.apply_actual_directory_plan(uuid,uuid[]) TO authenticated,service_role;
COMMENT ON FUNCTION public.apply_actual_directory_plan(uuid,uuid[]) IS 'Audited idempotent actual client list; match only known identity/proof host or unsubmitted placeholders. Never assign anonymous historic submissions to guessed directories.';