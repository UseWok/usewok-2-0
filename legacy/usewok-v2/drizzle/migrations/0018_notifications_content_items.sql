CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  workspace_id uuid,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  target_url text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, created_at DESC);
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users mark own notifications" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Staff manage notifications" ON public.notifications FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
REVOKE UPDATE ON public.notifications FROM authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;

CREATE TABLE public.content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('editorial','aeo_article','seo_article','long_term_seo','social_post','youtube_asset')),
  channel text CHECK (channel IS NULL OR channel IN ('linkedin','x','youtube')),
  title text NOT NULL,
  format text,
  body text,
  featured_image_url text,
  status text NOT NULL DEFAULT 'drafting' CHECK (status IN ('drafting','needs_review','approved','scheduled','published')),
  public_url text,
  customer_feedback text,
  customer_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_content_items_customer ON public.content_items(customer_id, content_type);
GRANT SELECT ON public.content_items TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.content_items TO authenticated;
GRANT ALL ON public.content_items TO service_role;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own content" ON public.content_items FOR SELECT TO authenticated USING (customer_id = auth.uid() AND customer_visible);
CREATE POLICY "Staff manage content" ON public.content_items FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER content_items_touch BEFORE UPDATE ON public.content_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.review_content_item(_id uuid, _decision text, _feedback text DEFAULT NULL)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _row public.content_items;
BEGIN
  IF _decision NOT IN ('approve','request_changes') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  SELECT * INTO _row FROM public.content_items WHERE id = _id AND customer_id = auth.uid() AND customer_visible;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  IF _row.status <> 'needs_review' THEN RAISE EXCEPTION 'not awaiting review'; END IF;
  UPDATE public.content_items SET status = CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END,
    customer_feedback = left(_feedback, 2000) WHERE id = _id;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id)
    VALUES (auth.uid(), 'user', 'content_' || _decision, 'content_item', _id::text);
  RETURN CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END;
END $$;
REVOKE ALL ON FUNCTION public.review_content_item(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_content_item(uuid, text, text) TO authenticated;