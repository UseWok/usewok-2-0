CREATE OR REPLACE FUNCTION public.save_campaign_images(_order_id uuid, _key text, _url text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o public.orders;
BEGIN
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
 IF _key NOT IN ('logo_url','cover_url') THEN RAISE EXCEPTION 'Only the logo or presentation image can be changed'; END IF;
 IF _url IS NOT NULL AND (length(_url)>2000 OR _url !~ '^https://') THEN RAISE EXCEPTION 'Invalid image'; END IF;
 INSERT INTO public.brand_briefs(order_id,data,updated_at) VALUES(o.id,jsonb_build_object('campaign',jsonb_build_object(_key,_url)),now())
 ON CONFLICT(order_id) DO UPDATE SET data=jsonb_set(public.brand_briefs.data,'{campaign}',coalesce(public.brand_briefs.data->'campaign','{}'::jsonb)||jsonb_build_object(_key,_url)),updated_at=now();
 INSERT INTO public.activity_events(workspace_id,actor_type,actor_id,event_type,metadata,customer_visible) VALUES(o.id,'customer',auth.uid()::text,'brief.images_updated',jsonb_build_object('title','Campaign image updated'),true);
 RETURN 'saved';
END $$;
REVOKE ALL ON FUNCTION public.save_campaign_images(uuid,text,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.save_campaign_images(uuid,text,text) TO authenticated;