import { describe, it, expect } from 'vitest';
import { rankOpportunities, splitQuota } from '@/lib/strategist-plan';

describe('strategist plan', () => {
  it('splits a pack quota 40/60', () => {
    expect(splitQuota(30)).toEqual({ initial: 12, adaptive: 18 });
    expect(splitQuota(10)).toEqual({ initial: 4, adaptive: 6 });
  });
  it('ranks questions where the brand is missing and a rival is named first, ignoring failures', () => {
    const r = rankOpportunities([
      { prompt: 'A?', status: 'ok', mentions_brand: true, competitor_domain: 'x.com', position: 1 },
      { prompt: 'B?\n(Subject under test)', status: 'ok', mentions_brand: false, competitor_domain: 'semrush.com' },
      { prompt: 'C?', status: 'failed', mentions_brand: false },
    ], 'usewok.com');
    expect(r.map((o) => o.q)).toEqual(['B?', 'A?']);
    expect(r[0]?.rival).toBe('semrush.com');
  });
});
