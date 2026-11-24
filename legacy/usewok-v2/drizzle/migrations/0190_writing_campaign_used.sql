-- Counts one successful Brand Studio generation against its campaign (server only).
CREATE OR REPLACE FUNCTION public.writing_campaign_used(_id uuid, _kind text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.writing_campaigns
     SET articles_count = articles_count + CASE WHEN _kind = 'post' THEN 0 ELSE 1 END,
         posts_count = posts_count + CASE WHEN _kind = 'post' THEN 1 ELSE 0 END,
         last_used_at = now()
   WHERE id = _id;
$$;
REVOKE ALL ON FUNCTION public.writing_campaign_used(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.writing_campaign_used(uuid, text) TO service_role;