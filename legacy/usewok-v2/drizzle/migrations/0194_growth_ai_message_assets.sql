CREATE TABLE public.growth_ai_message_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES public.growth_ai_messages(id) ON DELETE CASCADE,
  thread_id uuid NOT NULL REFERENCES public.growth_ai_threads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  type text NOT NULL DEFAULT 'image' CHECK (type = 'image'),
  storage_path text NOT NULL,
  public_url text,
  width integer,
  height integer,
  prompt text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.growth_ai_message_assets IS 'Images generated in Growth AI chats. Files live in the private growth-ai-images bucket under <user_id>/<thread_id>/; rows are written server-side after the upload succeeds.';
GRANT SELECT, DELETE ON public.growth_ai_message_assets TO authenticated;
GRANT ALL ON public.growth_ai_message_assets TO service_role;
ALTER TABLE public.growth_ai_message_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own growth assets read" ON public.growth_ai_message_assets FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own growth assets delete" ON public.growth_ai_message_assets FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE INDEX growth_ai_message_assets_message_idx ON public.growth_ai_message_assets(message_id, position);
CREATE INDEX growth_ai_message_assets_thread_idx ON public.growth_ai_message_assets(thread_id);

CREATE POLICY "growth images owner read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'growth-ai-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "growth images owner delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'growth-ai-images' AND (storage.foldername(name))[1] = auth.uid()::text);