CREATE OR REPLACE FUNCTION public.start_due_work(_order_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c int; c2 int;
BEGIN
  UPDATE public.order_delivery_items i SET status = 'in_progress', processing_started_at = now(), workflow_started_at = now(),
    phase = public.workflow_first(CASE WHEN i.resource_snapshot->>'type' = 'backlink' THEN 'authority' ELSE 'placement' END), phase_changed_at = now()
  WHERE i.status IN ('scheduled','ready') AND i.scheduled_for <= now() AND (_order_id IS NULL OR i.order_id = _order_id) AND public.order_work_open_v2(i.order_id);
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.deliverables d SET status = 'preparing', processing_started_at = coalesce(d.processing_started_at, now()), workflow_started_at = now(),
    phase = public.workflow_first(public.workflow_kind(d.category, d.type)), phase_changed_at = now()
  WHERE d.status = 'planned' AND d.planned_at IS NOT NULL AND d.planned_at <= now() AND (_order_id IS NULL OR d.workspace_id = _order_id) AND public.order_work_open_v2(d.workspace_id);
  GET DIAGNOSTICS c2 = ROW_COUNT;
  RETURN c + c2;
END $$;