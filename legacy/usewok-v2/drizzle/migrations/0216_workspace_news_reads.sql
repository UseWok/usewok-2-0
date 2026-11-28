CREATE TABLE public.workspace_news_reads (
  user_id uuid NOT NULL,
  news_id uuid NOT NULL REFERENCES public.workspace_news(id) ON DELETE CASCADE,
  opened_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, news_id)
);
GRANT SELECT, INSERT ON public.workspace_news_reads TO authenticated;
GRANT ALL ON public.workspace_news_reads TO service_role;
ALTER TABLE public.workspace_news_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own news reads are visible" ON public.workspace_news_reads FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Own news reads are recorded" ON public.workspace_news_reads FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- The bell dot: true while the newest news item has not been opened by this user.
CREATE OR REPLACE FUNCTION public.my_news_unread()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM (SELECT id FROM public.workspace_news ORDER BY created_at DESC, id DESC LIMIT 1) latest
    WHERE auth.uid() IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM public.workspace_news_reads r WHERE r.user_id = auth.uid() AND r.news_id = latest.id)
  )
$$;
REVOKE ALL ON FUNCTION public.my_news_unread() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_news_unread() TO authenticated;

-- Opening a news item is the only thing that clears its dot.
CREATE OR REPLACE FUNCTION public.open_my_news(_news_id uuid)
RETURNS void LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.workspace_news_reads (user_id, news_id)
  SELECT auth.uid(), n.id FROM public.workspace_news n WHERE n.id = _news_id AND auth.uid() IS NOT NULL
  ON CONFLICT DO NOTHING
$$;
REVOKE ALL ON FUNCTION public.open_my_news(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.open_my_news(uuid) TO authenticated;