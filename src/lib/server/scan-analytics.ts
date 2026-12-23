import { PACK_COMPETITORS, PACK_ENGINES, type Pack } from '@/lib/entitlements';
import type { SampledAnswer } from '@/lib/workspace-metrics';

export type StoredObservation = {
  id: string; workspace_id: string; run_id: string; model: string; prompt: string;
  created_at: string; status: string; response_text: string | null; latency_ms?: number | null;
  mentions_brand: boolean | null; position: number | null; sentiment: number | null;
  sentiment_evidence: string | null; competitor_domain: string | null; citations: unknown;
};

const MODELS = [
  { k: 'google', n: 'Google AI Mode', prefix: /^(google-ai-mode|ai-mode|google-ai)/ },
  { k: 'chatgpt', n: 'ChatGPT', prefix: /^(gpt-|o[134]-|chatgpt)/ },
  { k: 'gemini', n: 'Gemini', prefix: /^gemini-/ },
  { k: 'copilot', n: 'Copilot', prefix: /^copilot/ },
  { k: 'grok', n: 'Grok', prefix: /^grok-/ },
  { k: 'perplexity', n: 'Perplexity', prefix: /^sonar/ },
  { k: 'claude', n: 'Claude', prefix: /^claude-/ },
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
// display name of a competitor domain: known brands keep their own casing, others are capitalised
const BRANDS: Record<string, string> = { hubspot: 'HubSpot', semrush: 'Semrush', ahrefs: 'Ahrefs', similarweb: 'Similarweb', brandwatch: 'Brandwatch',
  moz: 'Moz', seranking: 'SE Ranking', brightedge: 'BrightEdge', conductor: 'Conductor', profound: 'Profound', peec: 'Peec AI', otterly: 'Otterly.AI' };
export function brandOf(domain: string) {
  const base = domain.replace(/^www\./, '').split('.')[0] ?? domain;
  return BRANDS[base] ?? (base.charAt(0).toUpperCase() + base.slice(1));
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
      .map((d) => ({ k: d, n: brandOf(d), d: '', r: '', logo: `/api/logo?domain=${encodeURIComponent(d)}` }));
    const history = observations.slice(-14).map((r) => ({ at: r.created_at, v: verdict(r), model: assistantOf(r.model)?.k,
      pos: r.status === 'ok' && r.mentions_brand === true && typeof r.position === 'number' && r.position > 0 ? r.position : null }));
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
  // one entry per distinct sentence of a prompt: the newest sighting, how often it was said and by which assistants
  const toneOf = (s: number | null) => (s ?? 50) >= 60 ? 'pos' : (s ?? 50) < 40 ? 'res' : 'neu';
  const quoteMap = new Map<string, { m: string | undefined; tone: string; t: string; promptId: string | undefined; ago: string; at: string; n: number; ms: string[] }>();
  for (const r of scoped.slice().reverse()) {
    const k = assistantOf(r.model)?.k, t = validatedQuote(r);
    if (!k || !keys.has(k) || !t) continue;
    const key = r.prompt + '\u0000' + t.toLowerCase().replace(/\s+/g, ' ');
    const hit = quoteMap.get(key);
    if (hit) { hit.n++; if (!hit.ms.includes(k)) hit.ms.push(k); continue; }
    const hours = Math.max(0, Math.floor((now.getTime() - Date.parse(r.created_at)) / 3600000));
    quoteMap.set(key, { m: k, tone: toneOf(r.sentiment), t, promptId: prompts.find((p) => p.t === r.prompt)?.id,
      ago: hours < 48 ? `${hours}h` : `${Math.floor(hours / 24)}d`, at: r.created_at, n: 1, ms: [k] });
  }
  const quotes = [...quoteMap.values()];
  const mentionsTotal = quotes.reduce((s, q) => s + q.n, 0);
  // words assistants actually use about the brand, counted in its warm quotes (brand name and filler words removed)
  const brandWords = new Set([brand, domain.split('.')[0]].map((w) => String(w || '').toLowerCase()));
  const STOP = new Set('about above after again against also among because been before being between both cannot could does doing each every exactly from further have having here into itself just more most much need needs only other over same should some such than that their them then there these they this those through very well what when where which while with within would your main many make often still since option options tool tools pick choice gives comes thanks among'.split(/\s+/));
  const ASSISTANT_WORDS = new Set(['chatgpt', 'gemini', 'claude', 'perplexity', 'deepseek', 'grok', 'copilot', 'google', 'mode', 'answers', 'answer', 'assistant', 'assistants', 'across', 'major', 'covered', 'covers']);
  const wordsOf = (rows: StoredObservation[]) => {
    const c = new Map<string, number>();
    for (const r of rows) for (const w of validatedQuote(r).toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []) {
      // words of the question itself and assistant names describe the topic, not the brand
      if (STOP.has(w) || brandWords.has(w) || ASSISTANT_WORDS.has(w) || r.prompt.toLowerCase().includes(w)) continue;
      c.set(w, (c.get(w) ?? 0) + 1);
    }
    return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).map(([w, n]) => ({ w, n }));
  };
  const sentiment = models.flatMap((m) => {
    const measured = scoped.filter((r) => assistantOf(r.model)?.k === m.k && validatedQuote(r) && typeof r.sentiment === 'number');
    if (!measured.length) return [];
    const pct = (test: (n: number) => boolean) => Math.round(measured.filter((r) => test(r.sentiment ?? 50)).length / measured.length * 1000) / 10;
    // share of each tone per scan day (last 12 days with answers), shown as the tone charts of the Sentiment tab
    const byDay = new Map<string, number[]>();
    for (const r of measured) {
      const day = String(r.created_at || '').slice(0, 10);
      if (!day) continue;
      if (!byDay.has(day)) byDay.set(day, []);
      byDay.get(day)!.push(r.sentiment ?? 50);
    }
    const days = [...byDay.keys()].sort().slice(-12);
    const share = (test: (n: number) => boolean) => days.map((day) => { const v = byDay.get(day)!; return Math.round(v.filter(test).length / v.length * 1000) / 10; });
    const trend = { dates: days, pos: share((n) => n >= 60), neu: share((n) => n >= 40 && n < 60), res: share((n) => n < 40) };
    const praise = wordsOf(measured.filter((r) => (r.sentiment ?? 50) >= 60));
    const warnRow = measured.slice().reverse().find((r) => (r.sentiment ?? 50) < 40) ?? measured.slice().reverse().find((r) => (r.sentiment ?? 50) < 60);
    return [{ m: m.k, trend, pos: pct((n) => n >= 60), neu: pct((n) => n >= 40 && n < 60), res: pct((n) => n < 40),
      words: praise.map((x) => x.w), wordCounts: praise, warn: warnRow ? validatedQuote(warnRow) : '', chg: null, count: measured.length }];
  });
  // every scan day with measured tone, all assistants together: answers read and share of each tone
  const dayMap = new Map<string, number[]>();
  for (const r of scoped) {
    if (!keys.has(assistantOf(r.model)?.k ?? '') || !validatedQuote(r) || typeof r.sentiment !== 'number') continue;
    const day = String(r.created_at || '').slice(0, 10);
    if (day) { const v = dayMap.get(day) ?? []; v.push(r.sentiment); dayMap.set(day, v); }
  }
  const sentimentDaily = [...dayMap].sort((a, b) => a[0].localeCompare(b[0])).map(([date, v]) => ({
    date, n: v.length, pos: Math.round(v.filter((n) => n >= 60).length / v.length * 100),
    neu: Math.round(v.filter((n) => n >= 40 && n < 60).length / v.length * 100), res: Math.round(v.filter((n) => n < 40).length / v.length * 100) }));
  const comps = [...new Map(prompts.flatMap((p) => p.rivals).map((c) => [c.k, c])).values()];
  const rivals = comps.map((c) => {
    const matches = prompts.filter((p) => p.rivals.some((r) => r.k === c.k));
    const okRows = scoped.filter((r) => r.status === 'ok' && keys.has(assistantOf(r.model)?.k ?? ''));
    const named = okRows.filter((r) => r.competitor_domain === c.k);
    const byModel = models.map((m) => ({ k: m.k, n: named.filter((r) => assistantOf(r.model)?.k === m.k).length })).sort((a, b) => b.n - a.n);
    const sources = new Map<string, number>();
    for (const r of named) for (const s of citedSources(r)) if (!s.brand && s.domain !== c.k) sources.set(s.domain, (sources.get(s.domain) ?? 0) + 1);
    return { c, wins: matches.filter((p) => p.observations.some((r) => r.competitor_domain === c.k && r.mentions_brand === false)).length,
      rank: null, top: byModel[0]?.n ? byModel[0].k : '', topN: byModel[0]?.n ?? 0, gap: null,
      seen: named.length, of: okRows.length, share: okRows.length ? Math.round(named.length / okRows.length * 1000) / 10 : 0,
      prompts: matches.length, alone: named.filter((r) => r.mentions_brand === false).length,
      srcs: [...sources].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([d]) => [d, d, `https://${d}/`]) };
  }).sort((a, b) => b.seen - a.seen);
  const tracked = trackedCompetitors(scoped, domain, pack);
  const ranking = buildRanking(scoped, keys, brand, domain, tracked);
  for (const b of ranking.brands) {
    b.pid = (b.own ? prompts.find((p) => p.rank != null || p.cited > 0) : prompts.find((p) => p.rivals.some((r) => r.k === b.k)))?.id ?? prompts[0]?.id ?? '';
  }
  return { real: true, ranking, brand: brand || domain, domain, workspaceId, tracked: trackedCompetitors(scoped, domain, pack), models, comps, prompts, quotes, mentionsTotal, sentimentDaily, sentiment,
    traits: [], rivals, markets: [], intent: { disc: 'Discovery', comp: 'Comparison', prob: 'Problem', brand: 'Brand', price: 'Pricing' },
    sum: { rank: mean(prompts.map((p) => p.rank)), cited: prompts.filter((p) => p.cited > 0).length } };
}
/* ---------- Competitors ranking: every brand (yours included, treated like the others) read from the answers ---------- */
type Metric = { v: number | null; t: number | null };
export type RankingBrand = { k: string; n: string; logo: string; own: boolean; pid: string;
  vis: Metric; sov: Metric; pos: Metric; win: Metric; sent: Metric; answers: number; mentions: number };
const DAY_MS = 864e5;
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Index of the first time a brand appears in an answer (its name or its domain), -1 when it does not. */
function firstIndex(text: string, name: string, domain: string): number {
  const hits: number[] = [];
  const d = text.toLowerCase().indexOf(domain.toLowerCase());
  if (d >= 0) hits.push(d);
  if (name.length >= 3) {
    const m = new RegExp(`(^|[^\\p{L}\\p{N}])${reEsc(name)}(?![\\p{L}\\p{N}])`, 'iu').exec(text);
    if (m) hits.push(m.index + m[1].length);
  }
  return hits.length ? Math.min(...hits) : -1;
}
/**
 * One row per brand over the last 14 days of answers, each figure with its change against the 14 days before:
 * visibility (share of answers naming the brand), share of voice (its share of all brand mentions), position
 * (its average order of appearance among the brands an answer names), win rate (how often it comes ahead of another
 * brand, counted pair by pair) and sentiment (only where a verified quote exists, so only for your own brand).
 */
export function buildRanking(rows: StoredObservation[], keys: Set<string>, brand: string, domain: string, tracked: string[] = []): { days: number; from: string | null; to: string | null; brands: RankingBrand[]; series: RankingSeries } {
  const ok = rows.filter((r) => r.status === 'ok' && keys.has(assistantOf(r.model)?.k ?? ''));
  // the competitors the workspace's plan tracks (most named first); every competitor seen when none is given
  const domains = (tracked.length ? tracked.filter((d) => d && d !== domain) : [...new Set(ok.map((r) => r.competitor_domain).filter((d): d is string => !!d && d !== domain))]).slice(0, 24);
  const brands = [{ k: domain, n: brand || brandOf(domain), own: true }, ...domains.map((d) => ({ k: d, n: brandOf(d), own: false }))];
  const end = ok.reduce((m, r) => Math.max(m, Date.parse(r.created_at) || 0), 0);
  const DAYS = 30;
  const windows = [[end - DAYS * DAY_MS, end + 1], [end - 2 * DAYS * DAY_MS, end - DAYS * DAY_MS]];
  // the brands an answer names, in their order of appearance
  const seenOf = (r: StoredObservation) => {
    const raw = r.response_text ?? '';
    const text = raw.split((r.prompt.split('\n')[0] ?? '').trim() || '\u0000').join(' ');
    return brands.map((x, i) => {
      let at = firstIndex(text, x.n, x.k);
      const forced = x.own ? r.mentions_brand === true : r.competitor_domain === x.k;
      if (x.own && r.mentions_brand === false) at = -1;
      if (at < 0 && forced) at = 1e9 + (x.own && r.position ? r.position : 50) + i / 100;
      return { k: x.k, at };
    }).filter((s) => s.at >= 0).sort((p, q) => p.at - q.at);
  };
  const stats = windows.map(([a, b]) => {
    const inW = ok.filter((r) => { const t = Date.parse(r.created_at); return t >= a && t < b; });
    const acc = new Map(brands.map((x) => [x.k, { m: 0, pos: [] as number[], win: 0, loss: 0, sent: [] as number[] }]));
    for (const r of inW) {
      const seen = seenOf(r);
      seen.forEach((s, i) => { const a2 = acc.get(s.k)!; a2.m++; a2.pos.push(i + 1); });
      const order = new Map(seen.map((s, i) => [s.k, i]));
      for (const x of brands) {
        const me = order.get(x.k);
        for (const y of brands) {
          if (y.k === x.k) continue;
          const other = order.get(y.k);
          if (me === undefined && other === undefined) continue;
          const a2 = acc.get(x.k)!;
          if (me !== undefined && (other === undefined || me < other)) a2.win++; else a2.loss++;
        }
      }
      const quote = validatedQuote(r);
      if (quote && typeof r.sentiment === 'number') acc.get(domain)!.sent.push(r.sentiment);
    }
    const total = [...acc.values()].reduce((s, x) => s + x.m, 0);
    const round1 = (n: number) => Math.round(n * 10) / 10;
    return { n: inW.length, by: new Map([...acc].map(([k, x]) => [k, {
      m: x.m,
      vis: inW.length ? Math.round(x.m / inW.length * 100) : null,
      sov: total ? Math.round(x.m / total * 100) : null,
      pos: x.pos.length ? round1(x.pos.reduce((s, v) => s + v, 0) / x.pos.length) : null,
      win: x.win + x.loss ? Math.round(x.win / (x.win + x.loss) * 100) : null,
      sent: x.sent.length ? Math.round(x.sent.reduce((s, v) => s + v, 0) / x.sent.length) : null,
    }])) };
  });
  const [cur, prev] = stats;
  const series = buildSeries(ok, brands, end, seenOf);
  const pair = (k: string, f: 'vis' | 'sov' | 'pos' | 'win' | 'sent'): Metric => {
    const v = cur.by.get(k)![f], p = prev.n ? prev.by.get(k)![f] : null;
    return { v, t: v != null && p != null ? Math.round((v - p) * 10) / 10 : null };
  };
  return {
    days: DAYS, from: end ? new Date(end - DAYS * DAY_MS).toISOString() : null, to: end ? new Date(end).toISOString() : null,
    brands: brands.map((x) => ({ k: x.k, n: x.n, own: x.own, pid: '', logo: `/api/logo?domain=${encodeURIComponent(x.k)}`,
      vis: pair(x.k, 'vis'), sov: pair(x.k, 'sov'), pos: pair(x.k, 'pos'), win: pair(x.k, 'win'), sent: pair(x.k, 'sent'),
      answers: cur.n, mentions: cur.by.get(x.k)!.m })),
    series,
  };
}
export type RankingSeries = {
  days: string[];
  prompts: { t: string; i: string; d: 'easy' | 'medium' | 'hard' }[];
  /** [day index, prompt index, assistant, your brand named (1/0), answers, mentions per brand, position sum per brand, pair wins per brand, pair losses per brand] */
  rows: [number, number, string, number, number, number[], number[], number[], number[]][];
};
/**
 * The last 28 days of answers, grouped by day, prompt, assistant and whether your brand is named, so the page can
 * draw each brand's daily visibility, share of voice, position and mentions under any filter without a new request.
 * A prompt's difficulty is how many different brands its answers name: the more, the harder to be one of them.
 */
function buildSeries(ok: StoredObservation[], brands: { k: string; own: boolean }[], end: number,
  seenOf: (r: StoredObservation) => { k: string; at: number }[]): RankingSeries {
  if (!end) return { days: [], prompts: [], rows: [] };
  const DAYS = 30;
  const last = Date.UTC(new Date(end).getUTCFullYear(), new Date(end).getUTCMonth(), new Date(end).getUTCDate());
  const first = last - (DAYS - 1) * DAY_MS;
  const days = Array.from({ length: DAYS }, (_, i) => new Date(first + i * DAY_MS).toISOString().slice(0, 10));
  const index = new Map(brands.map((b, i) => [b.k, i]));
  const own = brands.find((b) => b.own)?.k;
  const pIdx = new Map<string, number>();
  const prompts: { t: string; i: string; answers: number; rivals: number }[] = [];
  const cells = new Map<string, [number, number, string, number, number, number[], number[], number[], number[]]>();
  for (const r of ok) {
    const t = Date.parse(r.created_at);
    if (!(t >= first)) continue;
    const day = Math.min(DAYS - 1, Math.floor((t - first) / DAY_MS));
    const text = (r.prompt.split('\n')[0] ?? r.prompt).trim();
    let p = pIdx.get(text);
    if (p === undefined) { p = prompts.length; pIdx.set(text, p); prompts.push({ t: text.slice(0, 180), i: intent(text), answers: 0, rivals: 0 }); }
    const seen = seenOf(r);
    const mine = seen.some((s) => s.k === own) ? 1 : 0;
    const a = assistantOf(r.model)?.k ?? '';
    const key = `${day}|${p}|${a}|${mine}`;
    let c = cells.get(key);
    if (!c) { c = [day, p, a, mine, 0, brands.map(() => 0), brands.map(() => 0), brands.map(() => 0), brands.map(() => 0)]; cells.set(key, c); }
    c[4]++;
    seen.forEach((s, i) => { const b = index.get(s.k)!; c![5][b]++; c![6][b] += i + 1; });
    // win rate, pair by pair, exactly as in the ranking: ahead of a brand named later or not named at all
    const order = new Map(seen.map((s, i) => [s.k, i]));
    brands.forEach((x, bi) => {
      const me = order.get(x.k);
      brands.forEach((y, bj) => {
        if (bi === bj) return;
        const other = order.get(y.k);
        if (me === undefined && other === undefined) return;
        if (me !== undefined && (other === undefined || me < other)) c![7][bi]++; else c![8][bi]++;
      });
    });
    prompts[p].answers++; prompts[p].rivals += seen.filter((s) => s.k !== own).length;
  }
  // difficulty: how many competitors an answer names on average (fewer than 1.5: easy, fewer than 3: medium)
  const crowd = (x: { answers: number; rivals: number }) => x.answers ? x.rivals / x.answers : 0;
  return { days, rows: [...cells.values()],
    prompts: prompts.map((x) => ({ t: x.t, i: x.i, d: crowd(x) < 1.5 ? 'easy' : crowd(x) < 3 ? 'medium' : 'hard' })) };
}

function verdict(r?: StoredObservation): string {
  if (!r || r.status !== 'ok' || typeof r.mentions_brand !== 'boolean') return r?.status === 'failed' ? 'f' : 'u';
  if (!r.mentions_brand) return 'n';
  if (!citedSources(r).some((c) => c.brand)) return 'm';
  return validatedQuote(r) && (r.sentiment ?? 50) < 60 ? 'r' : 'c';
}