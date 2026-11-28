import { describe, expect, it } from 'vitest';
import { buildHomeInsights } from '@/lib/server/home-insights.server';

const base = {
  id: 'o1', prompt: 'Which tool should a small team choose?\n(Subject under test: UseWok)', status: 'ok',
  mentions_brand: false, position: null, competitor_domain: 'semrush.com', sentiment: 35,
  sentiment_evidence: 'Limited independent evidence', citations: [], response_text: '{"evidence":"Limited independent evidence"}',
};

describe('Home smart insights', () => {
  it('uses a real missed prompt and verified competitor without inventing a customer profile', () => {
    const cards = buildHomeInsights([base], 'usewok.com');
    expect(cards.find((c) => c.kind === 'missing')).toMatchObject({ available: true, body: 'Which tool should a small team choose?' });
    expect(cards.find((c) => c.kind === 'competitor')).toMatchObject({ available: true, domain: 'semrush.com' });
    expect(cards.find((c) => c.kind === 'customer')).toMatchObject({ available: false, body: 'No verified data yet.' });
  });

  it('only exposes source cards for a verified citation of the customer domain', () => {
    const cards = buildHomeInsights([{ ...base, citations: [{ url: 'https://usewok.com/features', verified: true, brand: true }] }], 'usewok.com');
    expect(cards.find((c) => c.kind === 'links')).toMatchObject({ available: true, sourceUrl: 'https://usewok.com/features' });
  });

  it('never assigns the absent brand a recommendation barrier or mistakes negative tone for factual inaccuracy', () => {
    const cards = buildHomeInsights([base], 'usewok.com');
    expect(cards.find((c) => c.kind === 'reservation')?.available).toBe(false);
    expect(cards.find((c) => c.kind === 'wrong')?.available).toBe(false);
  });
  it('reports the most cited company page with genuine frequency', () => {
    const rows = [1, 2].map((n) => ({ ...base, id: String(n), citations: [{ url: 'https://usewok.com/features', verified: true, brand: true }] }));
    rows.push({ ...base, id: '3', citations: [{ url: 'https://usewok.com/pricing', verified: true, brand: true }] });
    expect(buildHomeInsights(rows, 'usewok.com').find((c) => c.kind === 'links')).toMatchObject({ sourceUrl: 'https://usewok.com/features', body: '/features · 2 citations · 67% of observed brand citations.' });
  });
  it('does not turn unverified sentiment text into a quotation', () => {
    const cards = buildHomeInsights([{ ...base, response_text: '{"evidence":"Different text"}' }], 'usewok.com');
    expect(cards.find((c) => c.kind === 'wrong')?.available).toBe(false);
    expect(cards.find((c) => c.kind === 'reservation')?.available).toBe(false);
  });
});
