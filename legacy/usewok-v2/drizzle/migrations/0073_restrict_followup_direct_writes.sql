REVOKE ALL ON public.client_followups FROM anon,authenticated;
REVOKE ALL ON public.client_followup_steps FROM anon,authenticated;
GRANT SELECT ON public.client_followups,public.client_followup_steps TO authenticated;
GRANT ALL ON public.client_followups,public.client_followup_steps TO service_role;