// Where a client's purchased articles are published (owner rule): 60% on the UseWok-hosted blog, the remaining
// articles split between Substack, Medium and Hashnode with Substack very slightly ahead. Counts use the largest
// remainder so they always add up to the purchased quantity; the order interleaves destinations over the calendar.
export const PUBLICATION_SHARES = Object.freeze({ usewok: 0.6, substack: 0.4 * 0.36, medium: 0.4 * 0.32, hashnode: 0.4 * 0.32 });
const ORDER = ['usewok', 'substack', 'medium', 'hashnode'];

/** Article count per destination for `n` purchased articles. */
export function publicationCounts(n) {
  const total = Math.max(0, Math.floor(Number(n) || 0));
  const usewok = Math.round(total * PUBLICATION_SHARES.usewok);
  const rest = total - usewok;
  const others = ['substack', 'medium', 'hashnode'];
  const weight = { substack: 0.36, medium: 0.32, hashnode: 0.32 };
  const counts = { usewok, substack: 0, medium: 0, hashnode: 0 };
  const exact = others.map((k) => ({ k, v: rest * weight[k] }));
  for (const e of exact) counts[e.k] = Math.floor(e.v);
  let left = rest - others.reduce((s, k) => s + counts[k], 0);
  for (const e of [...exact].sort((a, b) => (b.v % 1) - (a.v % 1) || others.indexOf(a.k) - others.indexOf(b.k))) { if (left-- <= 0) break; counts[e.k] += 1; }
  return counts;
}

/** Destination of each article in calendar order (smooth weighted round-robin, deterministic). */
export function publicationPlan(n) {
  const counts = publicationCounts(n);
  const total = ORDER.reduce((s, k) => s + counts[k], 0);
  const current = Object.fromEntries(ORDER.map((k) => [k, 0]));
  const out = [];
  for (let i = 0; i < total; i++) {
    for (const k of ORDER) current[k] += counts[k];
    const pick = ORDER.reduce((best, k) => (current[k] > current[best] ? k : best), ORDER[0]);
    current[pick] -= total;
    out.push(pick);
  }
  return out;
}
