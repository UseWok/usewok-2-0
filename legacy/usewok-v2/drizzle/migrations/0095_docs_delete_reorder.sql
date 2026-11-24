ALTER TABLE public.documentation_pages ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS documentation_pages_sort ON public.documentation_pages (sort_order, slug);

CREATE OR REPLACE FUNCTION public.workspace_admin_service(_action text, _input jsonb, _actor_id uuid, _agent_key_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE required_scope text; k public.agent_api_keys%ROWTYPE; r public.workspace_invitation_codes%ROWTYPE; d public.documentation_pages%ROWTYPE; result jsonb; code_value text; target_id uuid; old_data jsonb; request_hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 required_scope:=CASE WHEN _action IN ('invitations.list','invitations.get') THEN 'admin:invitations:read' WHEN _action IN ('invitations.create','invitations.update') THEN 'admin:invitations:write' WHEN _action='activations.create' THEN 'admin:activations:write' WHEN _action IN ('startups.list','startups.get','workspaces.get') THEN 'admin:startups:read' WHEN _action='startups.update' THEN 'admin:startups:write' WHEN _action='docs.list' THEN 'admin:docs:read' WHEN _action IN ('docs.save','docs.delete','docs.reorder') THEN 'admin:docs:write' WHEN _action='docs.publish' THEN 'admin:docs:publish' END;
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
 ELSIF _action='docs.list' THEN SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]') INTO result FROM (SELECT * FROM public.documentation_pages ORDER BY sort_order, updated_at DESC LIMIT 100) x; RETURN jsonb_build_object('pages',result);
 ELSIF _action='docs.save' THEN
  SELECT * INTO d FROM public.documentation_pages WHERE slug=_input->>'slug' FOR UPDATE;
  IF FOUND AND d.revision<>coalesce((_input->>'revision')::integer,0) THEN RAISE EXCEPTION 'Documentation changed. Reload before saving.'; END IF;
  old_data:=CASE WHEN d.id IS NULL THEN NULL ELSE to_jsonb(d) END;
  IF d.id IS NOT NULL THEN UPDATE public.documentation_pages SET title=_input->>'title',content=_input->>'content',status='draft',revision=revision+1,updated_by=_actor_id,updated_at=now(),published_at=NULL WHERE id=d.id RETURNING * INTO d; ELSE IF coalesce((_input->>'revision')::integer,0)<>0 THEN RAISE EXCEPTION 'Documentation changed. Reload before saving.'; END IF; BEGIN INSERT INTO public.documentation_pages(slug,title,content,created_by,updated_by) VALUES(_input->>'slug',_input->>'title',_input->>'content',_actor_id,_actor_id) RETURNING * INTO d; EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Documentation changed. Reload before saving.'; END; END IF;
  result:=to_jsonb(d); target_id:=d.id;
 ELSIF _action='docs.publish' THEN
  SELECT * INTO d FROM public.documentation_pages WHERE id=(_input->>'id')::uuid FOR UPDATE;
  IF NOT FOUND OR d.revision<> (_input->>'revision')::integer THEN RAISE EXCEPTION 'Documentation changed. Reload before publishing.'; END IF;
  old_data:=to_jsonb(d); UPDATE public.documentation_pages SET status='published',published_at=now(),updated_at=now(),updated_by=_actor_id WHERE id=d.id RETURNING * INTO d; result:=to_jsonb(d); target_id:=d.id;
 ELSIF _action='docs.delete' THEN
  SELECT * INTO d FROM public.documentation_pages WHERE id=(_input->>'id')::uuid FOR UPDATE;
  IF NOT FOUND OR d.revision<>(_input->>'revision')::integer THEN RAISE EXCEPTION 'Documentation changed. Reload before deleting.'; END IF;
  old_data:=to_jsonb(d); DELETE FROM public.documentation_pages WHERE id=d.id; result:=jsonb_build_object('deleted',d.slug); target_id:=d.id;
 ELSIF _action='docs.reorder' THEN
  IF jsonb_typeof(_input->'order')<>'array' OR jsonb_array_length(_input->'order')>200 THEN RAISE EXCEPTION 'Invalid order list'; END IF;
  UPDATE public.documentation_pages p SET sort_order=ord.idx, updated_at=now()
  FROM (SELECT (value->>'id')::uuid AS pid, (row_number() OVER ())::integer AS idx FROM jsonb_array_elements(_input->'order') AS value) ord
  WHERE p.id=ord.pid;
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.id,'slug',p.slug,'sort_order',p.sort_order) ORDER BY p.sort_order),'[]') INTO result FROM public.documentation_pages p;
 END IF;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(_actor_id,CASE WHEN _agent_key_id IS NULL THEN 'user' ELSE 'agent' END,_action,'administrative',target_id::text,old_data-'code'-'code_hash', (result-'code'-'code_hash')||jsonb_build_object('agent_key_id',_agent_key_id));
 RETURN result;
END $function$;