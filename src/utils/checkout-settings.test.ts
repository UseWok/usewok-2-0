import { describe, expect, it } from 'vitest';
import { CHECKOUT_BORDER_STYLE, CHECKOUT_PAYMENT_METHODS, checkoutDiscountOptions } from './checkout-settings';

describe('Stripe checkout presentation', () => {
  it('enables native promotion codes without a preset discount', () => {
    expect(checkoutDiscountOptions()).toEqual({ allow_promotion_codes: true });
  });
  it('preserves pack/referral discounts without incompatible promotion-code configuration', () => {
    expect(checkoutDiscountOptions('friend10')).toEqual({ discounts: [{ coupon: 'friend10' }] });
  });
  it('offers only card (Apple Pay, Google Pay) and Link', () => {
    expect([...CHECKOUT_PAYMENT_METHODS]).toEqual([
      'card',
      'link',
    ]);
  });

  it('uses rounded, not pill, corners', () => {
    expect(CHECKOUT_BORDER_STYLE).toBe('rounded');
  });
});
