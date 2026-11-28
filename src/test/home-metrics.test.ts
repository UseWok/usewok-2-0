import { describe, expect, it } from 'vitest';
import { buildHomeMetrics, homeMetricsRevision } from '@/lib/server/home-metrics.server';
import type { SampledAnswer } from '@/lib/workspace-metrics';

const now = new Date('2026-11-26T14:20:00Z');
const row = (id: string, at: string, mentions: string[]): SampledAnswer => ({
  id, workspaceId: 'w', modelId: 'm', prompt: 'p', observedAt: at, status: 'completed', mentions,
  positions: {}, sentiment: {}, citations: [],
});
const build = (rows: SampledAnswer[]) => buildHomeMetrics(rows, {
  workspaceId: 'w', brandId: 'me.com', brandName: 'Me', brandDomain: 'me.com', competitorIds: ['rival.com'], pack: 'free', status: 'ready', now,
});

describe('home metrics revision', () => {
  it('stays identical when only the request clock would change', () => {
    const input = { workspaceId: 'w', runId: 'run', runStatus: 'completed', count: 4, latestId: 'obs', latestAt: '2026-11-01T00:00:00Z' };
    expect(homeMetricsRevision(input)).toBe('v1:w:run:completed:4:obs:2026-11-01T00:00:00Z');
    expect(homeMetricsRevision(input)).toBe(homeMetricsRevision({ ...input }));
    expect(homeMetricsRevision({ ...input, count: 5 })).not.toBe(homeMetricsRevision(input));
  });
});

describe('home metrics', () => {
  it('does not report zero values or trends before any successful observation', () => {
    const m = build([]);
    expect(m.kpis.mentions).toMatchObject({ value: null, available: false, previous: null });
    expect(m.kpis.citations.value).toBeNull();
    expect(m.kpis.lostPrompts.value).toBeNull();
  });
  it('keeps a confirmed zero distinct from unavailable data', () => {
    expect(build([row('1', '2026-11-26T12:05:00Z', [])]).kpis.mentions).toMatchObject({ value: 0, available: true, previous: null });
  });
  it('deduplicates responses consistently in the KPI, daily and hourly charts', () => {
    const r = row('same', '2026-11-26T12:05:00Z', ['me.com']);
    const m = build([r, r]);
    expect(m.kpis.mentions.value).toBe(1);
    expect(m.daily.at(-1)?.mentions).toBe(1);
    expect(m.hourly.today[12]?.mentions).toBe(1);
  });
  it('includes the first calendar day regardless of its observation hour', () => {
    expect(build([row('1', '2026-10-28T01:00:00Z', ['me.com'])]).kpis.mentions.value).toBe(1);
  });
  it('counts each distinct response mentioning the brand once', () => {
    const m = build([row('1', '2026-11-26T12:05:00Z', ['me.com']), row('2', '2026-11-26T12:10:00Z', ['me.com', 'rival.com']), row('3', '2026-11-26T12:15:00Z', [])]);
    expect(m.kpis.mentions.value).toBe(2);
  });
  it('puts an observation in its real hour of the rolling window and leaves other hours unavailable', () => {
    const m = build([row('1', '2026-11-26T12:05:00Z', ['me.com'])]);
    const r = m.hourly.rolling;
    expect(r).toHaveLength(48);
    expect(r.at(-1)?.at).toBe('2026-11-26T14:00:00.000Z');
    expect(r.find((s) => s.at === '2026-11-26T12:00:00.000Z')?.mentions).toBe(1);
    expect(r.find((s) => s.at === '2026-11-26T13:00:00.000Z')?.mentions).toBeNull();
  });
  it('gives competitors a 30-day series with nulls before the first scan', () => {
    const m = build([row('1', '2026-11-26T12:05:00Z', ['me.com', 'rival.com'])]);
    const rival = m.competitors.find((c) => c?.domain === 'rival.com');
    expect(rival?.series.at(-1)).toBe(1);
    expect(rival?.series[0]).toBeNull();
  });
});
