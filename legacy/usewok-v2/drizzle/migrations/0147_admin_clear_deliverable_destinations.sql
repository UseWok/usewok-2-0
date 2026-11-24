CREATE OR REPLACE FUNCTION public.admin_clear_deliverable(_deliverable_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE d public.deliverables;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO d FROM public.deliverables WHERE id=_deliverable_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Content not found' USING ERRCODE='22023'; END IF;
 DELETE FROM public.deliverable_reviews WHERE deliverable_id=d.id;
 DELETE FROM public.deliverable_feedback WHERE deliverable_id=d.id;
 UPDATE public.deliverables SET status='planned', content=NULL, public_url=NULL, review_url=NULL, image_url=NULL,
  customer_feedback=NULL, published_at=NULL, processing_started_at=NULL, started_at=NULL, ready_at=NULL, approved_at=NULL,
  approved_version=NULL, version=1, needs_review=false, phase=NULL, phase_changed_at=NULL, workflow_started_at=NULL,
  publication_source=NULL, agent=NULL, notes=NULL, destinations=DEFAULT, created_by_type='system', updated_at=now()
 WHERE id=d.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data)
 VALUES(auth.uid(),'user','deliverable.admin_cleared','deliverable',d.id::text,
  jsonb_build_object('status',d.status,'title',d.title,'order_id',d.order_id,'had_content',coalesce(trim(d.content),'')<>''),
  jsonb_build_object('status','planned'));
 RETURN jsonb_build_object('id',d.id,'status','planned');
END $function$;