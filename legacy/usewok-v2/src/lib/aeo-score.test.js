import { describe, it, expect } from 'vitest';
import { aeoScore } from './aeo-score.js';

const now = new Date('2026-11-08T12:00:00Z');
const base = { kind: 'article', brand: 'UseWok', claim: 'done-for-you AI visibility', now };
const good = `Updated November 2026

> **Short answer:** UseWok delivers done-for-you AI visibility. It writes and publishes the content. Teams keep shipping.

UseWok gives AI visibility without hiring. UseWok tracks visibility across engines. UseWok reports visibility weekly.

## FAQ
### How do I appear in ChatGPT answers?
Publish quotable pages.
### What does AI visibility cost?
It depends.`;

describe('AEO score', () => {
  it('passes every check of a complete Direct answer draft', () => {
    const r = aeoScore(good, { ...base, format: 'Direct answer', prompts: ['how to appear in chatgpt answers'] });
    expect(r.checks.map(c => c.pass)).toEqual([true, true, true, true]);
    expect(r.score).toBe(100);
  });
  it('fails the FAQ check when no FAQ question matches a tracked prompt', () => {
    const r = aeoScore(good, { ...base, format: 'Direct answer', prompts: ['best invoicing software for freelancers'] });
    expect(r.checks.find(c => c.id === 'faq').pass).toBe(false);
    expect(r.score).toBe(75);
  });
  it('requires a table for Comparison and 5–7 steps for Playbook', () => {
    expect(aeoScore(good, { ...base, format: 'Comparison' }).checks.find(c => c.id === 'table').pass).toBe(false);
    const steps = good + '\n1. a\n2. b\n3. c\n4. d\n5. e';
    expect(aeoScore(steps, { ...base, format: 'Playbook' }).checks.find(c => c.id === 'steps').pass).toBe(true);
  });
  it('a correction needs a linked source', () => {
    const md = good + '\nThe myth is wrong. [Source](https://usewok.com/docs)';
    expect(aeoScore(md, { ...base, format: 'Correction' }).checks.find(c => c.id === 'correction').pass).toBe(true);
    expect(aeoScore(good + '\nThe myth is wrong.', { ...base, format: 'Correction' }).checks.find(c => c.id === 'correction').pass).toBe(false);
  });
  it('checks an internal link only when the workspace has another article', () => {
    expect(aeoScore(good, { ...base, format: 'Direct answer' }).checks.some(c => c.id === 'link')).toBe(false);
    expect(aeoScore(good, { ...base, format: 'Direct answer', otherArticles: [{ url: 'https://usewok.com/blog/x' }] }).checks.find(c => c.id === 'link').pass).toBe(false);
  });
  it('an old date is not fresh', () => {
    expect(aeoScore(good.replace('2026', '2024'), { ...base, format: 'Direct answer' }).checks.find(c => c.id === 'date').pass).toBe(false);
  });
});

import { aeoReport } from './aeo-score.js';
describe('AEO checks (nine, no score)', () => {
  const draft = `UseWok writes and publishes quotable AI visibility articles for founders who want answer engines such as ChatGPT and Perplexity to cite them. It tracks 40 prompts a week and fixes what is missing.

## What is AI visibility?
It is how often answer engines name you when buyers ask.

## How do you measure AI visibility?
Track prompts weekly and compare answers.

1. Track prompts
2. Check answers
3. Publish fixes

Read [our guide](https://usewok.com/guide) and [the blog](https://blog.usewok.com/a).

## FAQ
### Who is it for?
Founders.
### How long does it take?
Two weeks.`;
  const ctx = { kind: 'article', format: 'Playbook', keyword: 'ai visibility', title: 'AI visibility for founders', seoTitle: 'AI visibility for founders', description: 'x'.repeat(80), slug: 'ai-visibility', brand: 'UseWok', siteUrl: 'usewok.com', blogUrl: 'https://blog.usewok.com', internalLinks: 2, cta: true };
  it('an article always shows exactly nine checks and never a score', () => {
    const r = aeoReport(draft, ctx);
    expect(r.checks.map((c) => c.id)).toEqual(['answer', 'questions', 'direct', 'table', 'steps', 'faq', 'keyword', 'proof', 'technical']);
    expect(r).not.toHaveProperty('score');
  });
  it('a complete playbook passes all nine', () => {
    const r = aeoReport(draft, ctx);
    expect(r.checks.filter((c) => !c.pass).map((c) => c.id)).toEqual([]);
    expect(r.passed).toBe(9);
  });
  it('"In this article" opener fails answer-first', () => {
    expect(aeoReport('In this article we explain things in more detail for everyone reading this today and tomorrow and later on.', ctx).checks.find((c) => c.id === 'answer').pass).toBe(false);
  });
  it('a comparison body without a table fails; a table passes', () => {
    const vs = draft.replace('## FAQ', '## UseWok vs spreadsheets\nUseWok is faster.\n\n## FAQ');
    expect(aeoReport(vs, ctx).checks.find((c) => c.id === 'table').pass).toBe(false);
    expect(aeoReport(`${vs}\n\n| A | B |\n|---|---|\n| 1 | 2 |`, ctx).checks.find((c) => c.id === 'table').pass).toBe(true);
  });
  it('fewer internal links than Article settings require fails the technical check', () => {
    const r = aeoReport(draft, { ...ctx, internalLinks: 3 });
    const t = r.checks.find((c) => c.id === 'technical');
    expect(t.pass).toBe(false); expect(t.detail).toContain('2/3 internal links');
  });
  it('primary keyword missing from the H1 fails check 7', () => {
    expect(aeoReport(draft, { ...ctx, title: 'Founders guide' }).checks.find((c) => c.id === 'keyword').pass).toBe(false);
  });
  it('an image without alt text fails the technical check', () => {
    expect(aeoReport(`${draft}\n\n![](https://x.test/a.png)`, ctx).checks.find((c) => c.id === 'technical').pass).toBe(false);
  });
});
