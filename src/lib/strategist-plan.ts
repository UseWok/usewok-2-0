export type ScanRow = { prompt?: string | null; model?: string | null; status?: string | null; mentions_brand?: boolean | null; competitor_domain?: string | null; position?: number | null };
export type Opportunity = { q: string; model: string; rival: string | null; mentioned: boolean; score: number };

/** Share of a pack's content quota planned from the initial scan; the rest stays adaptive. */
export const INITIAL_SHARE = 0.4;
export function splitQuota(total: number): { initial: number; adaptive: number } {
  const n = Math.max(0, Math.floor(total));
  const initial = Math.round(n * INITIAL_SHARE);
  return { initial, adaptive: n - initial };
}

/** Strongest first: questions where the brand is absent and a rival is named, then weak positions. One entry per question. */
export function rankOpportunities(rows: ScanRow[], brand: string): Opportunity[] {
  const by = new Map<string, Opportunity>();
  for (const r of rows) {
    if (r.status !== 'ok') continue;
    const q = (String(r.prompt ?? '').split('\n')[0] ?? '').trim();
    if (!q) continue;
    const rival = r.competitor_domain && r.competitor_domain !== brand ? String(r.competitor_domain) : null;
    const mentioned = r.mentions_brand === true;
    const score = (mentioned ? 0 : 2) + (rival ? 1 : 0) + (mentioned && typeof r.position === 'number' && r.position > 2 ? 0.5 : 0);
    const prev = by.get(q.toLowerCase());
    if (!prev || score > prev.score) by.set(q.toLowerCase(), { q, model: String(r.model ?? ''), rival, mentioned, score });
  }
  return [...by.values()].sort((a, b) => b.score - a.score).slice(0, 40);
}
