
-- Admin-only, audited hard stop for one workspace: cuts automation, work and follow-ups.
CREATE OR REPLACE FUNCTION public.admin_delete_workspace(_order_id uuid, _note text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  o record;
  cut_items int := 0;
  cut_content int := 0;
  cut_jobs int := 0;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF coalesce(trim(_note), '') = '' THEN RAISE EXCEPTION 'An admin note is required'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown order'; END IF;

  UPDATE public.orders
  SET archived_at = coalesce(archived_at, now()), fulfillment_status = 'paused', admin_note = left(_note, 2000)
  WHERE id = _order_id;

  UPDATE public.order_delivery_items
  SET status = 'cancelled', updated_at = now()
  WHERE order_id = _order_id AND status NOT IN ('delivered', 'verified', 'cancelled');
  GET DIAGNOSTICS cut_items = ROW_COUNT;

  UPDATE public.deliverables
  SET status = 'cancelled', updated_at = now()
  WHERE workspace_id = _order_id AND status NOT IN ('published', 'live', 'cancelled');
  GET DIAGNOSTICS cut_content = ROW_COUNT;

  UPDATE public.campaign_automation_jobs
  SET status = 'cancelled', updated_at = now()
  WHERE workspace_id = _order_id AND status NOT IN ('done', 'cancelled', 'failed');
  GET DIAGNOSTICS cut_jobs = ROW_COUNT;

  UPDATE public.client_followups
  SET paused = true, updated_at = now()
  WHERE order_id = _order_id;

  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
  VALUES (auth.uid(), 'admin', 'workspace_deleted', 'orders', _order_id::text,
    jsonb_build_object('status', o.status, 'fulfillment_status', o.fulfillment_status, 'archived_at', o.archived_at),
    jsonb_build_object('archived', true, 'cancelled_items', cut_items, 'cancelled_content', cut_content, 'cancelled_jobs', cut_jobs, 'admin_note', _note));

  RETURN jsonb_build_object('ok', true, 'cancelled_items', cut_items, 'cancelled_content', cut_content, 'cancelled_jobs', cut_jobs);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_workspace(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_workspace(uuid, text) TO authenticated;

-- Admin-only, audited full account deletion: cuts every workspace, then schedules the
-- 30-day grace purge already handled by the account-purge job.
CREATE OR REPLACE FUNCTION public.admin_delete_account(_user_id uuid, _note text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p record;
  o record;
  workspaces int := 0;
  grace timestamptz := now() + interval '30 days';
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF coalesce(trim(_note), '') = '' THEN RAISE EXCEPTION 'An admin note is required'; END IF;
  IF _user_id = auth.uid() THEN RAISE EXCEPTION 'You cannot delete your own account from here'; END IF;
  IF public.is_staff(_user_id) THEN RAISE EXCEPTION 'Staff accounts cannot be deleted from here'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id = _user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown account'; END IF;

  FOR o IN SELECT id FROM public.orders WHERE customer_id = _user_id AND archived_at IS NULL LOOP
    PERFORM public.admin_delete_workspace(o.id, _note);
    workspaces := workspaces + 1;
  END LOOP;

  UPDATE public.profiles SET deletion_scheduled_for = grace WHERE id = _user_id;

  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
  VALUES (auth.uid(), 'admin', 'account_deletion_scheduled', 'profiles', _user_id::text,
    jsonb_build_object('email', p.email),
    jsonb_build_object('deletion_scheduled_for', grace, 'workspaces_cut', workspaces, 'admin_note', _note));

  RETURN jsonb_build_object('ok', true, 'workspaces_cut', workspaces, 'deletion_scheduled_for', grace);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_account(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_account(uuid, text) TO authenticated;
