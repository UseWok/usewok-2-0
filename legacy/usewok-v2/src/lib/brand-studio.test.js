import { describe, expect, test } from 'bun:test';
import { ARTICLE_FORMATS, STUDIO_SUGGESTIONS, suggestionsEligible, studioSubdomain, studioScope } from '../../supabase/functions/_shared/brand-studio-rules.js';
describe('Brand Studio rules', () => {
  test('only accounts created after activation receive suggestions', () => {
    const activation = '2026-11-06T09:00:00Z';
    expect(suggestionsEligible('2026-11-06T08:59:59Z', activation)).toBe(false);
    expect(suggestionsEligible(activation, activation)).toBe(false);
    expect(suggestionsEligible('2026-11-06T09:00:01Z', activation)).toBe(true);
  });
  test('new accounts receive exactly 15 ideas, not generated articles', () => expect(STUDIO_SUGGESTIONS).toBe(15));
  test('all requested formats are available', () => expect(ARTICLE_FORMATS).toHaveLength(11));
  test('reserved and invalid subdomains cannot be claimed', () => {
    expect(studioSubdomain('admin')).toBe(null); expect(studioSubdomain('../other')).toBe(null); expect(studioSubdomain('profound')).toBe('profound');
  });
  test('account and brand scopes remain distinct', () => {
    expect(studioScope('owner','brand-a')).not.toBe(studioScope('owner','brand-b'));
    expect(studioScope('owner',null,'free-a')).not.toBe(studioScope('other',null,'free-a'));
  });
});
import { studioSubdomainFor } from '../../supabase/functions/_shared/brand-studio-rules.js';
describe('default blog name from the company name', () => {
  test('kebab-cases the company name', () => { expect(studioSubdomainFor('Online Notepad')).toBe('online-notepad'); expect(studioSubdomainFor('Café Ünity!')).toBe('cafe-unity'); });
  test('never returns a reserved or too-short name', () => { expect(studioSubdomainFor('Admin')).toBe('admin-blog'); expect(studioSubdomainFor('X')).toBe('x-blog'); expect(studioSubdomainFor('')).toBe(null); });
});
