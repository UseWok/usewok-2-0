CREATE OR REPLACE FUNCTION public.followup_reminder_board()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rows jsonb;
  today date := (now() AT TIME ZONE 'Europe/Paris')::date;
BEGIN
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'order_id', o.id,
    'company', coalesce(g.name, o.metadata->>'brand', o.customer_email),
    'email', o.customer_email,
    'followup', to_jsonb(f) || jsonb_build_object(
      'current_day', greatest(0, coalesce(f.paused_on, today) - f.anchor_date),
      'steps', coalesce((SELECT jsonb_agg(to_jsonb(s) ORDER BY s.day) FROM public.client_followup_steps s WHERE s.order_id = o.id), '[]'::jsonb),
      'evidence', public.client_followup_evidence(o.id),
      'all_verified', coalesce(f.verified_snapshot = public.client_followup_evidence(o.id)->>'snapshot' AND (public.client_followup_evidence(o.id)->>'all_live')::boolean, false)
    )
  )), '[]'::jsonb) INTO rows
  FROM (
    SELECT * FROM public.orders
    WHERE status = 'paid' AND environment = 'live' AND archived_at IS NULL AND parent_order_id IS NULL
      AND NOT coalesce((metadata->>'simulation')::boolean, false)
    ORDER BY purchased_at DESC LIMIT 200
  ) o
  JOIN public.products p ON p.id = o.product_id AND p.code = 'growth'
  LEFT JOIN public.organizations g ON g.id = o.organization_id
  JOIN public.client_followups f ON f.order_id = o.id AND f.enabled;
  RETURN rows;
END
$$;
REVOKE ALL ON FUNCTION public.followup_reminder_board() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.followup_reminder_board() TO service_role;