CREATE TABLE public.user_workspace_preferences (
  workspace_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  sidebar_order text[] NOT NULL DEFAULT ARRAY['overview','authority','editorial','articles','social','settings','support']::text[],
  sidebar_grouping jsonb NOT NULL DEFAULT '{"dividerIndex":5}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_workspace_preferences TO authenticated;
GRANT ALL ON public.user_workspace_preferences TO service_role;
ALTER TABLE public.user_workspace_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers manage own workspace preferences" ON public.user_workspace_preferences
FOR ALL TO authenticated
USING (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = workspace_id AND o.customer_id = auth.uid()))
WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = workspace_id AND o.customer_id = auth.uid()));
CREATE POLICY "Staff manage workspace preferences" ON public.user_workspace_preferences
FOR ALL TO authenticated
USING (public.is_staff(auth.uid()))
WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER user_workspace_preferences_touch
BEFORE UPDATE ON public.user_workspace_preferences
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();