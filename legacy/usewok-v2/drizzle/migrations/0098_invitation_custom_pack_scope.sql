ALTER TABLE public.workspace_invitation_codes ADD COLUMN IF NOT EXISTS custom_quantities jsonb NOT NULL DEFAULT '{}';
CREATE OR REPLACE FUNCTION public.validate_invitation_quantities() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE kv record;
BEGIN
 IF jsonb_typeof(NEW.custom_quantities)<>'object' THEN RAISE EXCEPTION 'Custom quantities must be an object'; END IF;
 FOR kv IN SELECT * FROM jsonb_each(NEW.custom_quantities) LOOP
  IF kv.key NOT IN ('editorial_article','aeo_article','seo_article','long_term_seo','social_post','linkedin_post','x_post','directory','backlink','youtube_video','youtube_short','buyer_placement','monthly_report','campaign_visual','custom') OR jsonb_typeof(kv.value)<>'number' OR kv.value::text !~ '^[0-9]+$' OR kv.value::numeric>1000 THEN RAISE EXCEPTION 'Invalid custom quantity: %',kv.key; END IF;
 END LOOP;
 RETURN NEW;
END $$;
CREATE TRIGGER invitation_quantities_validation BEFORE INSERT OR UPDATE OF custom_quantities ON public.workspace_invitation_codes FOR EACH ROW EXECUTE FUNCTION public.validate_invitation_quantities();
CREATE TABLE public.order_custom_rules (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid NOT NULL REFERENCES public.orders(id),feature_type text NOT NULL,quantity integer NOT NULL CHECK(quantity BETWEEN 0 AND 1000),sort_order integer NOT NULL DEFAULT 0,task_title_override text,task_description_override text,UNIQUE(order_id,feature_type));
GRANT ALL ON public.order_custom_rules TO service_role;
ALTER TABLE public.order_custom_rules ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.initialize_invitation_scope() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE q jsonb; kv record; n integer:=0;
BEGIN
 IF NEW.payment_source<>'complimentary' OR NEW.metadata->>'invitation_id' IS NULL THEN RETURN NEW; END IF;
 SELECT custom_quantities INTO q FROM public.workspace_invitation_codes WHERE id=(NEW.metadata->>'invitation_id')::uuid;
 IF q IS NULL OR q='{}'::jsonb THEN RETURN NEW; END IF;
 INSERT INTO public.order_custom_rules(order_id,feature_type,quantity,sort_order,task_title_override,task_description_override)
 SELECT NEW.id,r.feature_type,coalesce((q->>r.feature_type)::integer,sum(r.quantity)::integer),min(r.sort_order),min(r.task_title_override),min(r.task_description_override) FROM public.product_resource_rules r WHERE r.product_revision_id=NEW.product_revision_id AND r.active GROUP BY r.feature_type;
 FOR kv IN SELECT * FROM jsonb_each(q) LOOP
  INSERT INTO public.order_custom_rules(order_id,feature_type,quantity,sort_order,task_title_override) VALUES(NEW.id,kv.key,(kv.value::text)::integer,100+n,replace(initcap(replace(kv.key,'_',' ')),'Seo','SEO')) ON CONFLICT(order_id,feature_type) DO NOTHING; n:=n+1;
 END LOOP;
 RETURN NEW;
END $$;
CREATE TRIGGER initialize_invitation_scope AFTER INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.initialize_invitation_scope();
CREATE OR REPLACE FUNCTION public.plan_order(_order_id uuid,_revision_id uuid DEFAULT NULL) RETURNS TABLE(idx integer,rule_id uuid,delivery_resource_id uuid,title text,description text,resource_snapshot jsonb,scheduled_for timestamptz) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE tz text:='UTC'; o record; rev uuid; aud text:='unknown'; nets text[]:='{}'; dur integer; st timestamptz;
BEGIN
 IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id; IF NOT FOUND THEN RETURN; END IF;
 rev:=coalesce(_revision_id,o.product_revision_id);
 IF o.organization_id IS NOT NULL THEN SELECT audience_type,selected_social_networks,coalesce(timezone,'UTC') INTO aud,nets,tz FROM public.organizations WHERE id=o.organization_id; END IF;
 SELECT coalesce((configuration_snapshot->>'duration_days')::integer,7) INTO dur FROM public.product_revisions WHERE id=rev;
 IF o.starts_at IS NOT NULL AND o.ends_at IS NOT NULL THEN dur:=greatest(1,ceil(extract(epoch FROM(o.ends_at-o.starts_at))/86400.0)::integer); END IF;
 st:=date_trunc('day',coalesce(o.starts_at,o.purchased_at,now()) AT TIME ZONE tz) AT TIME ZONE tz;
 RETURN QUERY WITH rules AS (
 SELECT r.id rid,r.id seed,r.delivery_resource_id did,r.quantity,r.sort_order,r.feature_type,r.task_title_override,r.task_description_override,r.audience_condition,r.social_network_condition FROM public.product_resource_rules r WHERE r.product_revision_id=rev AND r.active AND NOT EXISTS(SELECT 1 FROM public.order_custom_rules c WHERE c.order_id=_order_id)
 UNION ALL SELECT NULL::uuid,c.id,NULL::uuid,c.quantity,c.sort_order,c.feature_type,c.task_title_override,c.task_description_override,'both',NULL::text FROM public.order_custom_rules c WHERE c.order_id=_order_id
 ),expanded AS (
 SELECT r.rid,r.seed,r.sort_order,g AS copy,greatest(1,r.quantity) qty,d.id did,coalesce(nullif(r.task_title_override,''),nullif(d.default_task_title,''),d.name,initcap(replace(r.feature_type,'_',' '))) t,coalesce(nullif(r.task_description_override,''),d.default_task_description) ds,
 CASE WHEN d.id IS NULL THEN jsonb_build_object('feature_type',r.feature_type) ELSE jsonb_build_object('name',d.name,'type',d.resource_type,'url',d.destination_url,'audience_fit',d.audience_fit,'network',d.supported_network,'feature_type',r.feature_type) END snap
 FROM rules r LEFT JOIN public.delivery_resources d ON d.id=r.did CROSS JOIN LATERAL generate_series(1,r.quantity) g WHERE (d.id IS NULL OR(d.active AND d.quality_status='approved')) AND(r.audience_condition='both' OR r.audience_condition=aud OR aud IN('mixed','unknown')) AND(d.id IS NULL OR d.audience_fit='both' OR d.audience_fit=aud OR aud IN('mixed','unknown')) AND(r.social_network_condition IS NULL OR r.social_network_condition=ANY(nets))
 ),ordered AS(SELECT e.*,row_number() OVER(ORDER BY(e.copy-1)::numeric/e.qty,e.sort_order,e.seed) rn FROM expanded e),numbered AS(SELECT x.*,(x.rn-1)::integer i,count(*) OVER()::integer total FROM ordered x),dayed AS(SELECT n.*,CASE WHEN n.total<=1 THEN 0 ELSE floor(n.i*dur::numeric/n.total)::integer END dn FROM numbered n),slotted AS(SELECT d.*,row_number() OVER(PARTITION BY d.dn ORDER BY d.i) k,count(*) OVER(PARTITION BY d.dn) per_day FROM dayed d)
 SELECT s.i,s.rid,s.did,s.t,s.ds,s.snap,st+make_interval(days=>s.dn,mins=>(540+floor((s.k-0.5)*540.0/s.per_day)+(abs(hashtext(s.seed::text||s.copy::text))%17)-8)::integer) FROM slotted s ORDER BY s.i;
END $$;
REVOKE ALL ON FUNCTION public.initialize_invitation_scope(),public.validate_invitation_quantities() FROM PUBLIC,anon,authenticated;