CREATE TABLE public.client_instructions (
  order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  submitted_data jsonb,
  revision integer NOT NULL DEFAULT 0,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  dismissed_at timestamptz
);
GRANT SELECT ON public.client_instructions TO authenticated;
GRANT ALL ON public.client_instructions TO service_role;
ALTER TABLE public.client_instructions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customer reads own campaign instructions" ON public.client_instructions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id=order_id AND o.customer_id=auth.uid()));
CREATE POLICY "Staff reads campaign instructions" ON public.client_instructions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.client_instruction_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  revision integer NOT NULL,
  data jsonb NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(order_id, revision)
);
GRANT SELECT ON public.client_instruction_versions TO authenticated;
GRANT ALL ON public.client_instruction_versions TO service_role;
ALTER TABLE public.client_instruction_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customer reads own instruction versions" ON public.client_instruction_versions FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id=order_id AND o.customer_id=auth.uid()));
CREATE POLICY "Staff reads instruction versions" ON public.client_instruction_versions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE INDEX client_instruction_versions_order_date ON public.client_instruction_versions(order_id, created_at DESC);

CREATE FUNCTION public.save_client_instructions(_order_id uuid, _data jsonb, _expected_revision integer, _submit boolean DEFAULT false, _dismiss boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; current_row public.client_instructions%ROWTYPE; clean jsonb; new_revision integer; pair record; stamp timestamptz := now();
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in to continue' USING ERRCODE='42501'; END IF;
  SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Paid workspace not found' USING ERRCODE='42501'; END IF;
  IF _data IS NULL OR jsonb_typeof(_data)<>'object' OR octet_length(_data::text)>35000 OR _expected_revision IS NULL OR _expected_revision<0 OR _submit IS NULL OR _dismiss IS NULL THEN
    RAISE EXCEPTION 'Invalid instructions' USING ERRCODE='22023';
  END IF;
  FOR pair IN SELECT * FROM jsonb_each(_data) LOOP
    IF pair.key NOT IN ('company_name','website_url','markets','audience','features','advantages','competitors','keywords','topics','avoid','additional') OR jsonb_typeof(pair.value)<>'string' OR length(pair.value #>> '{}')>2500 THEN
      RAISE EXCEPTION 'Invalid instruction field' USING ERRCODE='22023';
    END IF;
  END LOOP;
  SELECT coalesce(jsonb_object_agg(key,to_jsonb(btrim(value #>> '{}'))),'{}'::jsonb) INTO clean FROM jsonb_each(_data);
  IF length(coalesce(clean->>'company_name',''))>120 OR length(coalesce(clean->>'website_url',''))>500 THEN RAISE EXCEPTION 'Company name or website too long' USING ERRCODE='22023'; END IF;
  IF _submit AND (coalesce(clean->>'company_name','')='' OR coalesce(clean->>'website_url','') !~* '^https?://[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(:[0-9]{1,5})?([/?#][^[:space:]]*)?$') THEN
    RAISE EXCEPTION 'Add your company name and official website' USING ERRCODE='22023';
  END IF;
  SELECT * INTO current_row FROM public.client_instructions WHERE order_id=_order_id;
  IF coalesce(current_row.revision,0)<>_expected_revision THEN
    RAISE EXCEPTION 'Instructions changed in another window. Reload the latest version before saving.' USING ERRCODE='40001';
  END IF;
  IF current_row.order_id IS NOT NULL AND current_row.data=clean AND (NOT _submit OR current_row.submitted_data=clean) AND (NOT _dismiss OR current_row.dismissed_at IS NOT NULL) THEN
    RETURN to_jsonb(current_row);
  END IF;
  new_revision := coalesce(current_row.revision,0)+1;
  INSERT INTO public.client_instructions(order_id,data,submitted_data,revision,updated_by,updated_at,submitted_at,dismissed_at)
  VALUES(_order_id,clean,CASE WHEN _submit THEN clean ELSE current_row.submitted_data END,new_revision,auth.uid(),stamp,CASE WHEN _submit THEN stamp ELSE current_row.submitted_at END,CASE WHEN _dismiss THEN stamp ELSE current_row.dismissed_at END)
  ON CONFLICT(order_id) DO UPDATE SET data=EXCLUDED.data,submitted_data=EXCLUDED.submitted_data,revision=EXCLUDED.revision,updated_by=EXCLUDED.updated_by,updated_at=EXCLUDED.updated_at,submitted_at=EXCLUDED.submitted_at,dismissed_at=EXCLUDED.dismissed_at
  RETURNING * INTO current_row;
  IF _submit AND current_row.submitted_data IS DISTINCT FROM (SELECT v.data FROM public.client_instruction_versions v WHERE v.order_id=_order_id ORDER BY v.created_at DESC LIMIT 1) THEN
    INSERT INTO public.client_instruction_versions(order_id,revision,data,created_by,created_at) VALUES(_order_id,new_revision,clean,auth.uid(),stamp);
    PERFORM public.notify_staff('client_instructions','Client instructions submitted',coalesce(clean->>'company_name','Customer') || ' sent updated campaign instructions.',_order_id,'/admin/customers?order=' || _order_id::text || '&tab=instructions');
    INSERT INTO public.activity_events(workspace_id,actor_type,actor_id,event_type,metadata,customer_visible)
    VALUES(_order_id,'customer',auth.uid()::text,'instructions.submitted',jsonb_build_object('title','Client instructions submitted','revision',new_revision),true);
    INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data)
    VALUES(auth.uid(),'user','client_instructions_submitted','orders',_order_id::text,jsonb_build_object('revision',new_revision));
  END IF;
  RETURN to_jsonb(current_row);
END $$;
REVOKE ALL ON FUNCTION public.save_client_instructions(uuid,jsonb,integer,boolean,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_client_instructions(uuid,jsonb,integer,boolean,boolean) TO authenticated;
COMMENT ON TABLE public.client_instructions IS 'Editable campaign instructions and durable drafts; supplements but never overwrites the locked production brand brief.';
COMMENT ON TABLE public.client_instruction_versions IS 'Immutable snapshots of explicit customer submissions; draft autosaves do not notify staff.';