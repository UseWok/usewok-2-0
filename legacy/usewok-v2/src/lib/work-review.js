// Navigation reuses current purchased slots; it never approves or changes text.
export function needsApprovalChoice(order) {
  return order?.status === 'paid' && order.fulfillment_status !== 'completed' && !order.review_mode_chosen_at;
}

export function reviewNeighbor(rows, id, direction, reviewed = new Set()) {
  const queue = rows.filter(row => row.deliverableId && row.phase === 'ready_for_review' && !reviewed.has(row.id));
  const index = queue.findIndex(row => row.id === id);
  if (index < 0) return null;
  return queue[index + direction] || null;
}

export function publicWorkLink(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function canReadWork(item) {
  return Boolean(item?.deliverableId) || !['Article', 'Social'].includes(item?.kind);
}