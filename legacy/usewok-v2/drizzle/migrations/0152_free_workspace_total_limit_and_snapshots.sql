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
 VALUES(uid,coalesce(snap->'answers','{}'::jsonb)||jsonb_build_object('free_site_id',_id::text),tgt.brand_url,tgt.brand_name,snap->>'objective',CASE WHEN jsonb_typeof(snap->'channels')='array' THEN ARRAY(SELECT jsonb_array_elements_text(snap->'channels')) ELSE NULL END,snap->>'audience',snap->>'target_market',coalesce((snap->>'current_step')::int,3),coalesce(snap->>'phase','recommendation'),(snap->>'completed_at')::timestamptz)
 ON CONFLICT(user_id) DO UPDATE SET answers=EXCLUDED.answers,brand_url=EXCLUDED.brand_url,brand_name=EXCLUDED.brand_name,objective=EXCLUDED.objective,channels=EXCLUDED.channels,audience=EXCLUDED.audience,target_market=EXCLUDED.target_market,current_step=EXCLUDED.current_step,phase=EXCLUDED.phase,completed_at=EXCLUDED.completed_at,updated_at=now();
 RETURN _id;
END $$;
CREATE OR REPLACE FUNCTION public.create_free_website(_name text,_url text,_objective text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $$
DECLARE uid uuid:=auth.uid(); new_id uuid; n text:=btrim(coalesce(_name,'')); u text:=btrim(coalesce(_url,'')); total integer; new_domain text;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
 IF length(n)<2 OR length(n)>80 OR length(u)>300 OR u!~*'^https?://[^[:space:]/]+\.[^[:space:]/]+' THEN RAISE EXCEPTION 'invalid_website'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('free_websites:'||uid::text));
 new_domain:=lower(regexp_replace(regexp_replace(u,'^https?://(www\.)?','','i'),'/.*$',''));
 WITH urls AS (
 SELECT coalesce(nullif(g.domain,''),g.website_url,'order:'||o.id::text) AS url FROM public.orders o LEFT JOIN public.organizations g ON g.id=o.organization_id WHERE o.customer_id=uid AND o.archived_at IS NULL AND o.status IN('paid','cancelled','refunded')
 UNION ALL SELECT coalesce(nullif(brand_url,''),'free:'||id::text) FROM public.free_websites WHERE user_id=uid
 UNION ALL SELECT coalesce(nullif(brand_url,''),answers->>'url','primary') FROM public.onboarding_sessions WHERE user_id=uid AND (coalesce(brand_url,answers->>'url','')<>'' OR coalesce(brand_name,'')<>'')
 ), domains AS (SELECT DISTINCT lower(regexp_replace(regexp_replace(url,'^https?://(www\.)?','','i'),'/.*$','')) domain FROM urls)
 SELECT count(*) INTO total FROM domains WHERE domain<>new_domain;
 IF total>=3 THEN RAISE EXCEPTION 'website_limit_reached'; END IF;
 SELECT id INTO new_id FROM public.free_websites WHERE user_id=uid AND lower(regexp_replace(regexp_replace(brand_url,'^https?://(www\.)?','','i'),'/.*$',''))=new_domain LIMIT 1;
 IF new_id IS NOT NULL THEN PERFORM public.activate_free_website(new_id); RETURN new_id; END IF;
 INSERT INTO public.free_websites(user_id,brand_name,brand_url,snapshot)
 VALUES(uid,n,u,jsonb_build_object('answers',jsonb_build_object('url',u,'brandName',n,'priority',left(coalesce(_objective,''),80)),'objective',left(coalesce(_objective,''),80),'current_step',3,'phase','recommendation')) RETURNING id INTO new_id;
 PERFORM public.activate_free_website(new_id);
 RETURN new_id;
END $$;
REVOKE ALL ON FUNCTION public.create_free_website(text,text,text) FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.activate_free_website(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_free_website(text,text,text),public.activate_free_website(uuid) TO authenticated,service_role;