import { describe, expect, it } from 'bun:test';
import { aeoChecks, kebabSlug, markdownImages, moveImage, removeImage, slugTaken, SEO_LIMITS } from './studio-seo';

describe('studio SEO limits', () => {
  it('uses Google-style limits: title 60, description 160, slug 75', () => {
    expect(SEO_LIMITS).toEqual({ title: 60, description: 160, slug: 75 });
  });
  it('makes lowercase kebab slugs capped at 75 characters', () => {
    expect(kebabSlug('  Best CRM Tools — 2026 Édition! ')).toBe('best-crm-tools-2026-edition');
    expect(kebabSlug('a'.repeat(80)).length).toBe(75);
    expect(kebabSlug('word '.repeat(30)).endsWith('-')).toBe(false);
  });
  it('flags a slug already used by another article only', () => {
    const items = [{ id: '1', kind: 'article', seo: { slug: 'best-crm' } }, { id: '2', kind: 'post', seo: { slug: 'x-post' } }];
    expect(slugTaken('Best CRM', items, '9')).toBe(true);
    expect(slugTaken('best-crm', items, '1')).toBe(false);
    expect(slugTaken('x-post', items, '9')).toBe(false);
  });
});

describe('AEO checklist', () => {
  it('scores 100 when every check passes', () => {
    const body = '# Title\n\nShort answer: UseWok ships 18 articles a month.\n\n## What is it?\n\nIt has 3 parts and 12 steps in total here.\n\n## How much does it cost?\n\nIt costs 89 dollars for the full pack today.\n\n- one\n- two\n\n## FAQ\n\nAnswered in 2 days by the whole team.';
    expect(aeoChecks(body).score).toBe(100);
  });
  it('reports failing checks plainly on an empty body', () => {
    const r = aeoChecks('');
    expect(r.score).toBe(0);
    expect(r.checks.find((c) => c.id === 'answer').label).toBe('No opening paragraph yet');
  });
});

describe('article images', () => {
  const body = 'a\n\n![one](https://x/1.png)\n\nb\n\n![two](https://x/2.png)';
  it('reorders images without touching text', () => {
    expect(moveImage(body, 1, 0)).toBe('a\n\n![two](https://x/2.png)\n\nb\n\n![one](https://x/1.png)');
  });
  it('removes one image', () => {
    expect(markdownImages(removeImage(body, 0)).map((i) => i.alt)).toEqual(['two']);
  });
});
