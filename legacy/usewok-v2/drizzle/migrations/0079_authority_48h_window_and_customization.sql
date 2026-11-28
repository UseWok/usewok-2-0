CREATE OR REPLACE FUNCTION public.resolve_authority_offer(_workspace_id uuid DEFAULT NULL::uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); o record; bought boolean; available timestamptz; entitled boolean; simulation boolean; finished boolean; ready boolean; last_finished timestamptz; counts jsonb; authority_id uuid;
BEGIN
IF uid IS NULL THEN RETURN jsonb_build_object('visible',false); END IF;
SELECT ord.*,p.code INTO o FROM public.orders ord JOIN public.products p ON p.id=ord.product_id WHERE ord.customer_id=uid AND ord.status='paid' AND ord.archived_at IS NULL AND p.code='growth' AND (_workspace_id IS NULL OR ord.id=_workspace_id OR ord.id=(SELECT parent_order_id FROM public.orders WHERE id=_workspace_id AND customer_id=uid AND archived_at IS NULL)) ORDER BY ord.purchased_at DESC NULLS LAST,ord.created_at DESC LIMIT 1;
IF NOT FOUND THEN RETURN jsonb_build_object('visible',false); END IF;
simulation:=coalesce(o.metadata->>'simulation','false')='true';
IF NOT simulation THEN SELECT max(at) INTO last_finished FROM (SELECT greatest(i.completed_at,i.verified_at) at FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN ('delivered','verified') UNION ALL SELECT d.published_at FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status IN ('published','live')) events; END IF;
available:=public.authority_offer_at(o.starts_at,CASE WHEN o.fulfillment_completed_at IS NULL THEN NULL ELSE greatest(o.fulfillment_completed_at,last_finished) END);
finished:=o.fulfillment_status='completed' AND (simulation OR (NOT EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status NOT IN ('delivered','verified','cancelled')) AND NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status NOT IN ('published','live','cancelled')) AND (EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id) OR EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id))));
ready:=finished AND available IS NOT NULL AND now()>=available;
SELECT EXISTS(SELECT 1 FROM public.orders a JOIN public.products p ON p.id=a.product_id WHERE a.parent_order_id=o.id AND a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority') INTO bought;
SELECT a.id INTO authority_id FROM public.orders a JOIN public.products p ON p.id=a.product_id JOIN public.subscriptions s ON s.stripe_subscription_id=a.stripe_subscription_id AND s.user_id=uid AND s.environment=o.environment AND s.price_id='authority_monthly' WHERE a.parent_order_id=o.id AND a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority' AND ((s.status IN ('active','trialing','past_due') AND (s.current_period_end IS NULL OR s.current_period_end>now())) OR (s.status='canceled' AND s.current_period_end>now())) ORDER BY a.starts_at DESC LIMIT 1;
entitled:=authority_id IS NOT NULL;
SELECT coalesce(jsonb_agg(jsonb_build_object('type',kind,'quantity',qty) ORDER BY kind),'[]'::jsonb) INTO counts FROM (SELECT kind,count(*) qty FROM (SELECT d.type kind FROM public.deliverables d WHERE d.workspace_id=o.id AND d.customer_visible AND d.status IN ('published','live') UNION ALL SELECT 'directory_submission' FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.customer_visible AND i.status IN ('delivered','verified')) completed GROUP BY kind) grouped;
RETURN jsonb_build_object('workspace_id',o.id,'authority_workspace_id',authority_id,'available_at',available,'server_now',now(),'growth_completed',ready,'recap_pending',ready AND o.completion_recap_seen_at IS NULL AND NOT bought,'recap_seen_at',o.completion_recap_seen_at,'completed_counts',CASE WHEN ready THEN counts ELSE '[]'::jsonb END,'visible',bought OR ready OR (o.ends_at IS NOT NULL AND now()>=o.ends_at-interval '48 hours'),'window_opens_at',o.ends_at-interval '48 hours','purchased',bought,'active',entitled,'simulation',simulation,'can_purchase',NOT entitled AND (NOT simulation OR o.environment='sandbox'));
END $$;
REVOKE ALL ON FUNCTION public.resolve_authority_offer(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.resolve_authority_offer(uuid) TO authenticated,service_role;
CREATE TABLE IF NOT EXISTS public.authority_customizations (
  workspace_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  validated_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.authority_customizations TO authenticated;
GRANT ALL ON public.authority_customizations TO service_role;
ALTER TABLE public.authority_customizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read customization" ON public.authority_customizations FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners insert customization" ON public.authority_customizations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = workspace_id AND o.customer_id = auth.uid()));
CREATE POLICY "Owners update customization" ON public.authority_customizations FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());