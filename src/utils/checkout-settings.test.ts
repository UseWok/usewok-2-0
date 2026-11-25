import { describe, expect, it } from 'vitest';
import { CHECKOUT_BORDER_STYLE, CHECKOUT_PAYMENT_METHODS } from './checkout-settings';

describe('Stripe checkout presentation', () => {
  it('offers card, Link and every additional payment method requested by the owner', () => {
    expect([...CHECKOUT_PAYMENT_METHODS]).toEqual([
      'card',
      'link',
      'paypal',
      'klarna',
      'revolut_pay',
      'pay_by_bank',
      'wero',
      'amazon_pay',
    ]);
  });

  it('uses Stripe’s most rounded border option', () => {
    expect(CHECKOUT_BORDER_STYLE).toBe('pill');
  });
});
