ALTER TABLE public.products ADD COLUMN IF NOT EXISTS internal_name text;

CREATE OR REPLACE FUNCTION public.plan_order(_order_id uuid, _revision_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(idx integer, rule_id uuid, delivery_resource_id uuid, title text, description text, resource_snapshot jsonb, scheduled_for timestamp with time zone)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o record; rev uuid; aud text := 'unknown'; nets text[] := '{}'; dur integer; st timestamptz;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RETURN; END IF;
  rev := coalesce(_revision_id, o.product_revision_id);
  IF o.organization_id IS NOT NULL THEN SELECT audience_type, selected_social_networks INTO aud, nets FROM public.organizations WHERE id = o.organization_id; END IF;
  SELECT coalesce((configuration_snapshot->>'duration_days')::int, 7) INTO dur FROM public.product_revisions WHERE id = rev;
  IF o.starts_at IS NOT NULL AND o.ends_at IS NOT NULL THEN dur := greatest(1, ceil(extract(epoch FROM (o.ends_at - o.starts_at)) / 86400.0)::int); END IF;
  st := date_trunc('day', coalesce(o.starts_at, o.purchased_at, now()));
  RETURN QUERY WITH expanded AS (
    SELECT r.id AS rid, r.sort_order, g AS copy, d.id AS did,
      coalesce(nullif(r.task_title_override,''), nullif(d.default_task_title,''), d.name, 'Internal task') AS t,
      coalesce(nullif(r.task_description_override,''), d.default_task_description) AS ds,
      CASE WHEN d.id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('name', d.name, 'type', d.resource_type, 'url', d.destination_url, 'audience_fit', d.audience_fit, 'network', d.supported_network) END AS snap
    FROM public.product_resource_rules r LEFT JOIN public.delivery_resources d ON d.id = r.delivery_resource_id
    CROSS JOIN LATERAL generate_series(1, r.quantity) g
    WHERE r.product_revision_id = rev AND r.active AND (d.id IS NULL OR (d.active AND d.quality_status = 'approved'))
      AND (r.audience_condition = 'both' OR r.audience_condition = aud OR aud = 'mixed')
      AND (d.id IS NULL OR d.audience_fit = 'both' OR d.audience_fit = aud OR aud = 'mixed')
      AND (r.social_network_condition IS NULL OR r.social_network_condition = ANY(nets))
  ),
  -- Interleave copies of every rule (round-robin) so one type never lands in a block.
  ordered AS (SELECT e.*, row_number() OVER (ORDER BY (e.copy - 1)::numeric / greatest(1, count(*) OVER (PARTITION BY e.rid)), e.sort_order, e.rid) AS rn FROM expanded e),
  numbered AS (SELECT x.*, (x.rn - 1)::int AS i, count(*) OVER ()::int AS total FROM ordered x),
  dayed AS (SELECT n.*, CASE WHEN n.total <= 1 THEN 0 ELSE floor(n.i * dur::numeric / n.total)::int END AS dn FROM numbered n),
  slotted AS (SELECT d.*, row_number() OVER (PARTITION BY d.dn ORDER BY d.i) AS k, count(*) OVER (PARTITION BY d.dn) AS per_day FROM dayed d)
  -- Within each day, spread items evenly across 09:00–18:00 with a small deterministic offset.
  SELECT s.i, s.rid, s.did, s.t, s.ds, s.snap,
    st + make_interval(days => s.dn, mins => (540 + floor((s.k - 0.5) * 540.0 / s.per_day) + (abs(hashtext(s.rid::text || s.copy::text)) % 17) - 8)::int)
  FROM slotted s ORDER BY s.i;
END $function$;