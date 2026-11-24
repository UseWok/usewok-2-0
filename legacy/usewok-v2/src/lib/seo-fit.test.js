import { test, expect } from 'bun:test';
import { fitTitle, fitDescription, fitSlug, suffixedSlug } from '../../supabase/functions/_shared/seo-fit.js';

test('SEO title never exceeds 60 characters and has no ellipsis', () => {
  const t = fitTitle('How to Check Whether ChatGPT, Claude and Gemini Recommend Your SaaS in 2026');
  expect(t.length).toBeLessThanOrEqual(60); expect(t).not.toContain('…'); expect(t).toBe('How to Check Whether ChatGPT, Claude and Gemini Recommend');
});
test('meta description never exceeds 160 characters', () => {
  const d = fitDescription('Run six unbranded buyer questions in fresh sessions on ChatGPT, Claude and Gemini. Record each full answer and classify it with one four-part rule so the result means something.');
  expect(d.length).toBeLessThanOrEqual(160); expect(d.endsWith('.')).toBe(true);
});
test('slug never exceeds 75 characters and is never cut mid-word', () => {
  const s = fitSlug('How to Check Whether ChatGPT, Claude and Gemini Recommend Your SaaS: A Six-Step Audit');
  expect(s.length).toBeLessThanOrEqual(75); expect(s).toBe('how-to-check-whether-chatgpt-claude-and-gemini-recommend-your-saas-a-six');
  expect(suffixedSlug(s, 2).length).toBeLessThanOrEqual(75);
});
test('short values are kept as they are', () => { expect(fitTitle('Short title')).toBe('Short title'); expect(fitSlug('my-post')).toBe('my-post'); });
