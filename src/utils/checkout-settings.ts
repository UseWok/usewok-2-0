// Stripe decides which of these methods are eligible for the buyer and account.
// Card (including Apple Pay) and Link stay first; Klarna and Amazon Pay removed (owner: Stripe pinned them at the top).
export const CHECKOUT_PAYMENT_METHODS = [
  'card',
  'link',
  'paypal',
  'revolut_pay',
  'pay_by_bank',
  'wero',
] as const;

// Stripe's "pill" branding option is its most rounded border style.
export const CHECKOUT_BORDER_STYLE = 'pill' as const;
