import { describe, it, expect } from 'vitest';
import { wantsOpportunities } from '../../supabase/functions/_shared/growth-intents.js';

describe('wantsOpportunities', () => {
  it('reads the store only on an explicit request', () => {
    expect(wantsOpportunities('Give me your recommendations')).toBe(true);
    expect(wantsOpportunities('Quelles sont mes opportunités ?')).toBe(true);
    expect(wantsOpportunities('What should I fix first?')).toBe(true);
    expect(wantsOpportunities('Donne-moi des idées d’articles')).toBe(true);
  });
  it('stays off for ordinary questions', () => {
    expect(wantsOpportunities('Reply with one word: ok')).toBe(false);
    expect(wantsOpportunities('Write a LinkedIn post about our launch')).toBe(false);
    expect(wantsOpportunities('What is my AI visibility score?')).toBe(false);
  });
});
