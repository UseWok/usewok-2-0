-- Owner-scoped read of the plan's article/post slots for the website menu (never AI credits).
CREATE OR REPLACE FUNCTION public.my_studio_quota(_order uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NULL; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.orders o WHERE o.id = _order AND (o.customer_id = auth.uid() OR public.is_staff(auth.uid()))) THEN RETURN NULL; END IF;
  RETURN public.brand_studio_quota(_order);
END $$;
REVOKE ALL ON FUNCTION public.my_studio_quota(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_studio_quota(uuid) TO authenticated, service_role;