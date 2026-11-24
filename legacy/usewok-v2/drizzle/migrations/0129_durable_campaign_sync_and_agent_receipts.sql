CREATE OR REPLACE FUNCTION public.campaign_work_actionable(_status text,_content text,_planned_at timestamptz,_now timestamptz) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT (_status IN ('planned','processing','preparing','drafting','failed') AND coalesce(length(trim(_content)),0)=0) OR (_status IN ('approved','scheduled') AND coalesce(_planned_at,_now)<=_now) $$;
REVOKE ALL ON FUNCTION public.campaign_work_actionable(text,text,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campaign_work_actionable(text,text,timestamptz,timestamptz) TO service_role;
CREATE OR REPLACE FUNCTION public.enqueue_campaign_continuations() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE x record; n integer:=0; ev text:='campaign.sync.continue.'||to_char(date_trunc('hour',now())-((extract(hour from now())::int%2)*interval '1 hour'),'YYYY-MM-DD"T"HH24');
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 FOR x IN SELECT o.id FROM public.orders o WHERE o.status='paid' AND o.archived_at IS NULL AND o.brief_locked_at<now()-interval '30 minutes' AND o.automation_prepared_at IS NOT NULL
 AND (EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id AND public.campaign_work_actionable(d.status,d.content,d.planned_at,now()))
 OR EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN('scheduled','ready','in_progress') AND coalesce(i.scheduled_for,now())<=now()))
 AND NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=o.id AND j.event_type<>'internal.preview' AND ((j.status='pending' AND j.attempts<100) OR (j.status='delivering' AND j.lease_until>now()))) LOOP
 PERFORM public.enqueue_campaign_automation(x.id,ev); n:=n+1;
 END LOOP; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.enqueue_campaign_continuations() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_campaign_continuations() TO service_role;
CREATE TABLE public.agent_delivery_receipts (
 agent_id uuid NOT NULL, deliverable_id uuid NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
 request_key text NOT NULL CHECK(length(request_key) BETWEEN 1 AND 200), request_hash text NOT NULL CHECK(length(request_hash)=64),
 result jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(agent_id,deliverable_id,request_key)
);
GRANT ALL ON public.agent_delivery_receipts TO service_role;
ALTER TABLE public.agent_delivery_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY service_agent_delivery_receipts ON public.agent_delivery_receipts FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE OR REPLACE FUNCTION public.save_agent_delivery(_agent_id uuid,_deliverable_id uuid,_request_key text,_request_hash text,_expected_status text,_expected_version integer,_patch jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.deliverables; v public.deliverables; seen public.agent_delivery_receipts; result jsonb; a public.agent_api_keys;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _request_key IS NOT NULL AND (length(_request_key) NOT BETWEEN 1 AND 200 OR _request_hash !~ '^[0-9a-f]{64}$') THEN RAISE EXCEPTION 'Invalid request identity'; END IF;
 SELECT * INTO d FROM public.deliverables WHERE id=_deliverable_id FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('success',false,'error','Deliverable not found','http_status',404); END IF;
 SELECT * INTO a FROM public.agent_api_keys WHERE id=_agent_id AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>now());
 IF NOT FOUND OR (a.workspace_ids IS NOT NULL AND NOT(d.workspace_id=ANY(a.workspace_ids))) OR NOT public.automation_order_eligible(d.workspace_id) THEN RETURN jsonb_build_object('success',false,'error','Workspace access denied','http_status',403); END IF;
 IF _request_key IS NOT NULL THEN
 SELECT * INTO seen FROM public.agent_delivery_receipts WHERE agent_id=_agent_id AND deliverable_id=d.id AND request_key=_request_key;
 IF FOUND THEN
 IF seen.request_hash<>_request_hash THEN RETURN jsonb_build_object('success',false,'error','Idempotency key reused with different input','http_status',409); END IF;
 RETURN seen.result||jsonb_build_object('workspace_updated',false,'duplicate',true);
 END IF;
 END IF;
 IF d.status IS DISTINCT FROM _expected_status OR d.version IS DISTINCT FROM _expected_version THEN RETURN jsonb_build_object('success',false,'error','Deliverable changed. Reload before retrying.','http_status',409); END IF;
 IF EXISTS(SELECT 1 FROM jsonb_object_keys(_patch) k WHERE k NOT IN('title','description','status','content','public_url','review_url','image_url','metadata','needs_review','published_at','planned_at','notes','agent','version','approved_version','destinations','publication_source','created_by_type','created_by_id')) THEN RAISE EXCEPTION 'Unsupported delivery field'; END IF;
 v:=jsonb_populate_record(d,_patch);
 UPDATE public.deliverables SET title=v.title,description=v.description,status=v.status,content=v.content,public_url=v.public_url,review_url=v.review_url,image_url=v.image_url,metadata=v.metadata,needs_review=v.needs_review,published_at=v.published_at,planned_at=v.planned_at,notes=v.notes,agent=v.agent,version=v.version,approved_version=v.approved_version,destinations=v.destinations,publication_source=v.publication_source,created_by_type=v.created_by_type,created_by_id=v.created_by_id WHERE id=d.id;
 result:=jsonb_build_object('success',true,'deliverable_id',d.id,'workspace_updated',true);
 IF _request_key IS NOT NULL THEN INSERT INTO public.agent_delivery_receipts(agent_id,deliverable_id,request_key,request_hash,result) VALUES(_agent_id,d.id,_request_key,_request_hash,result); END IF;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.save_agent_delivery(uuid,uuid,text,text,text,integer,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_agent_delivery(uuid,uuid,text,text,text,integer,jsonb) TO service_role;