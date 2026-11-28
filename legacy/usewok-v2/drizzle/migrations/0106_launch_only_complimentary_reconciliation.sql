CREATE OR REPLACE FUNCTION public.automation_order_eligible(_workspace_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.orders o WHERE o.id=_workspace_id AND o.status='paid' AND o.archived_at IS NULL AND o.customer_id IS NOT NULL AND o.organization_id IS NOT NULL AND o.environment='live' AND ((o.payment_source='stripe' AND o.amount_paid_cents>0 AND (o.stripe_checkout_session_id IS NOT NULL OR o.stripe_invoice_id IS NOT NULL)) OR (o.payment_source='complimentary' AND (o.automation_test OR (o.metadata->>'activation_source'='authorized_complimentary' AND EXISTS(SELECT 1 FROM public.audit_logs a WHERE a.entity_id=o.id::text AND a.action='workspace.complimentary_activated' AND a.actor_id=(o.metadata->>'activated_by')::uuid))))));
$$;
REVOKE ALL ON FUNCTION public.automation_order_eligible(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.automation_order_eligible(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text; ev text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') AND _event_type !~ '^campaign\.sync\.[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND automation_prepared_at IS NOT NULL;
 IF NOT FOUND OR NOT public.automation_order_eligible(o.id) THEN RETURN; END IF;
 IF _event_type<>'internal.preview' AND o.brief_locked_at IS NULL THEN RETURN; END IF;
 ev:=CASE WHEN _event_type='purchase.ready' THEN 'campaign.launched' ELSE _event_type END;
 hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error) SELECT o.id,t,ev,hash,CASE WHEN ev='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN ev='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END FROM unnest(array['operator','publishing']) t ON CONFLICT DO NOTHING;
END $$;
CREATE OR REPLACE FUNCTION public.prepare_authorized_campaigns() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.orders o SET automation_prepared_at=now() WHERE automation_prepared_at IS NULL AND fulfillment_status IN('active','completed') AND public.automation_order_eligible(o.id) AND (EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id) OR EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id));
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
CREATE OR REPLACE FUNCTION public.reconcile_campaign_automation() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; n integer:=0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 FOR o IN SELECT id FROM public.orders ord WHERE ord.brief_locked_at IS NOT NULL AND ord.automation_prepared_at IS NOT NULL AND public.automation_order_eligible(ord.id) AND (EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=ord.id AND d.status NOT IN('published','live','cancelled')) OR EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=ord.id AND i.status NOT IN('delivered','verified','cancelled'))) ORDER BY ord.purchased_at LIMIT 100 LOOP
  IF NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=o.id AND j.event_type='campaign.launched' AND j.context_hash=public.campaign_automation_context_hash(o.id)) THEN PERFORM public.enqueue_campaign_automation(o.id,'campaign.launched'); END IF;
  IF NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=o.id AND j.event_type<>'internal.preview' AND j.created_at>now()-interval '24 hours') THEN PERFORM public.enqueue_campaign_automation(o.id,'campaign.sync.'||to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD')); n:=n+1; END IF;
 END LOOP;
 RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.prepare_authorized_campaigns(),public.reconcile_campaign_automation() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.prepare_authorized_campaigns(),public.reconcile_campaign_automation() TO service_role;
CREATE OR REPLACE FUNCTION public.claim_campaign_automation(_job_id uuid,_lease_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.campaign_automation_jobs j SET status='delivering',lease_id=_lease_id,lease_until=now()+interval '90 seconds',attempts=attempts+1 WHERE id=_job_id AND attempts<100 AND next_attempt_at<=now() AND (status IN('pending','failed','configuration_required') OR(status='delivering' AND lease_until<now())) AND EXISTS(SELECT 1 FROM public.orders o WHERE o.id=j.workspace_id AND o.brief_locked_at IS NOT NULL AND o.automation_prepared_at IS NOT NULL AND public.automation_order_eligible(o.id)) RETURNING to_jsonb(j.*) INTO result; RETURN result;
END $$;
COMMENT ON FUNCTION public.reconcile_campaign_automation() IS 'Daily bounded resume request for launched incomplete campaigns, not daily regeneration: stable purchased slot/version identities must be reused by receivers.';