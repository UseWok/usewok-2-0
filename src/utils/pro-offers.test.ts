import { describe, expect, it } from 'vitest';
import { PRO_OFFERS } from './pro-offers';

describe('UseWok Pro test offers', () => {
  it('keeps the existing 30-day Pro price at 169 € with no subscription', () => {
    expect(PRO_OFFERS.pass_growth_30d).toEqual({ amount: 16900, currency: 'eur', days: 30, mode: 'payment' });
  });

  it('keeps the existing 90-day Pro price at 349 € with no subscription', () => {
    expect(PRO_OFFERS.pass_growth_90d).toEqual({ amount: 34900, currency: 'eur', days: 90, mode: 'payment' });
  });

  it('does not expose another price or an automatic-renewal variant', () => {
    expect(Object.keys(PRO_OFFERS)).toEqual(['pass_growth_30d', 'pass_growth_90d']);
    expect(Object.values(PRO_OFFERS).every((offer) => offer.mode === 'payment')).toBe(true);
  });
});
