CREATE OR REPLACE FUNCTION public.delete_owned_workspace(_order_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Owned workspace required'; END IF;
 IF EXISTS(SELECT 1 FROM public.subscriptions WHERE parent_order_id=_order_id AND status IN ('active','trialing','past_due')) THEN RAISE EXCEPTION 'Cancel the workspace subscription in Billing before deleting it'; END IF;
 UPDATE public.orders SET archived_at=now(),fulfillment_status='paused' WHERE id=_order_id;
 UPDATE public.order_delivery_items SET status='cancelled',updated_at=now() WHERE order_id=_order_id AND status NOT IN ('delivered','verified','submitted','cancelled');
 UPDATE public.deliverables SET status='cancelled',updated_at=now() WHERE workspace_id=_order_id AND status NOT IN ('published','live','cancelled');
 UPDATE public.campaign_automation_jobs SET status='failed',lease_id=NULL,lease_until=NULL,last_error='Workspace removed by owner' WHERE workspace_id=_order_id AND status NOT IN ('delivered','failed');
 UPDATE public.client_directory_jobs SET status='failed',error_message='Workspace removed by owner',updated_at=now() WHERE order_id=_order_id AND status<>'published';
 UPDATE public.client_followups SET paused=true,updated_at=now() WHERE order_id=_order_id;
 UPDATE public.profiles SET last_workspace_id=NULL WHERE id=auth.uid() AND last_workspace_id=_order_id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(auth.uid(),'user','workspace_removed','orders',_order_id::text,jsonb_build_object('archived',true,'automation_stopped',true));
 RETURN jsonb_build_object('ok',true,'workspace_id',_order_id);
END $$;
REVOKE ALL ON FUNCTION public.delete_owned_workspace(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.delete_owned_workspace(uuid) TO authenticated;