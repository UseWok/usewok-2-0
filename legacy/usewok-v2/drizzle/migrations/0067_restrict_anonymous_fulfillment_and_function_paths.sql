REVOKE EXECUTE ON FUNCTION public.sync_order_deliverables(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.sync_order_deliverables(uuid) TO authenticated,service_role;
ALTER FUNCTION public.touch_updated_at() SET search_path=public;
ALTER FUNCTION public.guard_delivery_item() SET search_path=public;
ALTER FUNCTION public.region_matches(text,text) SET search_path=public;