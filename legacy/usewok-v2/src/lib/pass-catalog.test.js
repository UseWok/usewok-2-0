import { describe, it, expect } from 'bun:test';
import { PASS_CATALOG, passPrice } from './pack-catalog.js';

describe('one-time pass pricing (owner, Nov 18)', () => {
  it('30 days: Starter $89, Growth $169, Scale $299', () => {
    expect(PASS_CATALOG.map(p => passPrice(p, 30).price)).toEqual([89, 169, 299]);
  });
  it('90 days: $199, $369, $599 with the crossed-out 3-month price', () => {
    expect(PASS_CATALOG.map(p => passPrice(p, 90).price)).toEqual([199, 369, 599]);
    expect(PASS_CATALOG.map(p => passPrice(p, 90).was)).toEqual([267, 507, 897]);
  });
  it('the $89 base delivers 18 articles, 18 posts and 30 directories; directories are not tripled over 90 days', () => {
    const s = PASS_CATALOG[0];
    expect(passPrice(s, 30).articles).toBe(18); expect(passPrice(s, 30).posts).toBe(18); expect(passPrice(s, 30).directories).toBe(30);
    expect(passPrice(s, 90).articles).toBe(54); expect(passPrice(s, 90).directories).toBe(30);
  });
});
