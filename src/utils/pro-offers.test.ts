import { describe, expect, it } from 'vitest';
import { PRO_OFFERS, proPriceIdForPeriod } from './pro-offers';
import { isPaymentsEnvironment } from './payment-environment';

describe('UseWok Pro test offers', () => {
  it('30-day pass is 169 € one-time, no discount', () => {
    expect(PRO_OFFERS.pass_growth_30d).toMatchObject({ amount: 16900, listAmount: 16900, days: 30, mode: 'payment' });
  });
  it('90-day pass is 349 € one-time against 3 × 169 €', () => {
    expect(PRO_OFFERS.pass_growth_90d).toMatchObject({ amount: 34900, listAmount: 50700, days: 90, mode: 'payment' });
  });
  it('1-year pass is 999 € one-time against 12 × 169 €', () => {
    expect(PRO_OFFERS.pass_growth_365d).toMatchObject({ amount: 99900, listAmount: 202800, days: 365, mode: 'payment' });
  });
  it('never offers automatic renewal', () => {
    expect(Object.values(PRO_OFFERS).every((o) => o.mode === 'payment' && o.currency === 'eur')).toBe(true);
  });
  it('maps each pricing period to its pass', () => {
    expect([30, 90, 365].map(proPriceIdForPeriod)).toEqual(['pass_growth_30d', 'pass_growth_90d', 'pass_growth_365d']);
  });
  it('accepts both test and live Stripe environments after go-live', () => {
    expect(isPaymentsEnvironment('sandbox')).toBe(true);
    expect(isPaymentsEnvironment('live')).toBe(true);
  });
  it('rejects missing or unknown payment environments', () => {
    expect(isPaymentsEnvironment(undefined)).toBe(false);
    expect(isPaymentsEnvironment('production')).toBe(false);
  });
});
