CREATE OR REPLACE FUNCTION public.can_edit_brief_assets(_order text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text=_order AND o.customer_id=auth.uid() AND o.status='paid' AND o.archived_at IS NULL AND o.brief_locked_at IS NULL AND coalesce(o.brief_deadline_at,coalesce(o.purchased_at,o.created_at)+interval '48 hours')>now() AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=o.customer_id AND p.deletion_scheduled_for IS NOT NULL)) $$;
CREATE OR REPLACE FUNCTION public.save_brand_brief(_order_id uuid,_data jsonb) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; clean jsonb; files jsonb;
BEGIN
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
 IF NOT public.can_edit_brief_assets(o.id::text) THEN RAISE EXCEPTION 'The brand brief is locked'; END IF;
 IF jsonb_typeof(_data) IS DISTINCT FROM 'object' OR length(_data::text)>20000 THEN RAISE EXCEPTION 'Invalid brief'; END IF;
 IF _data ? 'campaign' AND jsonb_typeof(_data->'campaign')<>'object' THEN RAISE EXCEPTION 'Invalid campaign'; END IF;
 IF _data ? 'campaign_title' AND jsonb_typeof(_data->'campaign_title') NOT IN('string','null') THEN RAISE EXCEPTION 'Invalid title'; END IF;
 SELECT coalesce(jsonb_object_agg(key,CASE WHEN key='campaign_title' AND jsonb_typeof(value)='string' THEN to_jsonb(left(value #>> '{}',60)) ELSE value END),'{}'::jsonb) INTO clean FROM jsonb_each(_data) WHERE key IN('product','product_tags','audience','audience_tags','positioning','facts','messaging','avoid','competitors','competitor_notes','links','campaign','company_name','website','campaign_title','verified_claims');
 IF _data ? 'assets' THEN
   SELECT coalesce(jsonb_agg(jsonb_build_object('path',s.name,'name',regexp_replace(split_part(s.name,'/',2),'^([a-f0-9-]{36}|[0-9]+)-',''),'type',s.metadata->>'mimetype','size',s.metadata->'size') ORDER BY s.created_at),'[]'::jsonb) INTO files FROM storage.objects s WHERE s.bucket_id='brand-assets' AND split_part(s.name,'/',1)=o.id::text;
   clean:=clean||jsonb_build_object('assets',files);
 END IF;
 INSERT INTO public.brand_briefs(order_id,data,updated_at) VALUES(o.id,clean,now()) ON CONFLICT(order_id) DO UPDATE SET data=public.brand_briefs.data||EXCLUDED.data,updated_at=now();
 INSERT INTO public.activity_events(workspace_id,actor_type,actor_id,event_type,metadata,customer_visible) VALUES(o.id,'customer',auth.uid()::text,'brief.updated',jsonb_build_object('title','Brand brief updated'),true);
 RETURN 'saved';
END $$;
REVOKE ALL ON FUNCTION public.save_brand_brief(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_brand_brief(uuid,jsonb) TO authenticated;