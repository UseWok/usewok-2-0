import { aggregateWorkspaceMetrics, brandCitation, hourlyMentions, type SampledAnswer } from '@/lib/workspace-metrics';
import { assistantOf } from '@/lib/server/scan-analytics';
import { PACK_COMPETITORS, type Pack } from '@/lib/entitlements';

const DAY = 86_400_000;

function dayKey(at: string): string { return at.slice(0, 10); }

/** Observations are the only source: nothing here is invented when evidence is missing. */
export function buildHomeMetrics(
  rows: SampledAnswer[],
  input: { workspaceId: string; brandId: string; brandName: string; brandDomain: string; competitorIds: string[]; pack: Pack; status: string; now?: Date },
) {
  const now = input.now ?? new Date();
  const midnight = Date.parse(now.toISOString().slice(0, 10) + 'T00:00:00Z');
  const to = now.toISOString();
  const from = new Date(midnight - 29 * DAY).toISOString();
  rows = [...new Map(rows.filter((r) => r.workspaceId === input.workspaceId && Date.parse(r.observedAt) <= now.getTime()).map((r) => [r.id, r])).values()];
  const filter = {
    workspaceId: input.workspaceId, brandId: input.brandId, trackedBrandIds: input.competitorIds,
    brandDomain: input.brandDomain, from, to,
  };
  const current = aggregateWorkspaceMetrics(rows, filter);
  const previous = aggregateWorkspaceMetrics(rows, {
    ...filter,
    from: new Date(midnight - 59 * DAY).toISOString(),
    to: new Date(midnight - 29 * DAY - 1).toISOString(),
  });

  const daily = [];
  const assistants = new Map<string, {name:string; total:number; mentions:number}>();
  for (let i = 29; i >= 0; i--) {
    const day = new Date(now.getTime() - i * DAY).toISOString().slice(0, 10);
    const dayRows = rows.filter((r) => r.workspaceId === input.workspaceId && dayKey(r.observedAt) === day);
    const observed = dayRows.some((r) => r.status === 'completed');
    for (const r of dayRows) {
      if (r.status !== 'completed') continue;
      const name = assistantOf(r.modelId)?.n || r.modelId;
      const group = assistants.get(name) || {name, total:0, mentions:0};
      group.total++;
      if (r.mentions.includes(input.brandId)) group.mentions++;
      assistants.set(name, group);
    }
    daily.push({
      citations: observed ? dayRows.reduce((count, r) => count + (r.status === 'completed' ? r.citations.filter(c => c.verified && brandCitation(c.url, input.brandDomain)).length : 0), 0) : null,
      date: day,
      available: observed,
      mentions: observed ? dayRows.filter((r) => r.status === 'completed' && r.mentions.includes(input.brandId)).length : null,
    });
  }

  const today = dayKey(to), yesterday = new Date(now.getTime() - DAY).toISOString().slice(0, 10);
  const hour = (day: string) => hourlyMentions(rows, filter, day).map((h) => ({
    hour: new Date(h.observedAt).getUTCHours(), available: h.mentions !== null, mentions: h.mentions,
  }));

  // Rolling hourly window: the browser picks the last 24 slots ending at its current hour, so 48 lets it shift without a refetch.
  const hourStart = Math.floor(now.getTime() / 3600000) * 3600000;
  const rolling = Array.from({ length: 48 }, (_, i) => {
    const at = hourStart - (47 - i) * 3600000;
    const slot = rows.filter((r) => r.workspaceId === input.workspaceId && r.status === 'completed'
      && Date.parse(r.observedAt) >= at && Date.parse(r.observedAt) < at + 3600000);
    return { at: new Date(at).toISOString(), mentions: slot.length ? slot.filter((r) => r.mentions.includes(input.brandId)).length : null };
  });
  const dailyFor = (id: string) => daily.map((d) => (d.available
    ? rows.filter((r) => r.workspaceId === input.workspaceId && r.status === 'completed' && dayKey(r.observedAt) === d.date && r.mentions.includes(id)).length
    : null));

  const share = current.shareOfVoice;
  const competitors = [
    { name: input.brandName || input.brandDomain, domain: input.brandDomain, you: true,
      shareOfVoice: share === null ? null : Number(share.toFixed(1)),
      mentions: current.successfulResponses ? current.mentions : null, avgPosition: current.averagePosition === null ? null : Number(current.averagePosition.toFixed(1)),
      sentiment: current.sentiment === null ? null : Math.round(current.sentiment), trend: null as 'up' | 'down' | null, series: dailyFor(input.brandId) },
    ...current.competitors.map((c) => ({
      name: c.brandId, domain: c.brandId, you: false,
      shareOfVoice: c.shareOfVoice === null ? null : Number(c.shareOfVoice.toFixed(1)),
      mentions: current.successfulResponses ? c.mentions : null, avgPosition: null as number | null, sentiment: null as number | null, trend: null as 'up' | 'down' | null, series: dailyFor(c.brandId),
    })),
  ];

  const limit = PACK_COMPETITORS[input.pack];
  const visible = [competitors[0], ...competitors.slice(1).filter((c) => !c.you).sort((a, b) => (b.mentions ?? 0) - (a.mentions ?? 0)).slice(0, limit)];

  const kpi = (value: number | null, previousValue: number | null, hint: string) => ({
    value: current.successfulResponses ? value : null, available: current.successfulResponses > 0 && value !== null,
    previous: previous.successfulResponses ? previousValue : null, hint: !previous.successfulResponses || previousValue === null ? 'No earlier data yet' : hint,
  });
  const pct = (v: number | null) => (v === null ? null : Number(v.toFixed(1)));

  return {
    status: input.status,
    generatedAt: now.toISOString(),
    filter: { model: 'all', period: '30d' },
    kpis: {
      mentions: kpi(current.mentions, previous.mentions, `${previous.mentions} in the previous 30 days`),
      shareOfVoice: kpi(pct(share), pct(previous.shareOfVoice), `${pct(previous.shareOfVoice)}% in the previous 30 days`),
      citations: kpi(current.citations.length, previous.citations.length, `${previous.citations.length} in the previous 30 days`),
      avgPosition: kpi(current.averagePosition === null ? null : Number(current.averagePosition.toFixed(1)),
        previous.averagePosition === null ? null : Number(previous.averagePosition.toFixed(1)),
        `${previous.averagePosition?.toFixed(1)} in the previous 30 days`),
      sentiment: kpi(current.sentiment === null ? null : Math.round(current.sentiment),
        previous.sentiment === null ? null : Math.round(previous.sentiment),
        `${previous.sentiment === null ? 'No' : Math.round(previous.sentiment)} in the previous 30 days`),
      lostPrompts: kpi(current.successfulResponses - current.mentions,
        previous.successfulResponses - previous.mentions,
        `${previous.successfulResponses - previous.mentions} in the previous 30 days`),
      visibility: kpi(pct(current.visibility), pct(previous.visibility),
        `${current.mentions} of ${current.successfulResponses} analyzed answers`),
      lastPrompt: { value: current.lastPrompt ? current.lastPrompt.prompt.split('\n')[0] : null, available: !!current.lastPrompt },
    },
    daily,
    assistants: Array.from(assistants.values()).sort((a,b) => b.mentions/b.total - a.mentions/a.total),
    hourly: { today: hour(today), yesterday: hour(yesterday), rolling },
    competitors: visible,
    models: [...new Set(rows.map((r) => r.modelId))],
    limit,
  };
}