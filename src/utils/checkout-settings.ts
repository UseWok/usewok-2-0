// Stripe decides which of these methods are eligible for the buyer and account.
// PayPal removed: Stripe pins it above the card form.
// Card (including Apple Pay) and Link stay first; Klarna and Amazon Pay removed (owner: Stripe pinned them at the top).
export const CHECKOUT_PAYMENT_METHODS = [
  'card', // includes Apple Pay and Google Pay wallets
  'link',
] as const;

// Owner rule: softly rounded corners, not the most rounded (pill) style.
export const CHECKOUT_BORDER_STYLE = 'rounded' as const;

// Owner-selected hosted Checkout action colour.
export const CHECKOUT_BUTTON_COLOR = '#0074d4' as const;

// Checkout does not accept an entered promotion code alongside a preset discount.
export function checkoutDiscountOptions(couponId?: string) {
  return couponId ? { discounts: [{ coupon: couponId }] } : { allow_promotion_codes: true as const };
}
