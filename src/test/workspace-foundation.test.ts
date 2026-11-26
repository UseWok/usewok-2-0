import { describe, it, expect } from 'vitest';
import { aggregateWorkspaceMetrics, hourlyMentions, type SampledAnswer, type MetricsFilter } from '@/lib/workspace-metrics';
import { creditsForEuroCost, completedCreditDebit } from '@/lib/workspace-credit-math';

const filter: MetricsFilter = { workspaceId: 'w1', brandId: 'own', trackedBrandIds: ['rival'], brandDomain: 'example.com', from: '2026-11-26T00:00:00Z', to: '2026-11-26T23:59:59.999Z' };
const answer: SampledAnswer = { id: 'a1', workspaceId: 'w1', modelId: 'actual-provider-model', prompt: 'Which products solve this problem?', observedAt: '2026-11-26T11:00:00Z', status: 'completed', mentions: ['own', 'own', 'rival'], positions: { own: 2 }, sentiment: { own: { score: 50, evidence: 'Neutral factual description' } }, citations: [{ url: 'https://example.com/product', verified: true }, { url: 'https://example.com.evil.test/', verified: true }, { url: 'https://example.com/not-verified', verified: false }] };

describe('Workspace sampled response metrics', () => {
  it('counts each response mention once and deduplicates repeated result rows', () => { expect(aggregateWorkspaceMetrics([answer, answer], filter).mentions).toBe(1); });
  it('visibility uses successful responses only', () => {
    const r = aggregateWorkspaceMetrics([answer, { ...answer, id: 'a2', mentions: [] }, { ...answer, id: 'a3', status: 'failed' }], filter);
    expect(r.visibility).toBe(50); expect(r.successfulResponses).toBe(2);
  });
  it('shares the denominator between chart and competitor shares', () => { const r = aggregateWorkspaceMetrics([answer], filter); expect(r.shareOfVoice).toBe(50); expect(r.competitors[0]?.shareOfVoice).toBe(50); });
  it('keeps unknown ratios unavailable', () => { const r = aggregateWorkspaceMetrics([], filter); expect(r.visibility).toBeNull(); expect(r.shareOfVoice).toBeNull(); expect(r.averagePosition).toBeNull(); expect(r.sentiment).toBeNull(); expect(r.lastPrompt).toBeNull(); });
  it('uses evidence-backed neutral sentiment at 50 and valid ranked positions', () => { const r = aggregateWorkspaceMetrics([answer], filter); expect(r.sentiment).toBe(50); expect(r.averagePosition).toBe(2); });
  it('rejects sentiment without evidence and unranked positions', () => { const r = aggregateWorkspaceMetrics([{ ...answer, positions: { own: 0 }, sentiment: { own: { score: 90, evidence: '' } } }], filter); expect(r.averagePosition).toBeNull(); expect(r.sentiment).toBeNull(); });
  it('keeps only verified brand-domain citations', () => { expect(aggregateWorkspaceMetrics([answer], filter).citations).toEqual(['https://example.com/product']); });
  it('never attributes another workspace or model to the requested filter', () => { expect(aggregateWorkspaceMetrics([{ ...answer, workspaceId: 'w2' }], filter).mentions).toBe(0); expect(aggregateWorkspaceMetrics([answer], { ...filter, modelIds: ['different'] }).mentions).toBe(0); });
  it('distinguishes an observed zero from an hour without observations', () => { const hours = hourlyMentions([{ ...answer, mentions: [] }], filter, '2026-11-26'); expect(hours[10]?.mentions).toBeNull(); expect(hours[11]?.mentions).toBe(0); expect(hours[12]?.mentions).toBeNull(); });
  it('keeps the actual last prompt model and timestamp', () => { expect(aggregateWorkspaceMetrics([answer], filter).lastPrompt).toEqual({ prompt: answer.prompt, modelId: answer.modelId, observedAt: answer.observedAt }); });
  it('keeps hours outside a selected sub-period unavailable', () => { const hours = hourlyMentions([answer], { ...filter, from: '2026-11-26T11:00:00Z', to: '2026-11-26T12:00:00Z' }, '2026-11-26'); expect(hours[0]?.mentions).toBeNull(); expect(hours[11]?.mentions).toBe(1); expect(hours[23]?.mentions).toBeNull(); });
});
describe('Exact AI credit conversion', () => {
  it('charges exactly 0.465 credits for EUR 0.01 at 365 percent markup', () => { expect(creditsForEuroCost('0.01')).toBe('0.465'); });
  it('does not introduce binary float errors', () => { expect(creditsForEuroCost('0.000001')).toBe('0.0000465'); });
  it('records full cost of the final accepted request and clamps balance to zero', () => { expect(completedCreditDebit('0.1', '0.01')).toEqual({ creditsDebited: '0.465', availableCredits: '0' }); });
  it('blocks a request with zero available credits', () => { expect(() => completedCreditDebit('0', '0.01')).toThrow('Credits exhausted'); });
  it('rejects negative and malformed provider costs', () => { expect(() => creditsForEuroCost('-1')).toThrow(); expect(() => creditsForEuroCost('NaN')).toThrow(); });
});