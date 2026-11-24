-- Two wallets, never mixed (owner, Nov 8 2026): AI credits pay for Growth AI only;
-- Brand Studio generations consume the order's purchased article/post quantities (integer slots).

-- 1) Brand Studio quota: one row per successful generation claim; a failed generation releases its slot.
CREATE TABLE public.brand_studio_quota_uses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  item_id uuid NOT NULL,
  user_id uuid NOT NULL,
  request_id uuid NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('article','post')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX brand_studio_quota_uses_order_idx ON public.brand_studio_quota_uses (order_id, kind);
GRANT SELECT ON public.brand_studio_quota_uses TO authenticated;
GRANT ALL ON public.brand_studio_quota_uses TO service_role;
ALTER TABLE public.brand_studio_quota_uses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their studio quota uses" ON public.brand_studio_quota_uses FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));

-- Purchased quantities: order-scoped custom rules replace the catalog revision's rules when present.
CREATE OR REPLACE FUNCTION public.brand_studio_quota(_order uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE rev uuid; a_total int := 0; p_total int := 0; a_used int := 0; p_used int := 0;
BEGIN
  SELECT product_revision_id INTO rev FROM public.orders WHERE id = _order;
  IF EXISTS (SELECT 1 FROM public.order_custom_rules WHERE order_id = _order) THEN
    SELECT coalesce(sum(quantity) FILTER (WHERE feature_type IN ('seo_article','aeo_article','editorial_article')),0),
           coalesce(sum(quantity) FILTER (WHERE feature_type IN ('social_post','linkedin_post','x_post')),0)
      INTO a_total, p_total FROM public.order_custom_rules WHERE order_id = _order;
  ELSE
    SELECT coalesce(sum(quantity) FILTER (WHERE feature_type IN ('seo_article','aeo_article','editorial_article')),0),
           coalesce(sum(quantity) FILTER (WHERE feature_type IN ('social_post','linkedin_post','x_post')),0)
      INTO a_total, p_total FROM public.product_resource_rules WHERE product_revision_id = rev AND active;
  END IF;
  SELECT count(*) FILTER (WHERE kind = 'article'), count(*) FILTER (WHERE kind = 'post') INTO a_used, p_used
    FROM public.brand_studio_quota_uses WHERE order_id = _order;
  RETURN jsonb_build_object('article', jsonb_build_object('total', a_total, 'used', a_used, 'left', greatest(a_total - a_used, 0)),
                            'post', jsonb_build_object('total', p_total, 'used', p_used, 'left', greatest(p_total - p_used, 0)));
END $$;
REVOKE ALL ON FUNCTION public.brand_studio_quota(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.brand_studio_quota(uuid) TO service_role;

-- Claim now reserves one slot atomically (order row locked), so concurrent Generate clicks cannot exceed the quota.
CREATE OR REPLACE FUNCTION public.brand_studio_claim(_item uuid,_user uuid,_request uuid,_revision integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item public.brand_studio_items; q jsonb;
BEGIN
 SELECT * INTO item FROM public.brand_studio_items WHERE id=_item AND user_id=_user FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Item not found'; END IF;
 IF item.request_id=_request THEN RETURN jsonb_build_object('claimed',false,'item',to_jsonb(item)); END IF;
 IF item.status='generating' THEN RETURN jsonb_build_object('claimed',false,'item',to_jsonb(item)); END IF;
 IF item.revision<>_revision THEN RAISE EXCEPTION 'Draft changed; reload before generating'; END IF;
 IF item.kind='suggestion' THEN RAISE EXCEPTION 'Open the article form first'; END IF;
 IF item.order_id IS NOT NULL THEN
  PERFORM 1 FROM public.orders WHERE id=item.order_id FOR UPDATE;
  q := public.brand_studio_quota(item.order_id);
  IF coalesce((q->item.kind->>'left')::int,0) < 1 THEN
   RETURN jsonb_build_object('claimed',false,'quota_exhausted',true,'quota',q,'item',to_jsonb(item));
  END IF;
  INSERT INTO public.brand_studio_quota_uses(order_id,item_id,user_id,request_id,kind) VALUES(item.order_id,item.id,_user,_request,item.kind);
 END IF;
 UPDATE public.brand_studio_items SET status='generating',request_id=_request,error_message=NULL,updated_at=now() WHERE id=_item RETURNING * INTO item;
 RETURN jsonb_build_object('claimed',true,'item',to_jsonb(item));
END; $$;
REVOKE ALL ON FUNCTION public.brand_studio_claim(uuid,uuid,uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.brand_studio_claim(uuid,uuid,uuid,integer) TO service_role;

-- A failed generation gives its slot back; a successful one keeps it.
CREATE OR REPLACE FUNCTION public.brand_studio_finish(_item uuid,_user uuid,_request uuid,_body text,_seo jsonb,_error text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item public.brand_studio_items;
BEGIN
 SELECT * INTO item FROM public.brand_studio_items WHERE id=_item AND user_id=_user FOR UPDATE;
 IF NOT FOUND OR item.request_id IS DISTINCT FROM _request OR item.status<>'generating' THEN RAISE EXCEPTION 'Generation is no longer active'; END IF;
 IF _error IS NOT NULL THEN
  UPDATE public.brand_studio_items SET status='error',error_message=left(_error,1000),updated_at=now() WHERE id=_item RETURNING * INTO item;
  DELETE FROM public.brand_studio_quota_uses WHERE request_id=_request;
 ELSE
  IF length(trim(coalesce(_body,'')))=0 THEN RAISE EXCEPTION 'Empty article'; END IF;
  UPDATE public.brand_studio_items SET versions=CASE WHEN length(body)>0 THEN versions || jsonb_build_array(jsonb_build_object('body',body,'seo',seo,'revision',revision,'saved_at',updated_at)) ELSE versions END,
  body=_body,seo=_seo,status='ready',revision=revision+1,error_message=NULL,updated_at=now() WHERE id=_item RETURNING * INTO item;
 END IF;
 RETURN to_jsonb(item);
END; $$;
REVOKE ALL ON FUNCTION public.brand_studio_finish(uuid,uuid,uuid,text,jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.brand_studio_finish(uuid,uuid,uuid,text,jsonb,text) TO service_role;

-- 2) AI credit holds: the expected charge is reserved under a wallet lock before the model call,
-- so concurrent requests can never spend the same balance; holds expire after 15 minutes.
CREATE TABLE public.ai_credit_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid NOT NULL REFERENCES public.ai_credit_wallets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  action text NOT NULL,
  amount numeric(14,4) NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  released_at timestamptz
);
CREATE INDEX ai_credit_holds_active_idx ON public.ai_credit_holds (wallet_id) WHERE released_at IS NULL;
GRANT ALL ON public.ai_credit_holds TO service_role;
ALTER TABLE public.ai_credit_holds ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ai_credit_hold(_uid uuid, _action text, _amount numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE st jsonb := public.ai_credit_status(_uid); w public.ai_credit_wallets; held numeric; hid uuid;
BEGIN
  IF coalesce((st->>'unlimited')::boolean,false) THEN RETURN jsonb_build_object('ok',true,'hold_id',null); END IF;
  IF nullif(st->>'wallet_id','') IS NULL THEN RETURN jsonb_build_object('ok',false,'credits',st - 'wallet_id','needed',_amount); END IF;
  SELECT * INTO w FROM public.ai_credit_wallets WHERE id = (st->>'wallet_id')::uuid FOR UPDATE;
  SELECT coalesce(sum(amount),0) INTO held FROM public.ai_credit_holds WHERE wallet_id = w.id AND released_at IS NULL AND created_at > now() - interval '15 minutes';
  IF w.granted - w.used - held < _amount THEN RETURN jsonb_build_object('ok',false,'credits',st - 'wallet_id','needed',_amount); END IF;
  INSERT INTO public.ai_credit_holds (wallet_id, user_id, action, amount) VALUES (w.id, _uid, _action, _amount) RETURNING id INTO hid;
  RETURN jsonb_build_object('ok',true,'hold_id',hid);
END $$;

CREATE OR REPLACE FUNCTION public.ai_credit_release(_hold uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  UPDATE public.ai_credit_holds SET released_at = now() WHERE id = _hold AND released_at IS NULL;
$$;
REVOKE ALL ON FUNCTION public.ai_credit_hold(uuid, text, numeric) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ai_credit_release(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_hold(uuid, text, numeric) TO service_role;
GRANT EXECUTE ON FUNCTION public.ai_credit_release(uuid) TO service_role;