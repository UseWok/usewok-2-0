CREATE TABLE public.brand_studio_quota_adjustments (
  order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  article_bonus integer NOT NULL DEFAULT 0,
  post_bonus integer NOT NULL DEFAULT 0,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.brand_studio_quota_adjustments TO service_role;
ALTER TABLE public.brand_studio_quota_adjustments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read quota adjustments" ON public.brand_studio_quota_adjustments FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
GRANT SELECT ON public.brand_studio_quota_adjustments TO authenticated;

CREATE OR REPLACE FUNCTION public.brand_studio_quota(_order uuid)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE rev uuid; a_total int := 0; p_total int := 0; a_used int := 0; p_used int := 0; a_bonus int := 0; p_bonus int := 0;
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
  SELECT coalesce(article_bonus,0), coalesce(post_bonus,0) INTO a_bonus, p_bonus FROM public.brand_studio_quota_adjustments WHERE order_id = _order;
  a_total := greatest(a_total + coalesce(a_bonus,0), 0); p_total := greatest(p_total + coalesce(p_bonus,0), 0);
  SELECT count(*) FILTER (WHERE kind = 'article'), count(*) FILTER (WHERE kind = 'post') INTO a_used, p_used
    FROM public.brand_studio_quota_uses WHERE order_id = _order;
  RETURN jsonb_build_object('article', jsonb_build_object('total', a_total, 'used', a_used, 'left', greatest(a_total - a_used, 0)),
                            'post', jsonb_build_object('total', p_total, 'used', p_used, 'left', greatest(p_total - p_used, 0)));
END $function$;

CREATE OR REPLACE FUNCTION public.admin_studio_quotas(_users uuid[])
 RETURNS TABLE(user_id uuid, order_id uuid, article_left integer, post_left integer)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  RETURN QUERY
  SELECT o.customer_id, o.id, (q->'article'->>'left')::int, (q->'post'->>'left')::int
  FROM (SELECT DISTINCT ON (customer_id) id, customer_id FROM public.orders
        WHERE customer_id = ANY(_users) AND status = 'paid' AND archived_at IS NULL
        ORDER BY customer_id, purchased_at DESC NULLS LAST, created_at DESC) o
  CROSS JOIN LATERAL public.brand_studio_quota(o.id) q;
END $function$;

CREATE OR REPLACE FUNCTION public.admin_set_studio_quota(_order uuid, _kind text, _left integer)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE q jsonb; cur int; used int; total int; delta int; before_left int;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF _kind NOT IN ('article','post') THEN RAISE EXCEPTION 'Choose articles or posts'; END IF;
  IF _left IS NULL OR _left < 0 OR _left > 10000 THEN RAISE EXCEPTION 'Enter a number between 0 and 10,000'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.orders WHERE id = _order) THEN RAISE EXCEPTION 'Workspace not found'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('studio-quota:' || _order::text));
  INSERT INTO public.brand_studio_quota_adjustments(order_id) VALUES (_order) ON CONFLICT (order_id) DO NOTHING;
  q := public.brand_studio_quota(_order);
  used := (q->_kind->>'used')::int; total := (q->_kind->>'total')::int; before_left := (q->_kind->>'left')::int;
  delta := (used + _left) - total;
  IF _kind = 'article' THEN
    UPDATE public.brand_studio_quota_adjustments SET article_bonus = article_bonus + delta, updated_by = auth.uid(), updated_at = now() WHERE order_id = _order;
  ELSE
    UPDATE public.brand_studio_quota_adjustments SET post_bonus = post_bonus + delta, updated_by = auth.uid(), updated_at = now() WHERE order_id = _order;
  END IF;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
    VALUES (auth.uid(), 'user', 'admin_set_studio_quota', 'orders', _order::text,
      jsonb_build_object('kind', _kind, 'left', before_left), jsonb_build_object('kind', _kind, 'left', _left));
  RETURN jsonb_build_object('kind', _kind, 'left', (public.brand_studio_quota(_order)->_kind->>'left')::int);
END $function$;

REVOKE ALL ON FUNCTION public.admin_studio_quotas(uuid[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_set_studio_quota(uuid, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_studio_quotas(uuid[]) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_set_studio_quota(uuid, text, integer) TO authenticated, service_role;