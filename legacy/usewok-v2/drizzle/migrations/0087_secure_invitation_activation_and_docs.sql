CREATE TABLE public.workspace_invitation_codes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, code_hash text NOT NULL UNIQUE,
 startup_name text NOT NULL, website_url text, pack_code text NOT NULL, environment text NOT NULL DEFAULT 'live',
 status text NOT NULL DEFAULT 'active', created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 redeemed_by uuid, redeemed_at timestamptz, order_id uuid REFERENCES public.orders(id),
 CONSTRAINT invitation_pack_valid CHECK(pack_code IN ('growth','allin','bundle')),
 CONSTRAINT invitation_status_valid CHECK(status IN ('active','redeemed','revoked')),
 CONSTRAINT invitation_env_valid CHECK(environment IN ('sandbox','live'))
);
GRANT SELECT ON public.workspace_invitation_codes TO authenticated;
GRANT ALL ON public.workspace_invitation_codes TO service_role;
ALTER TABLE public.workspace_invitation_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators read invitation codes" ON public.workspace_invitation_codes FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.workspace_invitation_contexts (
 token_hash text PRIMARY KEY, invitation_id uuid NOT NULL REFERENCES public.workspace_invitation_codes(id), expires_at timestamptz NOT NULL DEFAULT (now()+interval '24 hours'), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.workspace_invitation_contexts TO service_role;
ALTER TABLE public.workspace_invitation_contexts ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.invitation_rate_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 1);
GRANT ALL ON public.invitation_rate_limits TO service_role;
ALTER TABLE public.invitation_rate_limits ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.documentation_pages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text NOT NULL UNIQUE, title text NOT NULL, content text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'draft', revision integer NOT NULL DEFAULT 1,
 created_by uuid NOT NULL, updated_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz,
 CONSTRAINT documentation_status_valid CHECK(status IN ('draft','published'))
);
GRANT SELECT ON public.documentation_pages TO anon, authenticated;
GRANT ALL ON public.documentation_pages TO service_role;
ALTER TABLE public.documentation_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read approved documentation" ON public.documentation_pages FOR SELECT TO anon,authenticated USING(status='published');
CREATE POLICY "Admins read documentation drafts" ON public.documentation_pages FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.workspace_admin_requests (request_key text PRIMARY KEY, actor_id uuid NOT NULL, request_hash text NOT NULL, order_id uuid REFERENCES public.orders(id), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.workspace_admin_requests TO service_role;
ALTER TABLE public.workspace_admin_requests ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.invitation_check(_code_hash text, _token_hash text, _rate_key text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.workspace_invitation_codes%ROWTYPE; attempts_count integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 INSERT INTO public.invitation_rate_limits(key) VALUES(_rate_key) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN invitation_rate_limits.window_start < now()-interval '10 minutes' THEN 1 ELSE invitation_rate_limits.attempts+1 END, window_start=CASE WHEN invitation_rate_limits.window_start < now()-interval '10 minutes' THEN now() ELSE invitation_rate_limits.window_start END RETURNING attempts INTO attempts_count;
 IF attempts_count>15 THEN RETURN jsonb_build_object('error','Too many attempts. Try again in ten minutes.','status',429); END IF;
 SELECT * INTO r FROM public.workspace_invitation_codes WHERE code_hash=_code_hash AND status='active';
 IF NOT FOUND THEN RETURN jsonb_build_object('error','This code is invalid, already redeemed or revoked.','status',404); END IF;
 INSERT INTO public.workspace_invitation_contexts(token_hash,invitation_id) VALUES(_token_hash,r.id);
 RETURN jsonb_build_object('startup_name',r.startup_name,'pack_code',r.pack_code);
END $$;
REVOKE ALL ON FUNCTION public.invitation_check(text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.invitation_check(text,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.activate_complimentary_workspace(_user_id uuid,_startup_name text,_website_url text,_pack_code text,_environment text,_actor_id uuid,_invitation_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.products%ROWTYPE; v public.product_revisions%ROWTYPE; org_id uuid; ws_id uuid; email_address text; days integer; answers jsonb:='{}'; brief jsonb:='{}'; stamp timestamptz:=now();
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _pack_code NOT IN ('growth','allin','bundle') OR _environment NOT IN ('sandbox','live') OR length(trim(_startup_name)) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'Invalid activation'; END IF;
 SELECT email INTO email_address FROM auth.users WHERE id=_user_id AND deleted_at IS NULL AND (email_confirmed_at IS NOT NULL OR phone_confirmed_at IS NOT NULL);
 IF NOT FOUND THEN RAISE EXCEPTION 'A confirmed account is required'; END IF;
 SELECT * INTO p FROM public.products WHERE code=_pack_code AND active AND archived_at IS NULL;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pack is unavailable'; END IF;
 SELECT * INTO v FROM public.product_revisions WHERE product_id=p.id AND active ORDER BY revision_number DESC LIMIT 1;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pack configuration is unavailable'; END IF;
 days:=coalesce((v.configuration_snapshot->>'duration_days')::integer,p.default_duration_days,10);
 SELECT coalesce(s.answers,'{}') INTO answers FROM public.onboarding_sessions s WHERE user_id=_user_id;
 answers:=coalesce(answers,'{}'); brief:=coalesce(answers->'campaign_brief','{}');
 INSERT INTO public.organizations(customer_owner_id,name,website_url,domain,questionnaire_answers,selected_social_networks)
 VALUES(_user_id,trim(_startup_name),_website_url,CASE WHEN _website_url IS NULL THEN NULL ELSE regexp_replace(regexp_replace(_website_url,'^https?://(www\.)?','','i'),'/.*$','') END,answers||jsonb_build_object('brandName',trim(_startup_name),'url',_website_url),ARRAY['linkedin','x']) RETURNING id INTO org_id;
 INSERT INTO public.orders(organization_id,customer_id,customer_email,product_id,product_revision_id,status,fulfillment_status,environment,amount_paid_cents,currency,purchased_at,starts_at,ends_at,payment_source,metadata)
 VALUES(org_id,_user_id,email_address,p.id,v.id,'paid','pending',_environment,0,'usd',stamp,stamp,stamp+make_interval(days=>days),'complimentary',jsonb_build_object('activation_source','authorized_complimentary','invitation_id',_invitation_id,'activated_by',_actor_id)) RETURNING id INTO ws_id;
 INSERT INTO public.brand_briefs(order_id,data) VALUES(ws_id,brief||jsonb_build_object('company_name',trim(_startup_name),'website',coalesce(_website_url,'')));
 INSERT INTO public.client_instructions(order_id,data,revision) VALUES(ws_id,jsonb_build_object('company_name',trim(_startup_name),'website_url',coalesce(_website_url,''),'audience',coalesce(answers->>'audience','')),0);
 PERFORM public.generate_order_items(ws_id); PERFORM public.schedule_items(ws_id);
 INSERT INTO public.notifications(user_id,workspace_id,type,title,body,target_url) VALUES(_user_id,ws_id,'pack.activated',p.name||' activated','Your complimentary campaign is ready to personalize.','/app?workspace='||ws_id);
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(_actor_id,'user','workspace.complimentary_activated','order',ws_id::text,jsonb_build_object('pack_code',_pack_code,'customer_id',_user_id,'payment_source','complimentary','invitation_id',_invitation_id));
 RETURN jsonb_build_object('workspace_id',ws_id,'organization_id',org_id,'pack_code',_pack_code,'startup_name',trim(_startup_name),'payment_source','complimentary');
END $$;
REVOKE ALL ON FUNCTION public.activate_complimentary_workspace(uuid,text,text,text,text,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.activate_complimentary_workspace(uuid,text,text,text,text,uuid,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.redeem_workspace_invitation(_token_hash text,_user_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.workspace_invitation_codes%ROWTYPE; result jsonb;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 SELECT i.* INTO r FROM public.workspace_invitation_codes i JOIN public.workspace_invitation_contexts c ON c.invitation_id=i.id WHERE c.token_hash=_token_hash AND c.expires_at>now() FOR UPDATE OF i;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invitation expired. Enter your code again.'; END IF;
 IF r.status='redeemed' AND r.redeemed_by=_user_id THEN RETURN jsonb_build_object('workspace_id',r.order_id,'pack_code',r.pack_code,'startup_name',r.startup_name,'reused',true); END IF;
 IF r.status<>'active' THEN RAISE EXCEPTION 'This invitation is no longer available.'; END IF;
 result:=public.activate_complimentary_workspace(_user_id,r.startup_name,r.website_url,r.pack_code,r.environment,r.created_by,r.id);
 UPDATE public.workspace_invitation_codes SET status='redeemed',redeemed_by=_user_id,redeemed_at=now(),order_id=(result->>'workspace_id')::uuid,updated_at=now() WHERE id=r.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(_user_id,'user','invitation.redeemed','invitation',r.id::text,jsonb_build_object('order_id',result->>'workspace_id'));
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.redeem_workspace_invitation(text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_workspace_invitation(text,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.workspace_admin_service(_action text,_input jsonb,_actor_id uuid,_agent_key_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE required_scope text; k public.agent_api_keys%ROWTYPE; r public.workspace_invitation_codes%ROWTYPE; d public.documentation_pages%ROWTYPE; result jsonb; code_value text; target_id uuid; old_data jsonb; request_hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 required_scope:=CASE WHEN _action IN ('invitations.list','invitations.get') THEN 'admin:invitations:read' WHEN _action IN ('invitations.create','invitations.update') THEN 'admin:invitations:write' WHEN _action='activations.create' THEN 'admin:activations:write' WHEN _action IN ('startups.list','startups.get','workspaces.get') THEN 'admin:startups:read' WHEN _action='startups.update' THEN 'admin:startups:write' WHEN _action='docs.list' THEN 'admin:docs:read' WHEN _action='docs.save' THEN 'admin:docs:write' WHEN _action='docs.publish' THEN 'admin:docs:publish' END;
 IF required_scope IS NULL THEN RAISE EXCEPTION 'Unknown administrative action'; END IF;
 IF _agent_key_id IS NOT NULL THEN
  SELECT * INTO k FROM public.agent_api_keys WHERE id=_agent_key_id FOR SHARE;
  IF NOT FOUND OR k.revoked_at IS NOT NULL OR (k.expires_at IS NOT NULL AND k.expires_at<=now()) OR NOT(required_scope=ANY(k.scopes)) OR NOT public.has_role(k.created_by,'admin') THEN RAISE EXCEPTION 'Administrative credential is not authorized' USING ERRCODE='42501'; END IF;
  _actor_id:=k.created_by;
 ELSIF NOT public.has_role(_actor_id,'admin') THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(_input)<>'object' OR length(_input::text)>60000 THEN RAISE EXCEPTION 'Invalid request'; END IF;
 IF _action='invitations.list' THEN SELECT coalesce(jsonb_agg(to_jsonb(x)-'code_hash'),'[]') INTO result FROM (SELECT * FROM public.workspace_invitation_codes ORDER BY created_at DESC LIMIT 100 OFFSET coalesce((_input->>'offset')::integer,0)) x; RETURN jsonb_build_object('invitations',result); END IF;
 IF _action='invitations.get' THEN SELECT to_jsonb(i)-'code_hash' INTO result FROM public.workspace_invitation_codes i WHERE id=(_input->>'id')::uuid; RETURN jsonb_build_object('invitation',result); END IF;
 IF _action='invitations.create' THEN
  IF _input->>'pack_code' NOT IN ('growth','allin','bundle') OR length(trim(_input->>'startup_name')) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'Startup name and valid pack required'; END IF;
  code_value:='UW-'||upper(encode(extensions.gen_random_bytes(16),'hex'));
  INSERT INTO public.workspace_invitation_codes(code,code_hash,startup_name,website_url,pack_code,environment,created_by) VALUES(code_value,encode(extensions.digest(code_value,'sha256'),'hex'),trim(_input->>'startup_name'),nullif(_input->>'website_url',''),_input->>'pack_code',coalesce(_input->>'environment','live'),_actor_id) RETURNING * INTO r;
  result:=to_jsonb(r)-'code_hash'; target_id:=r.id;
 ELSIF _action='invitations.update' THEN
  SELECT * INTO r FROM public.workspace_invitation_codes WHERE id=(_input->>'id')::uuid FOR UPDATE;
  IF NOT FOUND OR r.status='redeemed' THEN RAISE EXCEPTION 'Invitation cannot be edited'; END IF;
  old_data:=to_jsonb(r)-'code'-'code_hash';
  UPDATE public.workspace_invitation_codes SET startup_name=coalesce(nullif(trim(_input->>'startup_name'),''),startup_name),website_url=coalesce(_input->>'website_url',website_url),pack_code=coalesce(_input->>'pack_code',pack_code),status=coalesce(_input->>'status',status),updated_at=now() WHERE id=r.id RETURNING * INTO r;
  IF r.status='redeemed' THEN RAISE EXCEPTION 'Redemption is not an admin edit'; END IF;
  result:=to_jsonb(r)-'code_hash'; target_id:=r.id;
 ELSIF _action='activations.create' THEN
  request_hash:=encode(extensions.digest(_input::text,'sha256'),'hex');
  INSERT INTO public.workspace_admin_requests(request_key,actor_id,request_hash) VALUES(_actor_id::text||':'||(_input->>'request_key'),_actor_id,request_hash) ON CONFLICT DO NOTHING;
  SELECT to_jsonb(q) INTO old_data FROM public.workspace_admin_requests q WHERE request_key=_actor_id::text||':'||(_input->>'request_key') FOR UPDATE;
  IF old_data->>'request_hash'<>request_hash THEN RAISE EXCEPTION 'Request key conflicts with different details'; END IF;
  IF old_data->>'order_id' IS NOT NULL THEN RETURN jsonb_build_object('workspace_id',old_data->>'order_id','reused',true); END IF;
  result:=public.activate_complimentary_workspace((_input->>'user_id')::uuid,_input->>'startup_name',nullif(_input->>'website_url',''),_input->>'pack_code',coalesce(_input->>'environment','live'),_actor_id);
  UPDATE public.workspace_admin_requests SET order_id=(result->>'workspace_id')::uuid WHERE request_key=_actor_id::text||':'||(_input->>'request_key'); target_id:=(result->>'workspace_id')::uuid;
 ELSIF _action='startups.list' THEN SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]') INTO result FROM (SELECT id,name,domain,website_url,customer_owner_id,questionnaire_answers,updated_at FROM public.organizations WHERE archived_at IS NULL ORDER BY created_at DESC LIMIT 100 OFFSET coalesce((_input->>'offset')::integer,0)) x; RETURN jsonb_build_object('startups',result);
 ELSIF _action='startups.get' THEN SELECT to_jsonb(o) INTO result FROM public.organizations o WHERE id=(_input->>'id')::uuid; RETURN jsonb_build_object('startup',result);
 ELSIF _action='workspaces.get' THEN
  SELECT to_jsonb(o) INTO result FROM public.orders o WHERE id=(_input->>'id')::uuid;
  IF result IS NULL THEN RAISE EXCEPTION 'Workspace not found'; END IF;
  RETURN jsonb_build_object('workspace',result,'brand_brief',(SELECT data FROM public.brand_briefs WHERE order_id=(_input->>'id')::uuid),'instructions',(SELECT coalesce(submitted_data,data) FROM public.client_instructions WHERE order_id=(_input->>'id')::uuid),'deliverables',(SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]') FROM (SELECT id,title,type,status,public_url,planned_at FROM public.deliverables WHERE workspace_id=(_input->>'id')::uuid LIMIT 200) x));
 ELSIF _action='startups.update' THEN
  target_id:=(_input->>'id')::uuid; SELECT to_jsonb(o) INTO old_data FROM public.organizations o WHERE id=target_id FOR UPDATE;
  IF old_data IS NULL THEN RAISE EXCEPTION 'Startup not found'; END IF;
  IF _input->>'updated_at' IS DISTINCT FROM old_data->>'updated_at' THEN RAISE EXCEPTION 'Startup changed. Reload before saving.'; END IF;
  UPDATE public.organizations SET name=coalesce(nullif(trim(_input->>'name'),''),name),website_url=coalesce(_input->>'website_url',website_url),questionnaire_answers=questionnaire_answers||coalesce(_input->'answers','{}'),updated_at=now() WHERE id=target_id RETURNING to_jsonb(organizations.*) INTO result;
 ELSIF _action='docs.list' THEN SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]') INTO result FROM (SELECT * FROM public.documentation_pages ORDER BY updated_at DESC LIMIT 100) x; RETURN jsonb_build_object('pages',result);
 ELSIF _action='docs.save' THEN
  SELECT * INTO d FROM public.documentation_pages WHERE slug=_input->>'slug' FOR UPDATE;
  IF FOUND AND d.revision<>coalesce((_input->>'revision')::integer,0) THEN RAISE EXCEPTION 'Documentation changed. Reload before saving.'; END IF;
  old_data:=CASE WHEN d.id IS NULL THEN NULL ELSE to_jsonb(d) END;
  INSERT INTO public.documentation_pages(slug,title,content,created_by,updated_by) VALUES(_input->>'slug',_input->>'title',_input->>'content',_actor_id,_actor_id) ON CONFLICT(slug) DO UPDATE SET title=EXCLUDED.title,content=EXCLUDED.content,status='draft',revision=documentation_pages.revision+1,updated_by=_actor_id,updated_at=now(),published_at=NULL RETURNING * INTO d;
  result:=to_jsonb(d); target_id:=d.id;
 ELSIF _action='docs.publish' THEN
  SELECT * INTO d FROM public.documentation_pages WHERE id=(_input->>'id')::uuid FOR UPDATE;
  IF NOT FOUND OR d.revision<> (_input->>'revision')::integer THEN RAISE EXCEPTION 'Documentation changed. Reload before publishing.'; END IF;
  old_data:=to_jsonb(d); UPDATE public.documentation_pages SET status='published',published_at=now(),updated_at=now(),updated_by=_actor_id WHERE id=d.id RETURNING * INTO d; result:=to_jsonb(d); target_id:=d.id;
 END IF;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(_actor_id,CASE WHEN _agent_key_id IS NULL THEN 'user' ELSE 'agent' END,_action,'administrative',target_id::text,old_data-'code'-'code_hash', (result-'code'-'code_hash')||jsonb_build_object('agent_key_id',_agent_key_id));
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.workspace_admin_service(text,jsonb,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.workspace_admin_service(text,jsonb,uuid,uuid) TO service_role;
ALTER TABLE public.agent_api_keys DROP CONSTRAINT agent_api_keys_scopes_check;
ALTER TABLE public.agent_api_keys ADD CONSTRAINT agent_api_keys_scopes_check CHECK(scopes <@ ARRAY['blog:read','blog:write','blog:publish','blog:media','editorial:write','placements:write','social:write','youtube:write','clients:write','admin:invitations:read','admin:invitations:write','admin:activations:write','admin:startups:read','admin:startups:write','admin:docs:read','admin:docs:write','admin:docs:publish']::text[]);
COMMENT ON TABLE public.workspace_invitation_codes IS 'High-entropy complimentary redemption capabilities; plaintext is visible only to authorized administrators for private copying. Never log codes or publish them.';