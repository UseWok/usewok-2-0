CREATE OR REPLACE FUNCTION public.claim_style_preview(_scope text, _user uuid, _period text, _purpose text, _prompt text, _limit int)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _used int;
  _id uuid;
BEGIN
  -- One lock per website+month so concurrent requests can never exceed the monthly cap.
  PERFORM pg_advisory_xact_lock(hashtext('style_preview:' || _scope || ':' || _period));
  SELECT count(*) INTO _used FROM public.studio_style_previews WHERE scope_key = _scope AND period = _period;
  IF _used >= _limit THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.studio_style_previews (scope_key, user_id, period, purpose, prompt)
  VALUES (_scope, _user, _period, _purpose, left(coalesce(_prompt, ''), 1000))
  RETURNING id INTO _id;
  RETURN _id;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_style_preview(text, uuid, text, text, text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_style_preview(text, uuid, text, text, text, int) TO service_role;