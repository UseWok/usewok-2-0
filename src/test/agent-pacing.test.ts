import { describe, expect, it } from 'vitest';
import { articlesDue, cleanArticleHtml, PACK_ARTICLES_PER_MONTH } from '@/lib/agent-pacing';

describe('agent pacing', () => {
  it('spreads the monthly quota over the month', () => {
    expect(articlesDue(18, new Date(Date.UTC(2026, 10, 1)))).toBe(1);
    expect(articlesDue(18, new Date(Date.UTC(2026, 10, 15)))).toBe(9);
    expect(articlesDue(18, new Date(Date.UTC(2026, 10, 30)))).toBe(18);
  });
  it('free pack gets no automatic articles', () => {
    expect(articlesDue(PACK_ARTICLES_PER_MONTH.free)).toBe(0);
  });
  it('strips scripts and handlers', () => {
    expect(cleanArticleHtml('<p onclick="x()">a</p><script>alert(1)</script>')).toBe('<p>a</p>');
  });
});
