const live = (row) => ['published', 'live'].includes(row.status) && /^https?:\/\//i.test(row.public_url || '');
const placed = (row) => ['submitted', 'delivered', 'verified'].includes(row.status) && Boolean(row.verified_at || row.completed_at) && Boolean(/^https?:\/\//i.test(row.proof_url || '') || row.proof_note?.trim());
export function completionReport({ deliverables = [], items = [], rules = [], failed = false } = {}) {
  if (failed || !rules.length) return null;
  const content = deliverables.filter(d => d.type !== 'monthly_report' && d.status !== 'cancelled');
  const placements = items.filter(d => d.status !== 'cancelled');
  if ((!content.length && !placements.length) || content.some(d => !live(d)) || placements.some(d => !placed(d))) return null;
  const counts = new Map();
  const add = type => counts.set(type, (counts.get(type) || 0) + 1);
  content.forEach(d => add(d.type));
  placements.forEach(d => add(d.resource_snapshot?.feature_type || d.resource_snapshot?.type || 'directory'));
  const promised = new Map();
  for (const r of rules) {
    if (r.feature_type === 'monthly_report') continue;
    const quantity = Number(r.quantity);
    if (!Number.isInteger(quantity) || quantity < 0) return null;
    promised.set(r.feature_type, (promised.get(r.feature_type) || 0) + quantity);
  }
  if (![...promised.values()].some(quantity => quantity > 0)) return null;
  for (const [type, quantity] of promised) {
    const done = type === 'social_post' ? (counts.get('linkedin_post') || 0) + (counts.get('x_post') || 0) + (counts.get('social_post') || 0) : counts.get(type) || 0;
    if (done < quantity) return null;
  }
  let articles = 0, posts = 0, directories = 0, other = 0;
  for (const [type, count] of counts) {
    if (/article|long_term_seo/.test(type)) articles += count;
    else if (/^(social_post|linkedin_post|x_post)$/.test(type)) posts += count;
    else if (type === 'directory') directories += count;
    else other += count;
  }
  return { articles, posts, directories, other };
}