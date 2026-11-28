-- Daily usage caps for public (pre-sign-in) tools that fetch websites or call paid AI.
CREATE TABLE public.public_tool_usage (
  bucket text NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  uses integer NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, day)
);
GRANT ALL ON public.public_tool_usage TO service_role;
ALTER TABLE public.public_tool_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.claim_public_tool_use(_bucket text, _limit integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE used integer;
BEGIN
  IF _bucket IS NULL OR length(_bucket) > 200 OR _limit IS NULL OR _limit < 1 THEN RETURN false; END IF;
  INSERT INTO public.public_tool_usage AS u (bucket, day, uses)
  VALUES (_bucket, (now() AT TIME ZONE 'utc')::date, 1)
  ON CONFLICT (bucket, day) DO UPDATE SET uses = u.uses + 1
  WHERE u.uses < _limit
  RETURNING uses INTO used;
  DELETE FROM public.public_tool_usage WHERE day < (now() AT TIME ZONE 'utc')::date - 7;
  RETURN used IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.claim_public_tool_use(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_public_tool_use(text, integer) TO service_role;

-- Retired / excluded blog addresses: no blanket table reads; the static build reads
-- only host + path through one narrow function.
DROP POLICY IF EXISTS "Retired public URL identities readable" ON public.blog_retired_urls;
DROP POLICY IF EXISTS "Public excluded URL identities" ON public.blog_search_exclusions;
REVOKE SELECT ON public.blog_retired_urls FROM anon, authenticated;
REVOKE SELECT ON public.blog_search_exclusions FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.unavailable_blog_url_identities(_source text)
RETURNS TABLE(host text, path text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.host, r.path FROM public.blog_retired_urls r WHERE _source = 'blog_retired_urls'
  UNION ALL
  SELECT e.host, e.path FROM public.blog_search_exclusions e WHERE _source = 'blog_search_exclusions'
$$;
REVOKE ALL ON FUNCTION public.unavailable_blog_url_identities(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.unavailable_blog_url_identities(text) TO anon, authenticated, service_role;