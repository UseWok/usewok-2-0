import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { buildExplorer, sampledAnswers, trackedCompetitors, validatedQuote, type StoredObservation } from '@/lib/server/scan-analytics';

const row: StoredObservation = {
  id: 'one', workspace_id: 'w', run_id: 'run', model: 'gpt-5-mini', prompt: 'Compare tools for small teams',
  created_at: '2026-11-27T12:00:00Z', status: 'ok', response_text: 'UseWok suits small teams.',
  mentions_brand: true, position: 2, sentiment: 80, sentiment_evidence: 'UseWok suits small teams.',
  competitor_domain: 'example.com', citations: [{ url: 'https://usewok.com/features', verified: true, brand: true }],
};
const build = (rows: StoredObservation[]) => buildExplorer(rows, 'w', 'UseWok', 'usewok.com', 'free', new Date('2026-11-27T14:00:00Z'));
describe('persisted Home / Explorer data', () => {
  it('hydrates the saved-page adapter without changing original provider text', () => {
    const w = { ttHomeMetrics: { explorer: build([row]) } } as Record<string, any>;
    runInNewContext(readFileSync('public/tt-explore-data.js', 'utf8'), { window: w });
    const data = w['ttExData']();
    expect(data.answer(data.prompts[0], 'chatgpt').text).toBe('UseWok suits small teams.');
    expect(data.quotes[0].p.id).toBe('one');
  });
  it('uses stored observations in detail charts and leaves missing months unavailable', () => {
    const w = { ttHomeMetrics: { explorer: build([row]) } } as Record<string, any>;
    runInNewContext(readFileSync('public/tt-explore-data.js', 'utf8'), { window: w });
    runInNewContext(readFileSync('public/tt-explore-detail-views.js', 'utf8'), { window: w });
    const data = w['ttExData']();
    const detail = w['ttPdViews'].derive(data, data.prompts[0]);
    expect(detail.rate).toBe(100);
    expect(detail.mention.at(-1)).toBe(100);
    expect(detail.mention[0]).toBeNull();
    expect(detail.src).toBeNull();
  });
  it('never includes another workspace observation', () => {
    expect(build([{ ...row, workspace_id: 'other' }]).prompts).toHaveLength(0);
    expect(sampledAnswers([{ ...row, workspace_id: 'other' }], 'w', 'usewok.com')).toHaveLength(0);
  });
  it('preserves the original prompt, response, actual model and timestamp', () => {
    const p = build([row]).prompts[0];
    expect(p?.t).toBe('Compare tools for small teams');
    expect(p?.res['chatgpt']).toMatchObject({ text: 'UseWok suits small teams.', model: 'gpt-5-mini', at: '2026-11-27T12:00:00Z', v: 'c' });
  });
  it('does not fabricate search volumes, markets, read counts, response times or fourteen runs', () => {
    const p = build([row]).prompts[0];
    expect(p?.vol).toBeNull();
    expect(p?.mk).toEqual([]);
    expect(p?.res['chatgpt']).toMatchObject({ secs: null, src: null });
    expect(p?.history).toHaveLength(1);
  });
  it('distinguishes a mention without citation from a cited response', () => {
    expect(build([{ ...row, citations: [] }]).prompts[0]?.res['chatgpt']?.v).toBe('m');
  });
  it('does not treat invalid extraction as a confirmed non-mention', () => {
    const bad = { ...row, mentions_brand: null };
    expect(build([bad]).prompts[0]?.sampled).toBe(0);
    expect(sampledAnswers([bad], 'w', 'usewok.com')[0]?.status).toBe('failed');
  });
  it('rejects quotations not present in the original answer or about an absent brand', () => {
    expect(validatedQuote({ ...row, sentiment_evidence: 'Invented praise' })).toBe('');
    expect(validatedQuote({ ...row, mentions_brand: false })).toBe('');
    expect(build([{ ...row, response_text: 'Other text' }]).quotes).toHaveLength(0);
  });
  it('exposes only genuinely executed pack assistants', () => {
    expect(build([row, { ...row, id: 'grok', model: 'grok-4.1-fast-non-reasoning' }]).models.map((m) => m.k)).toEqual(['chatgpt']);
  });
  it('keeps the one tracked competitor limit for Free and Starter', () => {
    const rows = [row, { ...row, id: 'two', competitor_domain: 'second.com' }];
    expect(trackedCompetitors(rows, 'usewok.com', 'free')).toEqual(['example.com']);
    expect(trackedCompetitors(rows, 'usewok.com', 'starter')).toEqual(['example.com']);
  });
  it('preserves real citation order and never labels cited sources as consulted pages', () => {
    const r = { ...row, citations: [
      { url: 'https://first.com/a', verified: true }, { url: 'https://second.com/b', verified: true },
      { url: 'https://first.com/c', verified: true }, { url: 'https://fake.com/a', verified: false },
    ] };
    expect(build([r]).prompts[0]?.srcs.map((s) => s[0])).toEqual(['first.com', 'second.com']);
    expect(build([r]).prompts[0]?.res['chatgpt']?.src).toBeNull();
  });
});