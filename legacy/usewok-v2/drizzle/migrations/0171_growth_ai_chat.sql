CREATE TABLE public.growth_ai_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  order_id uuid,
  title text NOT NULL DEFAULT 'New conversation',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.growth_ai_threads TO authenticated;
GRANT ALL ON public.growth_ai_threads TO service_role;
ALTER TABLE public.growth_ai_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own threads" ON public.growth_ai_threads FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE INDEX growth_ai_threads_user_idx ON public.growth_ai_threads(user_id, updated_at DESC);

CREATE TABLE public.growth_ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.growth_ai_threads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL,
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  analysis jsonb,
  model text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.growth_ai_messages TO authenticated;
GRANT ALL ON public.growth_ai_messages TO service_role;
ALTER TABLE public.growth_ai_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own messages" ON public.growth_ai_messages FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.growth_ai_threads t WHERE t.id = thread_id AND t.user_id = auth.uid()));
CREATE INDEX growth_ai_messages_thread_idx ON public.growth_ai_messages(thread_id, created_at);