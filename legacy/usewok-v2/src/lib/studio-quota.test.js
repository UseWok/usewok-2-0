import { describe, expect, it } from 'vitest';
import { quotaLine } from './studio-quota';

describe('Brand Studio article quota', () => {
  it('shows articles left out of the plan total, never credits', () => {
    expect(quotaLine('article', { total: 18, used: 6, left: 12 })).toBe('Articles left: 12/18');
  });
  it('uses posts for post slots', () => {
    expect(quotaLine('post', { total: 18, used: 0, left: 18 })).toBe('Posts left: 18/18');
  });
  it('never shows a negative or fractional count', () => {
    expect(quotaLine('article', { total: 18, used: 19, left: -1 })).toBe('Articles left: 0/18');
  });
});

import { articleMeter } from './studio-quota';
describe('website menu article meter', () => {
  it('shows used / limit with what is left, never credits', () => {
    expect(articleMeter({ article: { total: 18, used: 16, left: 2 } })).toEqual({ used: 16, limit: 18, left: 2, pct: (16 / 18) * 100 });
  });
  it('clamps to the plan and hides when the plan has no articles', () => {
    expect(articleMeter({ article: { total: 4, used: 9, left: 0 } }).pct).toBe(100);
    expect(articleMeter({ article: { total: 0, used: 0, left: 0 } })).toBeNull();
    expect(articleMeter(null)).toBeNull();
  });
});
