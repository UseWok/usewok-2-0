CREATE OR REPLACE FUNCTION public.is_assigned_order_operator(_order_id uuid, _uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.order_delivery_items i
    WHERE i.order_id = _order_id
      AND i.operator_id = _uid
  );
$$;

REVOKE ALL ON FUNCTION public.is_assigned_order_operator(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_assigned_order_operator(uuid, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Operator reads assigned orders" ON public.orders;
CREATE POLICY "Operator reads assigned orders"
ON public.orders
FOR SELECT
TO authenticated
USING (
  public.is_operator(auth.uid())
  AND public.is_assigned_order_operator(id, auth.uid())
);