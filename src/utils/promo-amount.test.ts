import { describe, expect, it } from 'vitest';
import { promoAmount } from './pro-offers';
const end = new Date(Date.now() + 86400000).toISOString();
const P = (kind: string, value: number, applies_to = 'all') => ({ id: 'p', name: 'Black Friday', kind, value, applies_to, ends_at: end });
describe('admin promotion charged by Stripe', () => {
  it('-50% on all plans halves the EUR 169 pack to 85', () => expect(promoAmount(16900, 30, P('percent_off', 50))).toBe(8500));
  it('-70% on yearly applies to the 999 annual pack', () => expect(promoAmount(99900, 365, P('percent_off', 70, 'yearly'))).toBe(30000));
  it('a yearly promotion leaves the monthly pack unchanged', () => expect(promoAmount(16900, 30, P('percent_off', 70, 'yearly'))).toBe(16900));
  it('20 EUR off removes 20 EUR', () => expect(promoAmount(34900, 90, P('amount_off', 20))).toBe(32900));
  it('an ended promotion changes nothing', () => expect(promoAmount(16900, 30, { ...P('percent_off', 50), ends_at: '2000-01-01' })).toBe(16900));
});
