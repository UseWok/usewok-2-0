// listAmount is the reference price (monthly × months) shown struck through in Stripe; amount is what is charged.
export const PRO_OFFERS = {
  pass_growth_30d: { amount: 16900, listAmount: 16900, currency: 'eur', days: 30, mode: 'payment' },
  pass_growth_90d: { amount: 34900, listAmount: 50700, currency: 'eur', days: 90, mode: 'payment' },
  pass_growth_365d: { amount: 99900, listAmount: 202800, currency: 'eur', days: 365, mode: 'payment' },
} as const;

export type ProPriceId = keyof typeof PRO_OFFERS;

export function proPriceIdForPeriod(period: number): ProPriceId {
  return period === 365 ? 'pass_growth_365d' : period === 90 ? 'pass_growth_90d' : 'pass_growth_30d';
}
