import { describe, expect, it } from 'vitest';
import { currencyForCountry, currencySymbol } from '@/lib/currency';
import {
  affiliateCommissionCents,
  affiliateSimulatorCommission,
  affiliateSimulatorRevenue,
  summarizeAffiliateCommissions,
} from '@/lib/affiliate';

describe('localized currency', () => {
  it('uses EUR for European Union countries', () => {
    expect(currencyForCountry('FR')).toBe('eur');
    expect(currencyForCountry('de')).toBe('eur');
  });
  it('uses USD for the United States, other markets, and missing country data', () => {
    expect(currencyForCountry('US')).toBe('usd');
    expect(currencyForCountry('JP')).toBe('usd');
    expect(currencyForCountry(undefined)).toBe('usd');
  });
  it('keeps the same number and changes only the symbol', () => {
    expect(`${currencySymbol('eur')}299`).toBe('€299');
    expect(`${currencySymbol('usd')}299`).toBe('$299');
  });
});

describe('affiliate one-time pack commissions', () => {
  it('calculates 20% from the confirmed amount paid', () => {
    expect(affiliateCommissionCents(29900)).toBe(5980);
  });
  it('rounds the 299 reference pack commission to 60 for the simulator', () => {
    expect(affiliateSimulatorCommission()).toBe(60);
  });
  it('calculates estimated revenue dynamically from referred sales', () => {
    expect(affiliateSimulatorRevenue(3)).toBe(180);
    expect(affiliateSimulatorRevenue(0)).toBe(0);
  });
  it('counts a confirmed checkout only once and excludes non-paid orders', () => {
    const paid = { id: 'order-1', status: 'paid', amount_paid_cents: 29900, currency: 'eur', stripe_checkout_session_id: 'cs_test_1' };
    const result = summarizeAffiliateCommissions([
      paid,
      { ...paid, id: 'duplicate-row' },
      { ...paid, id: 'refunded', status: 'refunded', stripe_checkout_session_id: 'cs_test_2' },
    ]);
    expect(result.eur).toEqual({ sales: 1, commissionCents: 5980 });
    expect(result.usd).toEqual({ sales: 0, commissionCents: 0 });
  });
});
