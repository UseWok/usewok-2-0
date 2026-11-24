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
 UPDATE public.client_followups SET enabled=false,paused_on=coalesce(paused_on,current_date),updated_at=now() WHERE order_id=_order_id;
 UPDATE public.profiles SET last_workspace_id=NULL WHERE id=o.customer_id AND last_workspace_id=_order_id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'admin','workspace_deleted','orders',_order_id::text,jsonb_build_object('status',o.status,'fulfillment_status',o.fulfillment_status,'archived_at',o.archived_at),jsonb_build_object('archived',true,'cancelled_items',cut_items,'cancelled_content',cut_content,'cancelled_jobs',cut_jobs,'admin_note',_note));
 RETURN jsonb_build_object('ok',true,'cancelled_items',cut_items,'cancelled_content',cut_content,'cancelled_jobs',cut_jobs);
END $$;
CREATE OR REPLACE FUNCTION public.delete_owned_workspace(_order_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Owned workspace required'; END IF;
 IF EXISTS(SELECT 1 FROM public.subscriptions WHERE user_id=auth.uid() AND stripe_subscription_id IN (SELECT stripe_subscription_id FROM public.orders WHERE id=_order_id OR parent_order_id=_order_id) AND status IN ('active','trialing','past_due')) THEN RAISE EXCEPTION 'Cancel the workspace subscription in Billing before deleting it'; END IF;
 UPDATE public.orders SET archived_at=now(),fulfillment_status='paused' WHERE id=_order_id;
 UPDATE public.order_delivery_items SET status='cancelled',updated_at=now() WHERE order_id=_order_id AND status NOT IN ('delivered','verified','submitted','cancelled');
 UPDATE public.deliverables SET status='cancelled',updated_at=now() WHERE workspace_id=_order_id AND status NOT IN ('published','live','cancelled');
 UPDATE public.campaign_automation_jobs SET status='failed',lease_id=NULL,lease_until=NULL,last_error='Workspace removed by owner' WHERE workspace_id=_order_id AND status NOT IN ('delivered','failed');
 UPDATE public.client_directory_jobs SET status='failed',error_message='Workspace removed by owner',updated_at=now() WHERE order_id=_order_id AND status<>'published';
 UPDATE public.client_followups SET enabled=false,paused_on=coalesce(paused_on,current_date),updated_at=now() WHERE order_id=_order_id;
 UPDATE public.profiles SET last_workspace_id=NULL WHERE id=auth.uid() AND last_workspace_id=_order_id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(auth.uid(),'user','workspace_removed','orders',_order_id::text,jsonb_build_object('archived',true,'automation_stopped',true));
 RETURN jsonb_build_object('ok',true,'workspace_id',_order_id);
END $$;