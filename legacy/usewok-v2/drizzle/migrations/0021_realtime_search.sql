ALTER PUBLICATION supabase_realtime ADD TABLE public.deliverables, public.order_delivery_items, public.notifications, public.orders;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_deliverables_search ON public.deliverables USING gin ((coalesce(title,'') || ' ' || type || ' ' || coalesce(channel,'') || ' ' || coalesce(public_url,'')) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);