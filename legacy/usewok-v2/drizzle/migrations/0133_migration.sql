-- Paid workspaces whose purchased scope is already seeded but which predate the preparation marker never reached the 48h launch.
update public.orders o set automation_prepared_at = now()
where o.status='paid' and o.archived_at is null and o.automation_prepared_at is null
  and exists (select 1 from public.deliverables v where v.order_id=o.id)
  and exists (select 1 from public.order_delivery_items d where d.order_id=o.id);