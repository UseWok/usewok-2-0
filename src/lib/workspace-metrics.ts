/** Actual sampled responses only. Callers must supply authorized, workspace-scoped rows. */
export interface SampledAnswer {
  id: string;
  workspaceId: string;
  modelId: string;
  prompt: string;
  observedAt: string;
  status: 'completed' | 'failed';
  mentions: string[];
  positions: Record<string, number | null>;
  /** Contextual rubric scores supported by evidence, not model-wide sentiment. */
  sentiment: Record<string, { score: number; evidence: string } | null>;
  citations: { url: string; verified: boolean }[];
}

export interface MetricsFilter {
  workspaceId: string;
  brandId: string;
  trackedBrandIds: string[];
  brandDomain: string;
  from: string;
  to: string;
  modelIds?: string[];
}

export function brandCitation(url: string, domain: string): boolean {
  try {
    const u = new URL(url);
    const host = domain.toLowerCase().replace(/^www\./, '');
    return u.protocol === 'https:' && !u.username && !u.password &&
      (u.hostname === host || u.hostname.endsWith(`.${host}`));
  } catch { return false; }
}

/** One aggregation supplies both chart and competitor shares, with identical filters. */
export function aggregateWorkspaceMetrics(rows: SampledAnswer[], f: MetricsFilter) {
  const from = Date.parse(f.from), to = Date.parse(f.to);
  if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) throw new Error('Invalid observation period');
  const unique = new Map<string, SampledAnswer>();
  for (const row of rows) {
    const at = Date.parse(row.observedAt);
    if (row.workspaceId !== f.workspaceId || row.status !== 'completed' || !Number.isFinite(at) ||
      at < from || at > to || (f.modelIds && !f.modelIds.includes(row.modelId))) continue;
    unique.set(row.id, row);
  }
  const samples = [...unique.values()].sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));
  const brands = [...new Set([f.brandId, ...f.trackedBrandIds])];
  const counts = Object.fromEntries(brands.map(id => [id, samples.filter(s => s.mentions.includes(id)).length]));
  const mentions = counts[f.brandId] ?? 0;
  const allMentions = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const shares = Object.fromEntries(brands.map(id => [id, allMentions ? (counts[id] ?? 0) / allMentions * 100 : null]));
  const positions: number[] = [], sentiments: number[] = [], citations = new Set<string>();
  for (const sample of samples) {
    if (sample.mentions.includes(f.brandId)) {
      const position = sample.positions[f.brandId];
      if (typeof position === 'number' && Number.isInteger(position) && position > 0) positions.push(position);
      const sentiment = sample.sentiment[f.brandId];
      if (sentiment && sentiment.evidence.trim() && Number.isFinite(sentiment.score) && sentiment.score >= 0 && sentiment.score <= 100) sentiments.push(sentiment.score);
    }
    for (const citation of sample.citations) {
      if (citation.verified && brandCitation(citation.url, f.brandDomain)) citations.add(citation.url);
    }
  }
  const last = samples.at(-1);
  return {
    successfulResponses: samples.length,
    mentions,
    visibility: samples.length ? mentions / samples.length * 100 : null,
    shareOfVoice: shares[f.brandId] ?? null,
    competitors: brands.filter(id => id !== f.brandId).map(id => ({ brandId: id, mentions: counts[id] ?? 0, shareOfVoice: shares[id] ?? null })),
    averagePosition: positions.length ? positions.reduce((a, b) => a + b, 0) / positions.length : null,
    sentiment: sentiments.length ? sentiments.reduce((a, b) => a + b, 0) / sentiments.length : null,
    citations: [...citations],
    lastPrompt: last ? { prompt: last.prompt, modelId: last.modelId, observedAt: last.observedAt } : null,
  };
}

/** No sample means null, not an invented zero or decorative bar height. */
export function hourlyMentions(rows: SampledAnswer[], f: MetricsFilter, day: string) {
  const start = Date.parse(`${day}T00:00:00Z`);
  if (!Number.isFinite(start)) throw new Error('Invalid UTC day');
  return Array.from({ length: 24 }, (_, hour) => {
    const at = start + hour * 3600000;
    const from = Math.max(at, Date.parse(f.from)), to = Math.min(at + 3599999, Date.parse(f.to));
    if (from > to) return { observedAt: new Date(at).toISOString(), mentions: null };
    const result = aggregateWorkspaceMetrics(rows, { ...f, from: new Date(from).toISOString(), to: new Date(to).toISOString() });
    return { observedAt: new Date(at).toISOString(), mentions: result.successfulResponses ? result.mentions : null };
  });
}