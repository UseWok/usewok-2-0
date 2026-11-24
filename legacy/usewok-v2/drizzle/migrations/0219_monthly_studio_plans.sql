-- Monthly self-serve plans (Starter / Growth / Scale). Brand Studio slots renew every billing period;
-- the plans never create operator work, directory submissions or agent dispatches.
CREATE OR REPLACE FUNCTION public.is_studio_plan_order(_order uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.orders o JOIN public.products p ON p.id = o.product_id
                  WHERE o.id = _order AND p.code IN ('plan_starter','plan_growth','plan_scale'));
$$;
REVOKE ALL ON FUNCTION public.is_studio_plan_order(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_studio_plan_order(uuid) TO authenticated, service_role;

DO $$
DECLARE p record; pid uuid; rid uuid;
BEGIN
  FOR p IN SELECT * FROM (VALUES
    ('plan_starter','Starter','usewok_monthly_49',15,5),
    ('plan_growth','Growth','usewok_monthly_89',30,15),
    ('plan_scale','Scale','usewok_monthly_169',60,30)) AS t(code,name,price,articles,posts)
  LOOP
    IF EXISTS (SELECT 1 FROM public.products WHERE code = p.code) THEN CONTINUE; END IF;
    INSERT INTO public.products(code, name, type, active, default_duration_days, stripe_price_id, description)
      VALUES (p.code, p.name, 'subscription', true, 30, p.price, 'Monthly plan')
      RETURNING id INTO pid;
    INSERT INTO public.product_revisions(product_id, revision_number, configuration_snapshot, active)
      VALUES (pid, 1, jsonb_build_object('code', p.code, 'name', p.name, 'type', 'subscription', 'duration_days', 30, 'stripe_price_id', p.price,
        'rules', jsonb_build_array(jsonb_build_object('feature_type','studio_article','quantity',p.articles), jsonb_build_object('feature_type','studio_post','quantity',p.posts))), true)
      RETURNING id INTO rid;
    INSERT INTO public.product_resource_rules(product_revision_id, quantity, sort_order, required, audience_condition, feature_type, active)
      VALUES (rid, p.articles, 0, true, 'both', 'studio_article', true), (rid, p.posts, 1, true, 'both', 'studio_post', true);
  END LOOP;
END $$;

-- Slots: plan orders count only the uses of the current billing period.
CREATE OR REPLACE FUNCTION public.brand_studio_quota(_order uuid)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE rev uuid; sub_id text; since timestamptz; a_total int := 0; p_total int := 0; a_used int := 0; p_used int := 0; a_bonus int := 0; p_bonus int := 0;
BEGIN
  SELECT product_revision_id, stripe_subscription_id INTO rev, sub_id FROM public.orders WHERE id = _order;
  IF sub_id IS NOT NULL AND public.is_studio_plan_order(_order) THEN
    SELECT current_period_start INTO since FROM public.subscriptions WHERE stripe_subscription_id = sub_id;
  END IF;
  IF EXISTS (SELECT 1 FROM public.order_custom_rules WHERE order_id = _order) THEN
    SELECT coalesce(sum(quantity) FILTER (WHERE feature_type IN ('seo_article','aeo_article','editorial_article','studio_article')),0),
           coalesce(sum(quantity) FILTER (WHERE feature_type IN ('social_post','linkedin_post','x_post','studio_post')),0)
      INTO a_total, p_total FROM public.order_custom_rules WHERE order_id = _order;
  ELSE
    SELECT coalesce(sum(quantity) FILTER (WHERE feature_type IN ('seo_article','aeo_article','editorial_article','studio_article')),0),
           coalesce(sum(quantity) FILTER (WHERE feature_type IN ('social_post','linkedin_post','x_post','studio_post')),0)
      INTO a_total, p_total FROM public.product_resource_rules WHERE product_revision_id = rev AND active;
  END IF;
  SELECT coalesce(article_bonus,0), coalesce(post_bonus,0) INTO a_bonus, p_bonus FROM public.brand_studio_quota_adjustments WHERE order_id = _order;
  a_total := greatest(a_total + coalesce(a_bonus,0), 0); p_total := greatest(p_total + coalesce(p_bonus,0), 0);
  SELECT count(*) FILTER (WHERE kind = 'article'), count(*) FILTER (WHERE kind = 'post') INTO a_used, p_used
    FROM public.brand_studio_quota_uses WHERE order_id = _order AND (since IS NULL OR created_at >= since);
  RETURN jsonb_build_object('article', jsonb_build_object('total', a_total, 'used', a_used, 'left', greatest(a_total - a_used, 0)),
                            'post', jsonb_build_object('total', p_total, 'used', p_used, 'left', greatest(p_total - p_used, 0)),
                            'renews_at', CASE WHEN since IS NULL THEN NULL ELSE (SELECT current_period_end FROM public.subscriptions WHERE stripe_subscription_id = sub_id) END);
END $function$;

-- Competitors followed: Starter 1, Growth 3, Scale 10.
CREATE OR REPLACE FUNCTION public.campaign_competitor_limit(_order_id uuid)
 RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN _order_id IS NULL THEN 1
    ELSE COALESCE((
      SELECT CASE p.code WHEN 'growth' THEN 5 WHEN 'allin' THEN 5 WHEN 'bundle' THEN 10
        WHEN 'plan_starter' THEN 1 WHEN 'plan_growth' THEN 3 WHEN 'plan_scale' THEN 10 ELSE 3 END
      FROM public.orders o LEFT JOIN public.products p ON p.id = o.product_id
      WHERE o.id = _order_id
    ), 3)
  END
$function$;

-- Plans are self-serve: no standard directory list, no agent outbox.
DO $$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.ensure_standard_directories'::regproc);
  IF position('is_studio_plan_order' IN d) = 0 THEN
    d := replace(d, 'IF NOT FOUND OR ids IS NULL THEN RETURN', 'IF NOT FOUND OR ids IS NULL OR public.is_studio_plan_order(o.id) THEN RETURN');
    EXECUTE d;
  END IF;
  d := pg_get_functiondef('public.automation_order_eligible'::regproc);
  IF position('is_studio_plan_order' IN d) = 0 THEN
    d := replace(d, 'o.status=''paid'' AND o.archived_at IS NULL', 'o.status=''paid'' AND NOT public.is_studio_plan_order(o.id) AND o.archived_at IS NULL');
    EXECUTE d;
  END IF;
END $$;
