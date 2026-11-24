CREATE TABLE public.client_provision_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_key_id uuid NOT NULL REFERENCES public.agent_api_keys(id),
  idempotency_key text NOT NULL,
  request_hash text NOT NULL,
  customer_id uuid,
  order_id uuid REFERENCES public.orders(id),
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','ready','failed')),
  lease_id uuid,
  lease_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(agent_key_id,idempotency_key)
);
GRANT ALL ON public.client_provision_requests TO service_role;
ALTER TABLE public.client_provision_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX client_provision_requests_order_idx ON public.client_provision_requests(order_id);
ALTER TABLE public.agent_api_keys ADD COLUMN IF NOT EXISTS workspace_ids uuid[];
COMMENT ON COLUMN public.agent_api_keys.workspace_ids IS 'NULL retains existing operator-wide access; explicit array restricts the credential to assigned workspaces. New provisioning credentials use an empty array and receive created workspaces.';
CREATE OR REPLACE FUNCTION public.claim_client_provision(_agent_key_id uuid,_key text,_hash text,_lease uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.client_provision_requests%ROWTYPE;
BEGIN
  IF current_setting('request.jwt.claim.role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server-only operation' USING ERRCODE='42501'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.agent_api_keys WHERE id=_agent_key_id AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>now()) AND 'clients:write'=ANY(scopes)) THEN RAISE EXCEPTION 'Credential is not authorized' USING ERRCODE='42501'; END IF;
  INSERT INTO public.client_provision_requests(agent_key_id,idempotency_key,request_hash,lease_id,lease_until) VALUES(_agent_key_id,_key,_hash,_lease,now()+interval '60 seconds') ON CONFLICT(agent_key_id,idempotency_key) DO NOTHING;
  SELECT * INTO r FROM public.client_provision_requests WHERE agent_key_id=_agent_key_id AND idempotency_key=_key FOR UPDATE;
  IF r.request_hash<>_hash THEN RETURN jsonb_build_object('state','conflict'); END IF;
  IF r.status='ready' THEN RETURN jsonb_build_object('state','ready','request_id',r.id,'order_id',r.order_id,'customer_id',r.customer_id); END IF;
  IF r.lease_id<>_lease AND r.status='processing' AND r.lease_until>now() THEN RETURN jsonb_build_object('state','processing'); END IF;
  UPDATE public.client_provision_requests SET status='processing',lease_id=_lease,lease_until=now()+interval '60 seconds',updated_at=now() WHERE id=r.id;
  RETURN jsonb_build_object('state','claimed','request_id',r.id,'customer_id',r.customer_id);
END $$;
REVOKE ALL ON FUNCTION public.claim_client_provision(uuid,text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_client_provision(uuid,text,text,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.complete_client_provision(_request_id uuid,_lease uuid,_customer_id uuid,_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.client_provision_requests%ROWTYPE; p public.products%ROWTYPE; rev public.product_revisions%ROWTYPE; org_id uuid; order_uuid uuid; window_days integer; stamp timestamptz:=now();
BEGIN
  IF current_setting('request.jwt.claim.role',true) IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server-only operation' USING ERRCODE='42501'; END IF;
  SELECT * INTO r FROM public.client_provision_requests WHERE id=_request_id FOR UPDATE;
  IF NOT FOUND OR r.lease_id IS DISTINCT FROM _lease THEN RAISE EXCEPTION 'Provision request lease expired' USING ERRCODE='40001'; END IF;
  IF r.status='ready' THEN RETURN jsonb_build_object('order_id',r.order_id,'customer_id',r.customer_id,'reused',true); END IF;
  IF NOT EXISTS(SELECT 1 FROM public.agent_api_keys WHERE id=r.agent_key_id AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>now()) AND 'clients:write'=ANY(scopes)) THEN RAISE EXCEPTION 'Credential is not authorized' USING ERRCODE='42501'; END IF;
  SELECT * INTO p FROM public.products WHERE code='growth' AND active FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Growth is not available'; END IF;
  SELECT * INTO rev FROM public.product_revisions WHERE product_id=p.id AND active ORDER BY revision_number DESC LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'Growth configuration is not available'; END IF;
  window_days:=coalesce((rev.configuration_snapshot->>'duration_days')::integer,p.default_duration_days,10);
  INSERT INTO public.organizations(customer_owner_id,name,domain,website_url,questionnaire_answers,selected_social_networks,target_market)
  VALUES(_customer_id,_payload->>'brand_name',_payload->>'domain',_payload->>'website_url',_payload->'answers',ARRAY(SELECT jsonb_array_elements_text(_payload->'networks')),_payload->>'target_market') RETURNING id INTO org_id;
  INSERT INTO public.orders(organization_id,customer_id,product_id,product_revision_id,status,fulfillment_status,environment,customer_email,amount_paid_cents,currency,purchased_at,starts_at,ends_at,payment_source,metadata)
  VALUES(org_id,_customer_id,p.id,rev.id,'paid','pending',_payload->>'environment',_payload->>'email',0,'usd',stamp,stamp,stamp+make_interval(days=>window_days),'external_payment',jsonb_build_object('provision_key',r.idempotency_key,'provision_request_id',r.id,'provision_agent_id',r.agent_key_id,'payment_source','external_payment','payment_reference',_payload->>'payment_reference','external_grant',true)) RETURNING id INTO order_uuid;
  INSERT INTO public.client_instructions(order_id,data,revision) VALUES(order_uuid,_payload->'instructions',0);
  INSERT INTO public.brand_briefs(order_id,data) VALUES(order_uuid,_payload->'brief');
  INSERT INTO public.onboarding_sessions(user_id,current_step,phase,brand_url,brand_name,objective,channels,audience,target_market,answers,completed_at)
  VALUES(_customer_id,5,'results',_payload->>'website_url',_payload->>'brand_name',_payload->>'objective',ARRAY(SELECT jsonb_array_elements_text(_payload->'channels')),_payload->>'audience',_payload->>'target_market',_payload->'answers',stamp) ON CONFLICT(user_id) DO NOTHING;
  PERFORM public.generate_order_items(order_uuid);
  PERFORM public.schedule_items(order_uuid);
  INSERT INTO public.audit_logs(actor_type,action,entity_type,entity_id,after_data) VALUES('system','client.provisioned','order',order_uuid::text,jsonb_build_object('agent_key_id',r.agent_key_id,'request_id',r.id,'external_grant',true));
  UPDATE public.client_provision_requests SET customer_id=_customer_id,order_id=order_uuid,status='ready',lease_until=NULL,updated_at=now() WHERE id=r.id;
  UPDATE public.agent_api_keys SET workspace_ids=array_append(workspace_ids,order_uuid) WHERE id=r.agent_key_id AND workspace_ids IS NOT NULL AND NOT(order_uuid=ANY(workspace_ids));
  RETURN jsonb_build_object('order_id',order_uuid,'customer_id',_customer_id,'organization_id',org_id,'reused',false);
END $$;
REVOKE ALL ON FUNCTION public.complete_client_provision(uuid,uuid,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.complete_client_provision(uuid,uuid,uuid,jsonb) TO service_role;