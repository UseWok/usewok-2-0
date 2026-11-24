CREATE OR REPLACE FUNCTION public.update_owned_workspace(_order_id uuid,_name text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE org_id uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required' USING ERRCODE='42501'; END IF;
 IF _name IS NULL OR length(trim(_name))=0 OR length(trim(_name))>120 THEN RAISE EXCEPTION 'Invalid brand name' USING ERRCODE='22023'; END IF;
 SELECT organization_id INTO org_id FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL;
 IF org_id IS NULL THEN RAISE EXCEPTION 'Owned workspace required' USING ERRCODE='42501'; END IF;
 UPDATE public.organizations SET name=trim(_name) WHERE id=org_id AND customer_owner_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Owned workspace required' USING ERRCODE='42501'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.update_owned_workspace(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.update_owned_workspace(uuid,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.update_my_workspace(_name text,_market text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE org_id uuid;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 IF (SELECT count(*) FROM public.organizations WHERE customer_owner_id=auth.uid() AND active)<>1 THEN RAISE EXCEPTION 'Select the workspace to update first'; END IF;
 IF _market IS NOT NULL AND _market NOT IN ('United States','Europe','United Kingdom','Worldwide') THEN RAISE EXCEPTION 'Invalid market'; END IF;
 SELECT id INTO org_id FROM public.organizations WHERE customer_owner_id=auth.uid() AND active LIMIT 1;
 UPDATE public.organizations SET name=coalesce(nullif(left(trim(_name),120),''),name),target_market=coalesce(_market,target_market) WHERE id=org_id AND customer_owner_id=auth.uid();
END $$;
REVOKE ALL ON FUNCTION public.update_my_workspace(text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.update_my_workspace(text,text) TO authenticated;