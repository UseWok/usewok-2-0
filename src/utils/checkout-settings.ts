// Stripe decides which of these methods are eligible for the buyer and account.
// Card (including Apple Pay) and Link stay first; the other requested methods follow.
export const CHECKOUT_PAYMENT_METHODS = [
  'card',
  'link',
  'paypal',
  'klarna',
  'revolut_pay',
  'pay_by_bank',
  'wero',
  'amazon_pay',
] as const;

// Stripe's "pill" branding option is its most rounded border style.
export const CHECKOUT_BORDER_STYLE = 'pill' as const;
