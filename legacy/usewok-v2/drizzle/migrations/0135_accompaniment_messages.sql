CREATE TABLE public.accompaniment_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  subject text NOT NULL DEFAULT 'Your custom campaign is ready',
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 8000),
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz
);
CREATE INDEX accompaniment_messages_order_idx ON public.accompaniment_messages(order_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.accompaniment_messages TO authenticated;
GRANT ALL ON public.accompaniment_messages TO service_role;
ALTER TABLE public.accompaniment_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage accompaniment" ON public.accompaniment_messages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners read their accompaniment" ON public.accompaniment_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.mark_accompaniment_seen(_id uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.accompaniment_messages m SET seen_at = now()
  WHERE m.id = _id AND m.seen_at IS NULL
    AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = m.order_id AND o.customer_id = auth.uid());
$$;
REVOKE ALL ON FUNCTION public.mark_accompaniment_seen(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.mark_accompaniment_seen(uuid) TO authenticated;

CREATE POLICY "Staff manage accompaniment files" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'accompaniment-files' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'accompaniment-files' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners read accompaniment files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'accompaniment-files' AND EXISTS (
    SELECT 1 FROM public.orders o WHERE o.id::text = (storage.foldername(name))[1] AND o.customer_id = auth.uid()));