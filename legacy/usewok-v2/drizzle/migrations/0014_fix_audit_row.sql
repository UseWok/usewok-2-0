CREATE OR REPLACE FUNCTION public.audit_row() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b jsonb; a jsonb; kind text := coalesce(nullif(current_setting('app.actor_type', true), ''), CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END);
BEGIN
  IF TG_OP <> 'INSERT' THEN b := to_jsonb(OLD); END IF;
  IF TG_OP <> 'DELETE' THEN a := to_jsonb(NEW); END IF;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
  VALUES (auth.uid(), kind, lower(TG_OP), TG_TABLE_NAME, coalesce(a->>'id', b->>'id', a->>'provider', b->>'provider'), b, a);
  RETURN COALESCE(NEW, OLD);
END $$;