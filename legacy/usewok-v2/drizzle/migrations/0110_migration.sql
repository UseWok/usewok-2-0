-- Client addon deliveries: YouTube video, Premium Launch links, DataFast month.
-- Written by staff through the admin-client-delivery function; read by the owning customer.
create table public.client_addon_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  addon text not null,
  status text not null default 'pending',
  payload jsonb not null default '{}'::jsonb,
  claim_amount_cents integer,
  claim_deadline timestamptz,
  delivered_at timestamptz,
  emailed_at timestamptz,
  claimed_at timestamptz,
  stripe_refund_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(order_id, addon)
);

grant select on public.client_addon_deliveries to authenticated;
grant all on public.client_addon_deliveries to service_role;

alter table public.client_addon_deliveries enable row level security;

create policy "owner reads own addon deliveries"
  on public.client_addon_deliveries for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.customer_id = auth.uid()
  ));

create policy "staff read addon deliveries"
  on public.client_addon_deliveries for select to authenticated
  using (is_staff(auth.uid()));

create index idx_client_addon_deliveries_order on public.client_addon_deliveries(order_id);