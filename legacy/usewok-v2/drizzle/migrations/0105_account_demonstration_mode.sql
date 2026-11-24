CREATE TABLE public.account_demo_settings (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 enabled boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now(),
 updated_by uuid
);
GRANT SELECT ON public.account_demo_settings TO authenticated;
GRANT ALL ON public.account_demo_settings TO service_role;
ALTER TABLE public.account_demo_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY demo_settings_read ON public.account_demo_settings FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE OR REPLACE FUNCTION public.admin_set_demo_mode(_user_id uuid, _enabled boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE prior boolean;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF _enabled IS NULL OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=_user_id) THEN RAISE EXCEPTION 'Unknown account'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('demo:'||_user_id::text,0));
 SELECT enabled INTO prior FROM public.account_demo_settings WHERE user_id=_user_id;
 INSERT INTO public.account_demo_settings(user_id,enabled,updated_by) VALUES(_user_id,_enabled,auth.uid()) ON CONFLICT(user_id) DO UPDATE SET enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now();
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'user','account.demo_mode','profile',_user_id,jsonb_build_object('enabled',coalesce(prior,false)),jsonb_build_object('enabled',_enabled));
 RETURN jsonb_build_object('enabled',_enabled);
END $$;
REVOKE ALL ON FUNCTION public.admin_set_demo_mode(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_set_demo_mode(uuid,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.guard_demo_payout() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NOT NULL AND EXISTS(SELECT 1 FROM public.account_demo_settings WHERE user_id=auth.uid() AND enabled) THEN RAISE EXCEPTION 'Real payouts are unavailable in demonstration mode'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_demo_payout() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER demo_payout_guard BEFORE INSERT ON public.referral_payouts FOR EACH ROW EXECUTE FUNCTION public.guard_demo_payout();