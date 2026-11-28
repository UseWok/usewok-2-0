CREATE OR REPLACE FUNCTION public.review_deliverable(_id uuid, _decision text, _feedback text DEFAULT NULL::text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE _row public.deliverables; _name text;
BEGIN
  IF _decision NOT IN ('approve','request_changes') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  SELECT * INTO _row FROM public.deliverables WHERE id = _id AND customer_id = auth.uid() AND customer_visible;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  IF _row.status <> 'needs_review' THEN RAISE EXCEPTION 'not awaiting review'; END IF;
  SELECT coalesce(nullif(full_name,''), nullif(display_name,''), email) INTO _name FROM public.profiles WHERE id = auth.uid();
  UPDATE public.deliverables
  SET status = CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END,
      needs_review = false,
      customer_feedback = left(coalesce(_feedback,''), 2000),
      approved_version = CASE WHEN _decision = 'approve' THEN _row.version ELSE NULL END
  WHERE id = _id;
  INSERT INTO public.deliverable_reviews (deliverable_id, order_id, customer_id, decision, comment, actor_id, actor_name)
  VALUES (_row.id, _row.order_id, _row.customer_id, _decision, left(coalesce(_feedback,''), 2000), auth.uid(), _name);
  RETURN CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END;
END
$function$;