CREATE TABLE public.visibility_session_locks (
  order_id uuid PRIMARY KEY,
  started_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.visibility_session_locks TO service_role;
ALTER TABLE public.visibility_session_locks ENABLE ROW LEVEL SECURITY;

-- One plan prompt session per workspace at a time; a stale lock (crashed run) frees itself after 15 minutes.
CREATE OR REPLACE FUNCTION public.claim_visibility_session(_order uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE ok boolean;
BEGIN
  INSERT INTO public.visibility_session_locks(order_id, started_at) VALUES (_order, now())
  ON CONFLICT (order_id) DO UPDATE SET started_at = now()
    WHERE visibility_session_locks.started_at < now() - interval '15 minutes'
  RETURNING true INTO ok;
  RETURN coalesce(ok, false);
END $$;
REVOKE ALL ON FUNCTION public.claim_visibility_session(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_visibility_session(uuid) TO service_role;