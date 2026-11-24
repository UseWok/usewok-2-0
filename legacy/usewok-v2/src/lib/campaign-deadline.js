export const PERSONALIZATION_MS = 48 * 3600000;

export function campaignDeadline(order) {
  if (!order) return 0;
  const saved = Date.parse(order.brief_deadline_at);
  if (Number.isFinite(saved)) return saved;
  const start = Date.parse(order.purchased_at || order.created_at || order.starts_at);
  return Number.isFinite(start) ? start + PERSONALIZATION_MS : 0;
}

export function canPostponeCampaign(order, value, now = Date.now()) {
  const date = Date.parse(value);
  return Boolean(order?.status === 'paid' && !order.archived_at && !order.brief_locked_at
    && Number.isFinite(date) && date > now && date !== campaignDeadline(order));
}