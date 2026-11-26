CREATE OR REPLACE FUNCTION public.close_owned_workspace(owner_id uuid, workspace uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
IF NOT EXISTS (SELECT 1 FROM public.organizations WHERE id=workspace AND customer_owner_id=owner_id AND active) THEN RAISE EXCEPTION 'Workspace not owned'; END IF;
UPDATE public.organizations SET active=false, archived_at=now(), questionnaire_answers='{}'::jsonb, internal_notes=NULL WHERE id=workspace AND customer_owner_id=owner_id;
UPDATE public.orders SET ends_at=LEAST(COALESCE(ends_at,now()),now()), fulfillment_status='completed', updated_at=now() WHERE customer_id=owner_id AND organization_id=workspace;
END $$;
REVOKE ALL ON FUNCTION public.close_owned_workspace(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.close_owned_workspace(uuid,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.close_owned_account(owner_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN
UPDATE public.profiles SET active=false WHERE id=owner_id;
UPDATE public.organizations SET active=false, archived_at=now(), questionnaire_answers='{}'::jsonb, internal_notes=NULL WHERE customer_owner_id=owner_id;
UPDATE public.orders SET ends_at=LEAST(COALESCE(ends_at,now()),now()), fulfillment_status='completed', updated_at=now() WHERE customer_id=owner_id;
UPDATE public.subscriptions SET status='canceled', canceled_at=now(), current_period_end=now(), updated_at=now() WHERE user_id=owner_id AND status IN ('active','trialing','past_due','incomplete');
UPDATE public.support_threads SET email_due_at=NULL WHERE user_id=owner_id;
END $$;
REVOKE ALL ON FUNCTION public.close_owned_account(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.close_owned_account(uuid) TO service_role;