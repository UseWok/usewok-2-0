CREATE OR REPLACE FUNCTION public.seed_authority_cycle_brief(_order_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE cycle public.orders; parent public.orders; org public.organizations; locked_brief jsonb; draft jsonb;
BEGIN
IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
SELECT o.* INTO cycle FROM public.orders o JOIN public.products p ON p.id=o.product_id WHERE o.id=_order_id AND p.code='authority' AND o.subscription_cycle AND o.status='paid' AND o.archived_at IS NULL FOR UPDATE OF o;
IF NOT FOUND THEN RAISE EXCEPTION 'Verified Authority cycle required'; END IF;
SELECT * INTO parent FROM public.orders WHERE id=cycle.parent_order_id AND customer_id=cycle.customer_id AND environment=cycle.environment AND status='paid' AND archived_at IS NULL;
IF NOT FOUND THEN RAISE EXCEPTION 'Owned parent required' USING ERRCODE='42501'; END IF;
SELECT * INTO org FROM public.organizations WHERE id=parent.organization_id;
SELECT data INTO locked_brief FROM public.brand_briefs WHERE order_id=parent.id;
SELECT data INTO draft FROM public.client_instructions WHERE order_id=parent.id;
locked_brief:=coalesce(locked_brief,jsonb_build_object('company_name',coalesce(org.name,''),'website_url',coalesce(org.website_url,'')));
draft:=coalesce(draft,jsonb_build_object('company_name',coalesce(org.name,''),'website_url',coalesce(org.website_url,'')));
INSERT INTO public.brand_briefs(order_id,data) VALUES(cycle.id,locked_brief) ON CONFLICT(order_id) DO NOTHING;
INSERT INTO public.client_instructions(order_id,data,dismissed_at) VALUES(cycle.id,draft,now()) ON CONFLICT(order_id) DO NOTHING;
UPDATE public.orders SET organization_id=parent.organization_id,brief_locked_at=coalesce(brief_locked_at,now()) WHERE id=cycle.id;
END $$;
REVOKE ALL ON FUNCTION public.seed_authority_cycle_brief(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.seed_authority_cycle_brief(uuid) TO service_role;