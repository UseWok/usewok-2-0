import { describe, it, expect } from 'vitest';
import { numberArticleHeadings } from '@/lib/article-outline';
import { sameOriginSupport, supportSeen, visitorIdentity } from '@/lib/support-visitor';

describe('article outline numbering', () => {
  it('numbers sections and nested headings without changing link IDs or inline formatting', () => {
    expect(numberArticleHeadings('<h2 id="core">Core</h2><h3>Setup</h3><h3><strong>Usage</strong></h3><h2>Next</h2>')).toBe('<h2 id="core">1. Core</h2><h3>1.1. Setup</h3><h3>1.2. <strong>Usage</strong></h3><h2>2. Next</h2>');
  });
  it('leaves the final Sources section and its descendants unnumbered', () => {
    expect(numberArticleHeadings('<h2>Core</h2><h2>Sources</h2><h3>Official references</h3>')).toBe('<h2>1. Core</h2><h2>Sources</h2><h3>Official references</h3>');
    expect(numberArticleHeadings('<h2>Core</h2><h2>9. Sources</h2>')).toBe('<h2>1. Core</h2><h2>Sources</h2>');
    expect(numberArticleHeadings('<h2>Core</h2><h2>Verified sources</h2>')).toBe('<h2>1. Core</h2><h2>Verified sources</h2>');
  });
  it('is idempotent and does not stop numbering a non-final section called Sources', () => {
    const html = '<h2>1. Sources</h2><h2>2. Conclusion</h2>';
    expect(numberArticleHeadings(numberArticleHeadings(html))).toBe(html);
  });
});

describe('private visitor support', () => {
  it('restores a browser identity without exposing its secret to browser scripts', async () => {
    const first = await visitorIdentity(new Request('https://usewok.com/api/support'));
    expect(first.cookie).toContain('HttpOnly; SameSite=Strict; Max-Age=31536000; Secure');
    const cookie = first.cookie?.split(';')[0];
    if (!cookie) throw new Error('Visitor cookie was not issued');
    const restored = await visitorIdentity(new Request('https://usewok.com/api/support', { headers: { cookie } }));
    expect(restored.id).toBe(first.id);
    expect(restored.cookie).toBeNull();
  });
  it('does not let a client-selected account UUID impersonate an owner', async () => {
    const id = '00000000-0000-4000-8000-000000000001';
    const visitor = await visitorIdentity(new Request('https://usewok.com/api/support', { headers: { cookie: `uw-support-visitor=${id}` } }));
    expect(visitor.id).not.toBe(id);
    expect(visitor.cookie).not.toBeNull();
  });
  it('gives different browser secrets separate private conversations', async () => {
    const a = await visitorIdentity(new Request('https://usewok.com/api/support', { headers: { cookie: `uw-support-visitor=${'a'.repeat(64)}` } }));
    const b = await visitorIdentity(new Request('https://usewok.com/api/support', { headers: { cookie: `uw-support-visitor=${'b'.repeat(64)}` } }));
    expect(a.id).not.toBe(b.id);
  });
  it('rejects cross-origin writes and writes without an Origin', () => {
    expect(sameOriginSupport(new Request('https://usewok.com/api/support', { headers: { origin: 'https://attacker.example' } }))).toBe(false);
    expect(sameOriginSupport(new Request('https://usewok.com/api/support'))).toBe(false);
    expect(sameOriginSupport(new Request('https://usewok.com/api/support', { headers: { origin: 'https://usewok.com' } }))).toBe(true);
  });
  it('only shows Seen after an actual admin read at or after the message', () => {
    expect(supportSeen('2026-11-28T07:00:00Z', null)).toBe(false);
    expect(supportSeen('2026-11-28T07:00:00Z', '2026-11-28T06:59:59Z')).toBe(false);
    expect(supportSeen('2026-11-28T07:00:00Z', '2026-11-28T07:00:00Z')).toBe(true);
  });
});