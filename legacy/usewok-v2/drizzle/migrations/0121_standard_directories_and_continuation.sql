CREATE OR REPLACE FUNCTION public.standard_directory_ids() RETURNS uuid[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT array_agg(d.id ORDER BY n.ord) FROM unnest(array['SourceForge','Crunchbase','F6S','Slashdot','SaaS Scout Hub','SaaSHive','SaaSHub','AlternativeTo','WellFound','Tracxn','WebCatalog','Startup Stash','AIToolboard','Versily','Active Search Results','Business Tool Vault','Daily Zaps','DigitalCreatorAI','Indie Hacker','AppRater','NXGN Tools','PeerPush','PromoteProject','The AI Search Directory','The AI Tool Xplorer','Toolscase','Link Centre','AI Tools Directory','Mataroa','Clapstorm','What Launched Today','HUNT0','LaunchVibe']) WITH ORDINALITY n(name,ord)
 JOIN LATERAL (SELECT id FROM public.delivery_resources WHERE resource_type='directory' AND active AND lower(name)=lower(n.name) ORDER BY created_at LIMIT 1) d ON true $$;

CREATE OR REPLACE FUNCTION public.ensure_standard_directories(_order_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; r public.delivery_resources; ids uuid[]:=public.standard_directory_ids(); slot uuid; n integer:=0; total integer; anchor timestamptz; added integer:=0; cancelled integer:=0;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('actual-directory-plan:'||_order_id::text,0));
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL; IF NOT FOUND OR ids IS NULL THEN RETURN '{}'::jsonb; END IF;
 total:=cardinality(ids); anchor:=coalesce(o.brief_locked_at,o.starts_at,o.purchased_at,o.created_at);
 FOR r IN SELECT * FROM public.delivery_resources WHERE id=ANY(ids) ORDER BY array_position(ids,id) LOOP
  n:=n+1;
  IF EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status<>'cancelled' AND (i.delivery_resource_id=r.id OR lower(i.resource_snapshot->>'name')=lower(r.name))) THEN CONTINUE; END IF;
  slot:=NULL;
  SELECT i.id INTO slot FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.delivery_resource_id IS NULL AND i.status IN('scheduled','ready') AND i.proof_url IS NULL AND coalesce(i.resource_snapshot->>'name','')='' AND coalesce(i.resource_snapshot->>'feature_type','directory')='directory' ORDER BY i.sort_order,i.id LIMIT 1 FOR UPDATE;
  IF slot IS NOT NULL THEN
   UPDATE public.order_delivery_items SET delivery_resource_id=r.id,title=r.name,resource_snapshot=coalesce(resource_snapshot,'{}')||jsonb_build_object('name',r.name,'type','directory','website_url',r.website_url,'domain',r.domain,'feature_type','directory','identity_source','standard_directory_list') WHERE id=slot;
  ELSE
   INSERT INTO public.order_delivery_items(order_id,delivery_resource_id,title,description,resource_snapshot,scheduled_for,sort_order,status,customer_visible) VALUES(o.id,r.id,r.name,'Submit the company to the selected directory. Report genuine submission evidence.',jsonb_build_object('name',r.name,'type','directory','website_url',r.website_url,'domain',r.domain,'feature_type','directory','identity_source','standard_directory_list'),anchor+make_interval(days=>least(9,floor((n-1)*10.0/total)::integer)),1000+n,'scheduled',true); added:=added+1;
  END IF;
 END LOOP;
 UPDATE public.order_delivery_items i SET status='cancelled' WHERE i.order_id=o.id AND i.status IN('scheduled','ready') AND i.proof_url IS NULL
  AND ((i.delivery_resource_id IS NULL AND coalesce(i.resource_snapshot->>'name','')='' AND coalesce(i.resource_snapshot->>'feature_type','directory')='directory')
   OR (i.delivery_resource_id IS NOT NULL AND NOT (i.delivery_resource_id=ANY(ids)) AND EXISTS(SELECT 1 FROM public.delivery_resources d WHERE d.id=i.delivery_resource_id AND d.resource_type='directory')));
 GET DIAGNOSTICS cancelled=ROW_COUNT;
 UPDATE public.orders SET metadata=coalesce(metadata,'{}')||jsonb_build_object('actual_directory_resource_ids',to_jsonb(ids)) WHERE id=o.id AND (metadata->'actual_directory_resource_ids') IS DISTINCT FROM to_jsonb(ids);
 RETURN jsonb_build_object('added',added,'cancelled_extra',cancelled,'standard',total);
END $$;
REVOKE ALL ON FUNCTION public.ensure_standard_directories(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_standard_directories(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.ensure_all_standard_directories() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE x record; n integer:=0; ids uuid[]:=public.standard_directory_ids();
BEGIN
 FOR x IN SELECT o.id FROM public.orders o WHERE o.status='paid' AND o.archived_at IS NULL AND (
   (SELECT count(DISTINCT i.delivery_resource_id) FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status<>'cancelled' AND i.delivery_resource_id=ANY(ids)) < cardinality(ids)
   OR EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN('scheduled','ready') AND i.proof_url IS NULL AND i.delivery_resource_id IS NULL AND coalesce(i.resource_snapshot->>'name','')='' AND coalesce(i.resource_snapshot->>'feature_type','directory')='directory')) LOOP
  PERFORM public.ensure_standard_directories(x.id); n:=n+1;
 END LOOP; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.ensure_all_standard_directories() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ensure_all_standard_directories() TO service_role;

CREATE OR REPLACE FUNCTION public.trg_orders_standard_directories() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN IF NEW.status='paid' AND NEW.archived_at IS NULL THEN PERFORM public.ensure_standard_directories(NEW.id); END IF; RETURN NEW; END $$;
DROP TRIGGER IF EXISTS orders_standard_directories ON public.orders;
CREATE TRIGGER orders_standard_directories AFTER UPDATE OF brief_locked_at, status ON public.orders FOR EACH ROW WHEN (NEW.status='paid' AND (OLD.brief_locked_at IS DISTINCT FROM NEW.brief_locked_at OR OLD.status IS DISTINCT FROM NEW.status)) EXECUTE FUNCTION public.trg_orders_standard_directories();

CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid, _event_type text DEFAULT 'campaign.updated'::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE o record; hash text; ev text; revision boolean;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 revision := _event_type ~ '^content\.revision\.[0-9a-f-]{36}\.r[0-9]+$';
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') AND NOT revision AND _event_type !~ '^campaign\.sync\.((nightly|continue)\.)?[0-9]{4}-[0-9]{2}-[0-9]{2}(T[0-9]{2})?$' THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND automation_prepared_at IS NOT NULL;
 IF NOT FOUND OR NOT public.automation_order_eligible(o.id) THEN RETURN; END IF;
 IF _event_type<>'internal.preview' AND o.brief_locked_at IS NULL THEN RETURN; END IF;
 ev:=CASE WHEN _event_type='purchase.ready' THEN 'campaign.launched' ELSE _event_type END;
 hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error)
 SELECT o.id,t,ev,hash,CASE WHEN ev='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN ev='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END
 FROM unnest(CASE WHEN revision THEN array['operator'] ELSE array['operator','publishing'] END) t ON CONFLICT DO NOTHING;
END $function$;

-- Every 2 hours, wake receivers again only for launched workspaces with unfinished work, so production never stalls after the first items.
CREATE OR REPLACE FUNCTION public.enqueue_campaign_continuations() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE x record; n integer:=0; ev text:='campaign.sync.continue.'||to_char(date_trunc('hour',now())-((extract(hour from now())::int%2)*interval '1 hour'),'YYYY-MM-DD"T"HH24');
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 FOR x IN SELECT o.id FROM public.orders o WHERE o.status='paid' AND o.archived_at IS NULL AND o.brief_locked_at<now()-interval '30 minutes' AND o.automation_prepared_at IS NOT NULL
  AND (EXISTS(SELECT 1 FROM public.deliverables d WHERE d.order_id=o.id AND d.status='planned' AND coalesce(length(d.content),0)=0)
   OR EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN('scheduled','ready') AND i.scheduled_for<=now()))
  AND NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=o.id AND j.status IN('pending','delivering') AND j.event_type<>'internal.preview') LOOP
  PERFORM public.enqueue_campaign_automation(x.id, ev); n:=n+1;
 END LOOP; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.enqueue_campaign_continuations() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_campaign_continuations() TO service_role;

SELECT public.ensure_all_standard_directories();