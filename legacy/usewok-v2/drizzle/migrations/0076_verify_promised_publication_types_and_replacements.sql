CREATE OR REPLACE FUNCTION public.client_followup_evidence(_order_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE entries jsonb; placements jsonb; expected integer; actual integer; all_live boolean; snapshot text; seo_url text; missing_types boolean;
BEGIN
 IF coalesce(auth.role(),'')<>'service_role' AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Staff only' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_array(id,status,public_url,type,title,updated_at) ORDER BY id),'[]') INTO entries FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type<>'monthly_report';
 SELECT coalesce(jsonb_agg(jsonb_build_array(id,status,proof_url,verified_at,title,updated_at) ORDER BY id),'[]') INTO placements FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible;
 SELECT coalesce(sum(r.quantity),0) INTO expected FROM public.orders o JOIN public.product_resource_rules r ON r.product_revision_id=o.product_revision_id AND r.active WHERE o.id=_order_id AND r.feature_type<>'monthly_report';
 SELECT (SELECT count(*) FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type<>'monthly_report' AND status<>'cancelled')+(SELECT count(*) FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible AND status<>'cancelled') INTO actual;
 WITH promised AS (
  SELECT r.feature_type,sum(r.quantity) quantity FROM public.orders o JOIN public.product_resource_rules r ON r.product_revision_id=o.product_revision_id AND r.active WHERE o.id=_order_id AND r.feature_type<>'monthly_report' GROUP BY r.feature_type
 ), fulfilled AS (
  SELECT type feature_type FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND status IN('published','live') AND public_url~'^https?://'
  UNION ALL
  SELECT coalesce(resource_snapshot->>'feature_type','directory') FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible AND status='verified' AND verified_at IS NOT NULL AND proof_url~'^https?://'
 ) SELECT EXISTS(SELECT 1 FROM promised p WHERE (SELECT count(*) FROM fulfilled f WHERE f.feature_type=p.feature_type OR (p.feature_type='social_post' AND f.feature_type IN('linkedin_post','x_post')))<p.quantity) INTO missing_types;
 all_live:=actual>0 AND expected>0 AND NOT missing_types AND NOT EXISTS(SELECT 1 FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type<>'monthly_report' AND status<>'cancelled' AND (status NOT IN('published','live') OR coalesce(public_url,'')!~'^https?://')) AND NOT EXISTS(SELECT 1 FROM public.order_delivery_items WHERE order_id=_order_id AND customer_visible AND status<>'cancelled' AND (status<>'verified' OR verified_at IS NULL OR coalesce(proof_url,'')!~'^https?://'));
 SELECT public_url INTO seo_url FROM public.deliverables WHERE workspace_id=_order_id AND customer_visible AND type='long_term_seo' AND status IN('published','live') AND public_url~'^https?://' ORDER BY published_at DESC NULLS LAST LIMIT 1;
 snapshot:=md5(entries::text||placements::text||expected::text);
 RETURN jsonb_build_object('all_live',all_live,'snapshot',snapshot,'seo_url',seo_url,'actual',actual,'expected',expected);
END $$;