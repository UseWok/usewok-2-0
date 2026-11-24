-- Custom plan packs: the admin grants a workspace (invitation or direct activation) with its own article, post and
-- prompt-session counts and an optional one-time scan at activation. Studio-only: never operator or directory work.
CREATE OR REPLACE FUNCTION public.is_studio_plan_order(_order uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.orders o JOIN public.products p ON p.id = o.product_id
                  WHERE o.id = _order AND p.code IN ('plan_starter','plan_growth','plan_scale','plan_custom'));
$$;

DO $$
DECLARE pid uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.products WHERE code = 'plan_custom') THEN
    INSERT INTO public.products(code, name, type, active, default_duration_days, stripe_price_id, description)
      VALUES ('plan_custom', 'Custom', 'subscription', true, 30, NULL, 'Custom plan granted by an administrator')
      RETURNING id INTO pid;
    INSERT INTO public.product_revisions(product_id, revision_number, configuration_snapshot, active)
      VALUES (pid, 1, jsonb_build_object('code','plan_custom','name','Custom','type','subscription','duration_days',30,'rules','[]'::jsonb), true);
  END IF;
END $$;

-- Quantities an admin may set: legacy operator features plus the studio plan features.
CREATE OR REPLACE FUNCTION public.validate_invitation_quantities() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE kv record;
BEGIN
 IF jsonb_typeof(NEW.custom_quantities)<>'object' THEN RAISE EXCEPTION 'Custom quantities must be an object'; END IF;
 FOR kv IN SELECT * FROM jsonb_each(NEW.custom_quantities) LOOP
  IF kv.key NOT IN ('editorial_article','aeo_article','seo_article','long_term_seo','social_post','linkedin_post','x_post','directory','backlink','youtube_video','youtube_short','buyer_placement','monthly_report','campaign_visual','custom','studio_article','studio_post','prompt_session','one_time_scan') OR jsonb_typeof(kv.value)<>'number' OR kv.value::text !~ '^[0-9]+$' OR kv.value::numeric>1000 THEN RAISE EXCEPTION 'Invalid custom quantity: %',kv.key; END IF;
 END LOOP;
 RETURN NEW;
END $$;

-- Order-scoped rule snapshot from a pack plus admin overrides (shared by direct activations).
CREATE OR REPLACE FUNCTION public.apply_order_custom_quantities(_order uuid, _q jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE kv record; n integer := 0; rev uuid;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _q IS NULL OR jsonb_typeof(_q)<>'object' OR _q='{}'::jsonb THEN RETURN; END IF;
 FOR kv IN SELECT * FROM jsonb_each(_q) LOOP
  IF kv.key NOT IN ('studio_article','studio_post','prompt_session','one_time_scan') OR jsonb_typeof(kv.value)<>'number' OR kv.value::text !~ '^[0-9]+$' OR kv.value::numeric>1000 THEN RAISE EXCEPTION 'Invalid custom quantity: %',kv.key; END IF;
 END LOOP;
 IF EXISTS (SELECT 1 FROM public.order_custom_rules WHERE order_id=_order) THEN RETURN; END IF;
 SELECT product_revision_id INTO rev FROM public.orders WHERE id=_order;
 INSERT INTO public.order_custom_rules(order_id,feature_type,quantity,sort_order,task_title_override,task_description_override)
 SELECT _order,r.feature_type,coalesce((_q->>r.feature_type)::integer,sum(r.quantity)::integer),min(r.sort_order),min(r.task_title_override),min(r.task_description_override) FROM public.product_resource_rules r WHERE r.product_revision_id=rev AND r.active GROUP BY r.feature_type;
 FOR kv IN SELECT * FROM jsonb_each(_q) LOOP
  INSERT INTO public.order_custom_rules(order_id,feature_type,quantity,sort_order,task_title_override) VALUES(_order,kv.key,(kv.value::text)::integer,100+n,initcap(replace(kv.key,'_',' '))) ON CONFLICT(order_id,feature_type) DO NOTHING; n:=n+1;
 END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.apply_order_custom_quantities(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_order_custom_quantities(uuid,jsonb) TO service_role;

-- Plan codes become valid invitation / activation packs; direct activations accept the same custom quantities.
DO $$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.activate_complimentary_workspace'::regproc);
  d := replace(d, $q$_pack_code not in ('growth','allin','bundle')$q$, $q$_pack_code not in ('growth','allin','bundle','plan_starter','plan_growth','plan_scale','plan_custom')$q$);
  EXECUTE d;
  d := pg_get_functiondef('public.workspace_admin_service'::regproc);
  d := replace(d, $q$_input->>'pack_code' NOT IN ('growth','allin','bundle')$q$, $q$_input->>'pack_code' NOT IN ('growth','allin','bundle','plan_starter','plan_growth','plan_scale','plan_custom')$q$);
  d := replace(d, $q$  UPDATE public.workspace_admin_requests SET order_id=$q$, $q$  PERFORM public.apply_order_custom_quantities((result->>'workspace_id')::uuid, coalesce(_input->'custom_quantities','{}'::jsonb));
  UPDATE public.workspace_admin_requests SET order_id=$q$);
  EXECUTE d;
END $$;