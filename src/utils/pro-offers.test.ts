import { describe, expect, it } from 'vitest';
import { PRO_OFFERS, offerFor, passPriceId, proMonthlyUpsell, proPriceIdForPeriod, stripePriceIdFor } from './pro-offers';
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
  it('uses fixed USD price IDs with identical numerical amounts', () => {
    expect(stripePriceIdFor('pass_business_30d', 'usd')).toBe('pass_business_30d_usd');
    expect(offerFor('pass_business_30d', 'usd')).toMatchObject({ amount: 29900, currency: 'usd', days: 30 });
    expect(offerFor('pass_business_30d', 'eur')).toMatchObject({ amount: 29900, currency: 'eur', days: 30, stripePriceId: 'pass_business_30d_eur' });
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

describe('Starter and Business passes', () => {
  it('charge the advertised one-time prices', () => {
    expect([30, 90, 365].map((p) => PRO_OFFERS[passPriceId('starter', p)].amount)).toEqual([8900, 18900, 49900]);
    expect([30, 90, 365].map((p) => PRO_OFFERS[passPriceId('business', p)].amount)).toEqual([29900, 62900, 179900]);
  });
  it('show the monthly price times the months as reference', () => {
    expect(PRO_OFFERS.pass_starter_365d.listAmount).toBe(8900 * 12);
    expect(PRO_OFFERS.pass_business_90d.listAmount).toBe(29900 * 3);
  });
});

describe('Pro 1-month upsell', () => {
  it('shows 1 month at €116.33 on the 3-month pack and a €158 saving', () => {
    expect(proMonthlyUpsell()).toMatchObject({ perMonth: '€116.33', save: '€158.00' });
  });
});

import { referralDiscount } from './pro-offers';
import { isValidReferralCode } from '@/lib/referral-code';

describe('friend referral', () => {
  it('takes 10% off monthly packs only, rounded to the euro as the pages show it', () => {
    expect(referralDiscount('pass_starter_30d')).toBe(900); // 89 € → 80 €
    expect(referralDiscount('pass_growth_30d')).toBe(1700); // 169 € → 152 €
    expect(referralDiscount('pass_business_30d')).toBe(3000); // 299 € → 269 €
    expect(referralDiscount('pass_growth_90d')).toBe(0);
    expect(referralDiscount('pass_business_365d')).toBe(0);
  });
  it('accepts only well-formed codes with a correct check character', () => {
    // UW + ABCDE: sum = 10*3+11*4+12*5+13*6+14*7 = 310 → 310 % 34 = 4 → "4"
    expect(isValidReferralCode('UWABCDE4')).toBe(true);
    expect(isValidReferralCode('UWABCDE5')).toBe(false);
    expect(isValidReferralCode('uwabcde4')).toBe(false);
    expect(isValidReferralCode(undefined)).toBe(false);
  });
});
