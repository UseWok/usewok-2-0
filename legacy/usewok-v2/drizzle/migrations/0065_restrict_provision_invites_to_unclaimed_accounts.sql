ALTER TABLE public.client_provision_requests ADD COLUMN IF NOT EXISTS created_auth_user boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.provision_account_identity(_email text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server-only operation' USING ERRCODE='42501'; END IF;
  RETURN (SELECT id FROM auth.users WHERE lower(email)=lower(_email) LIMIT 1);
END $$;
REVOKE ALL ON FUNCTION public.provision_account_identity(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.provision_account_identity(text) TO service_role;
CREATE OR REPLACE FUNCTION public.provision_invite_permission(_request_id uuid,_agent_key_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server-only operation' USING ERRCODE='42501'; END IF;
  RETURN EXISTS(SELECT 1 FROM public.client_provision_requests r JOIN auth.users u ON u.id=r.customer_id JOIN public.agent_api_keys k ON k.id=r.agent_key_id JOIN public.orders o ON o.id=r.order_id WHERE r.id=_request_id AND r.agent_key_id=_agent_key_id AND r.status='ready' AND r.created_auth_user AND u.last_sign_in_at IS NULL AND u.deleted_at IS NULL AND k.revoked_at IS NULL AND (k.expires_at IS NULL OR k.expires_at>now()) AND 'clients:write'=ANY(k.scopes) AND o.status='paid' AND o.archived_at IS NULL);
END $$;
REVOKE ALL ON FUNCTION public.provision_invite_permission(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.provision_invite_permission(uuid,uuid) TO service_role;