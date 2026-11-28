// Stripe decides which of these methods are eligible for the buyer and account.
// PayPal removed: Stripe pins it above the card form.
// Card (including Apple Pay) and Link stay first; Klarna and Amazon Pay removed (owner: Stripe pinned them at the top).
export const CHECKOUT_PAYMENT_METHODS = [
  'card',
  'link',
  'revolut_pay',
  'pay_by_bank',
] as const;

// Moderately rounded corners, as on the owner's reference checkout.
export const CHECKOUT_BORDER_STYLE = 'rounded' as const;

// Checkout does not accept an entered promotion code alongside a preset discount.
export function checkoutDiscountOptions(couponId?: string) {
  return couponId ? { discounts: [{ coupon: couponId }] } : { allow_promotion_codes: true as const };
}
