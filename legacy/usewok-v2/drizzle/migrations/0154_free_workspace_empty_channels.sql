CREATE OR REPLACE FUNCTION public.activate_free_website(_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
DECLARE uid uuid := auth.uid(); cur public.onboarding_sessions%ROWTYPE; cur_id uuid; tgt public.free_websites%ROWTYPE; snap jsonb;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('free_websites:' || uid::text));
 SELECT * INTO tgt FROM public.free_websites WHERE id=_id AND user_id=uid;
 IF NOT FOUND THEN RAISE EXCEPTION 'website_not_found'; END IF;
 SELECT * INTO cur FROM public.onboarding_sessions WHERE user_id=uid;
 IF FOUND THEN
  cur_id := NULLIF(cur.answers->>'free_site_id','')::uuid;
  IF cur_id=_id THEN RETURN _id; END IF;
  snap := to_jsonb(cur)-'id'-'user_id';
  IF cur_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.free_websites WHERE id=cur_id AND user_id=uid) THEN
   UPDATE public.free_websites SET snapshot=snap,brand_name=cur.brand_name,brand_url=cur.brand_url,updated_at=now() WHERE id=cur_id AND user_id=uid;
  ELSIF cur.brand_url IS NOT NULL OR cur.brand_name IS NOT NULL THEN
   INSERT INTO public.free_websites(user_id,is_primary,brand_name,brand_url,snapshot) VALUES(uid,NOT EXISTS(SELECT 1 FROM public.free_websites WHERE user_id=uid AND is_primary),cur.brand_name,cur.brand_url,snap);
  END IF;
 END IF;
 snap := tgt.snapshot;
 INSERT INTO public.onboarding_sessions(user_id,answers,brand_url,brand_name,objective,channels,audience,target_market,current_step,phase,completed_at)
 VALUES(uid,coalesce(snap->'answers','{}'::jsonb)||jsonb_build_object('free_site_id',_id::text),tgt.brand_url,tgt.brand_name,snap->>'objective',CASE WHEN jsonb_typeof(snap->'channels')='array' THEN ARRAY(SELECT jsonb_array_elements_text(snap->'channels')) ELSE ARRAY[]::text[] END,snap->>'audience',snap->>'target_market',coalesce((snap->>'current_step')::int,3),coalesce(snap->>'phase','recommendation'),(snap->>'completed_at')::timestamptz)
 ON CONFLICT(user_id) DO UPDATE SET answers=EXCLUDED.answers,brand_url=EXCLUDED.brand_url,brand_name=EXCLUDED.brand_name,objective=EXCLUDED.objective,channels=EXCLUDED.channels,audience=EXCLUDED.audience,target_market=EXCLUDED.target_market,current_step=EXCLUDED.current_step,phase=EXCLUDED.phase,completed_at=EXCLUDED.completed_at,updated_at=now();
 RETURN _id;
END $$;