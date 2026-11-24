ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_workspace_id uuid;
CREATE OR REPLACE FUNCTION public.remember_owned_workspace(_order_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status IN ('paid','cancelled','refunded') AND archived_at IS NULL) THEN RAISE EXCEPTION 'Owned workspace required'; END IF;
 UPDATE public.profiles SET last_workspace_id=_order_id WHERE id=auth.uid(); RETURN true; END $$;
REVOKE ALL ON FUNCTION public.remember_owned_workspace(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.remember_owned_workspace(uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.resolve_account_stage() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); o record; s record; remembered uuid;
BEGIN
 IF uid IS NULL THEN RETURN jsonb_build_object('stage','anonymous','path','/'); END IF;
 SELECT last_workspace_id INTO remembered FROM public.profiles WHERE id=uid;
 SELECT id,fulfillment_status INTO o FROM public.orders WHERE customer_id=uid AND status='paid' AND archived_at IS NULL ORDER BY (id=remembered) DESC NULLS LAST, created_at DESC LIMIT 1;
 IF FOUND THEN RETURN jsonb_build_object('stage',CASE WHEN o.fulfillment_status='completed' THEN 'completed_workspace' ELSE 'active_workspace' END,'path','/app','order_id',o.id,'last_workspace_id',CASE WHEN o.id=remembered THEN o.id ELSE NULL END); END IF;
 SELECT * INTO s FROM public.onboarding_sessions WHERE user_id=uid;
 IF NOT FOUND THEN RETURN jsonb_build_object('stage','new','path','/app'); END IF;
 IF s.completed_at IS NOT NULL OR s.phase IN ('results','recommendation') THEN RETURN jsonb_build_object('stage','results_ready','path','/app','step',s.current_step,'answers',s.answers,'phase',s.phase); END IF;
 RETURN jsonb_build_object('stage','onboarding','path','/onboarding','step',s.current_step,'answers',s.answers,'phase',s.phase);
END $$;
CREATE OR REPLACE FUNCTION public.admin_delete_workspace(_order_id uuid,_note text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; cut_items int:=0; cut_content int:=0; cut_jobs int:=0;
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF coalesce(trim(_note),'')='' THEN RAISE EXCEPTION 'An admin note is required'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Unknown order'; END IF;
 UPDATE public.orders SET archived_at=coalesce(archived_at,now()),fulfillment_status='paused',admin_note=left(_note,2000) WHERE id=_order_id;
 UPDATE public.order_delivery_items SET status='cancelled',updated_at=now() WHERE order_id=_order_id AND status NOT IN ('delivered','verified','submitted','cancelled'); GET DIAGNOSTICS cut_items=ROW_COUNT;
 UPDATE public.deliverables SET status='cancelled',updated_at=now() WHERE workspace_id=_order_id AND status NOT IN ('published','live','cancelled'); GET DIAGNOSTICS cut_content=ROW_COUNT;
 UPDATE public.campaign_automation_jobs SET status='failed',lease_id=NULL,lease_until=NULL,last_error='Workspace archived by administrator' WHERE workspace_id=_order_id AND status NOT IN ('delivered','failed'); GET DIAGNOSTICS cut_jobs=ROW_COUNT;
 UPDATE public.client_directory_jobs SET status='failed',error_message='Workspace archived by administrator',updated_at=now() WHERE order_id=_order_id AND status<>'published';
 UPDATE public.client_followups SET paused=true,updated_at=now() WHERE order_id=_order_id;
 UPDATE public.profiles SET last_workspace_id=NULL WHERE id=o.customer_id AND last_workspace_id=_order_id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'admin','workspace_deleted','orders',_order_id::text,jsonb_build_object('status',o.status,'fulfillment_status',o.fulfillment_status,'archived_at',o.archived_at),jsonb_build_object('archived',true,'cancelled_items',cut_items,'cancelled_content',cut_content,'cancelled_jobs',cut_jobs,'admin_note',_note));
 RETURN jsonb_build_object('ok',true,'cancelled_items',cut_items,'cancelled_content',cut_content,'cancelled_jobs',cut_jobs);
END $$;
REVOKE ALL ON FUNCTION public.admin_delete_workspace(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_workspace(uuid,text) TO authenticated;
