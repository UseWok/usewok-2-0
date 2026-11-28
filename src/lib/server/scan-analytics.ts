import { PACK_COMPETITORS, PACK_ENGINES, type Pack } from '@/lib/entitlements';
import type { SampledAnswer } from '@/lib/workspace-metrics';

export type StoredObservation = {
  id: string; workspace_id: string; run_id: string; model: string; prompt: string;
  created_at: string; status: string; response_text: string | null; latency_ms?: number | null;
  mentions_brand: boolean | null; position: number | null; sentiment: number | null;
  sentiment_evidence: string | null; competitor_domain: string | null; citations: unknown;
};

const MODELS = [
  { k: 'chatgpt', n: 'ChatGPT', prefix: /^(gpt-|o[134]-|chatgpt)/ },
  { k: 'gemini', n: 'Gemini', prefix: /^gemini-/ },
  { k: 'claude', n: 'Claude', prefix: /^claude-/ },
  { k: 'perplexity', n: 'Perplexity', prefix: /^sonar/ },
  { k: 'deepseek', n: 'DeepSeek', prefix: /^deepseek/ },
  { k: 'grok', n: 'Grok', prefix: /^grok-/ },
];
export function assistantOf(model: string) {
  const name = model.split('/').at(-1) ?? model;
  return MODELS.find((m) => m.prefix.test(name));
}
export function validatedQuote(row: StoredObservation): string {
  const quote = row.sentiment_evidence?.trim() ?? '';
  return row.mentions_brand === true && quote && row.response_text?.includes(quote) ? quote : '';
}
export function citedSources(row: StoredObservation) {
  const seen = new Set<string>();
  return (Array.isArray(row.citations) ? row.citations : []).flatMap((c: unknown) => {
    if (!c || typeof c !== 'object') return [];
    const value = c as Record<string, unknown>;
    if (value['verified'] !== true || typeof value['url'] !== 'string') return [];
    try {
      const u = new URL(value['url']);
      if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || seen.has(u.href)) return [];
      seen.add(u.href);
      return [{ url: u.href, domain: u.hostname.replace(/^www\./, ''), brand: value['brand'] === true }];
    } catch { return []; }
  });
}

/** Existing stored metadata cannot establish a rank, duration, market or entity we did not collect. */
export function sampledAnswers(rows: StoredObservation[], workspaceId: string, brandId: string): SampledAnswer[] {
  return [...new Map(rows.filter((r) => r.workspace_id === workspaceId).map((r) => [r.id, r])).values()].map((r) => ({
    id: r.id, workspaceId, modelId: r.model, prompt: r.prompt, observedAt: r.created_at,
    status: r.status === 'ok' && typeof r.mentions_brand === 'boolean' ? 'completed' : 'failed',
    mentions: [...(r.mentions_brand === true && brandId ? [brandId] : []),
      ...(r.competitor_domain && r.competitor_domain !== brandId ? [r.competitor_domain] : [])],
    positions: { [brandId]: r.mentions_brand === true && Number.isInteger(r.position) && (r.position ?? 0) > 0 ? r.position : null },
    sentiment: { [brandId]: validatedQuote(r) && typeof r.sentiment === 'number' ? { score: r.sentiment, evidence: validatedQuote(r) } : null },
    citations: citedSources(r).map((c) => ({ url: c.url, verified: true })),
  }));
}
export function trackedCompetitors(rows: StoredObservation[], brandId: string, pack: Pack): string[] {
  const counts = new Map<string, number>();
  for (const r of rows) if (r.status === 'ok' && r.competitor_domain && r.competitor_domain !== brandId) {
    counts.set(r.competitor_domain, (counts.get(r.competitor_domain) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, PACK_COMPETITORS[pack]).map(([domain]) => domain);
}
function intent(prompt: string) {
  if (/price|pricing|cost|budget|value.for.money|cheapest|affordable/i.test(prompt)) return 'price';
  if (/compare|comparison|versus|\bvs\b|alternative/i.test(prompt)) return 'comp';
  if (/how (do|can|to)|help|problem/i.test(prompt)) return 'prob';
  return 'disc';
}
function mean(values: (number | null)[]) {
  const nums = values.filter((n): n is number => typeof n === 'number' && Number.isFinite(n));
  return nums.length ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length * 10) / 10 : null;
}

/** A read-only projection for the frozen Explorer renderer; no AI and no generated history. */
export function buildExplorer(rows: StoredObservation[], workspaceId: string, brand: string, domain: string, pack: Pack, now = new Date()) {
  const scoped = [...new Map(rows.filter((r) => r.workspace_id === workspaceId).map((r) => [r.id, r])).values()]
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const models = MODELS.filter((m) => PACK_ENGINES[pack].includes(m.k as typeof PACK_ENGINES[Pack][number]) && scoped.some((r) => assistantOf(r.model)?.k === m.k))
    .map(({ k, n }) => ({ k, n }));
  const keys = new Set(models.map((m) => m.k));
  const groups = new Map<string, StoredObservation[]>();
  for (const r of scoped) {
    if (!keys.has(assistantOf(r.model)?.k ?? '')) continue;
    const group = groups.get(r.prompt) ?? []; group.push(r); groups.set(r.prompt, group);
  }
  const prompts = [...groups].map(([text, observations]) => {
    const latest = models.map((m) => observations.filter((r) => assistantOf(r.model)?.k === m.k).at(-1)).filter((r): r is StoredObservation => !!r);
    const successful = latest.filter((r) => r.status === 'ok' && typeof r.mentions_brand === 'boolean');
    const rivals = [...new Set(latest.filter((r) => r.status === 'ok').map((r) => r.competitor_domain).filter((s): s is string => !!s && s !== domain))]
      .map((d) => ({ k: d, n: d, d: '', r: '', logo: `/api/logo?domain=${encodeURIComponent(d)}` }));
    const history = observations.slice(-14).map((r) => ({ at: r.created_at, v: verdict(r), model: assistantOf(r.model)?.k }));
    const sources = [...new Map(latest.flatMap(citedSources).map((c) => [c.domain, c])).values()];
    const res = Object.fromEntries(models.map((m) => {
      const r = latest.find((o) => assistantOf(o.model)?.k === m.k);
      return [m.k, { v: r ? verdict(r) : 'u', pos: r?.mentions_brand === true ? r.position : null,
        secs: typeof r?.latency_ms === 'number' ? Math.round(r.latency_ms / 100) / 10 : null, src: null, text: r?.response_text ?? '', at: r?.created_at ?? null,
        model: r?.model ?? null, evidence: r ? validatedQuote(r) : '',
        sources: r ? citedSources(r) : [], mentioned: r?.mentions_brand ?? null,
        competitor: r?.competitor_domain ?? null, sentiment: r && validatedQuote(r) ? r.sentiment : null,
        history: observations.filter((o) => assistantOf(o.model)?.k === m.k).slice(-14).map((o) => ({ at: o.created_at, v: verdict(o) })) }];
    }));
    const cited = successful.filter((r) => citedSources(r).some((c) => c.brand)).length;
    const bestRow = successful.filter((r) => r.mentions_brand === true && (r.position ?? 0) > 0).sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity))[0];
    const best = bestRow ? models.find((m) => m.k === assistantOf(bestRow.model)?.k) ?? null : models[0] ?? null;
    return { id: observations[0]?.id ?? '', t: text, intent: intent(text.split('\n')[0] ?? text), mk: [] as string[], vol: null,
      res, rivals, lead: rivals[0] ?? { k: '', n: '—', d: '', r: '', logo: '' },
      verdict: latest.length ? verdict(latest.at(-1)) : 'u', cited, sampled: successful.length,
      rank: mean(successful.filter((r) => r.mentions_brand === true).map((r) => r.position)), best,
      hist: history.map((r) => r.v), history, srcs: sources.map((s) => [s.domain, s.domain, s.url]),
      observations: observations.map((original) => {
        const { response_text: _text, ...metadata } = original;
        const quote = validatedQuote(original);
        return { ...metadata, sentiment_evidence: quote || null, sentiment: quote ? original.sentiment : null,
          citations: citedSources(original).map((c) => ({ ...c, verified: true, brand: c.domain === domain || c.domain.endsWith('.' + domain) })) };
      }) };
  });
  const quotes = scoped.filter((r) => keys.has(assistantOf(r.model)?.k ?? '') && validatedQuote(r)).map((r) => ({
    m: assistantOf(r.model)?.k, tone: (r.sentiment ?? 50) >= 60 ? 'pos' : (r.sentiment ?? 50) < 40 ? 'res' : 'neu',
    t: validatedQuote(r), promptId: prompts.find((p) => p.t === r.prompt)?.id,
    ago: `${Math.max(0, Math.floor((now.getTime() - Date.parse(r.created_at)) / 3600000))}h`, at: r.created_at,
  }));
  const sentiment = models.flatMap((m) => {
    const measured = scoped.filter((r) => assistantOf(r.model)?.k === m.k && validatedQuote(r) && typeof r.sentiment === 'number');
    if (!measured.length) return [];
    const pct = (test: (n: number) => boolean) => Math.round(measured.filter((r) => test(r.sentiment ?? 50)).length / measured.length * 1000) / 10;
    return [{ m: m.k, pos: pct((n) => n >= 60), neu: pct((n) => n >= 40 && n < 60), res: pct((n) => n < 40),
      words: [] as string[], warn: measured.find((r) => (r.sentiment ?? 50) < 60)?.sentiment_evidence ?? '', chg: null, count: measured.length }];
  });
  const comps = [...new Map(prompts.flatMap((p) => p.rivals).map((c) => [c.k, c])).values()];
  const rivals = comps.map((c) => {
    const matches = prompts.filter((p) => p.rivals.some((r) => r.k === c.k));
    return { c, wins: matches.filter((p) => p.observations.some((r) => r.competitor_domain === c.k && r.mentions_brand === false)).length,
      rank: null, top: models.find((m) => scoped.some((r) => r.competitor_domain === c.k && assistantOf(r.model)?.k === m.k))?.k ?? '', gap: null };
  });
  return { real: true, brand: brand || domain, domain, workspaceId, tracked: trackedCompetitors(scoped, domain, pack), models, comps, prompts, quotes, sentiment,
    traits: [], rivals, markets: [], intent: { disc: 'Discovery', comp: 'Comparison', prob: 'Problem', brand: 'Brand', price: 'Pricing' },
    sum: { rank: mean(prompts.map((p) => p.rank)), cited: prompts.filter((p) => p.cited > 0).length } };
}
function verdict(r?: StoredObservation): string {
  if (!r || r.status !== 'ok' || typeof r.mentions_brand !== 'boolean') return r?.status === 'failed' ? 'f' : 'u';
  if (!r.mentions_brand) return 'n';
  if (!citedSources(r).some((c) => c.brand)) return 'm';
  return validatedQuote(r) && (r.sentiment ?? 50) < 60 ? 'r' : 'c';
}