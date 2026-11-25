// listAmount is the reference price (monthly × months) shown struck through in Stripe; amount is what is charged.
export const PRO_OFFERS = {
  pass_growth_30d: { amount: 16900, listAmount: 16900, currency: 'eur', days: 30, mode: 'payment' },
  pass_growth_90d: { amount: 34900, listAmount: 50700, currency: 'eur', days: 90, mode: 'payment' },
  pass_growth_365d: { amount: 99900, listAmount: 202800, currency: 'eur', days: 365, mode: 'payment' },
  pass_starter_30d: { amount: 8900, listAmount: 8900, currency: 'eur', days: 30, mode: 'payment' },
  pass_starter_90d: { amount: 18900, listAmount: 26700, currency: 'eur', days: 90, mode: 'payment' },
  pass_starter_365d: { amount: 49900, listAmount: 106800, currency: 'eur', days: 365, mode: 'payment' },
  pass_business_30d: { amount: 29900, listAmount: 29900, currency: 'eur', days: 30, mode: 'payment' },
  pass_business_90d: { amount: 62900, listAmount: 89700, currency: 'eur', days: 90, mode: 'payment' },
  pass_business_365d: { amount: 179900, listAmount: 358800, currency: 'eur', days: 365, mode: 'payment' },
} as const;

export type PassPlan = 'starter' | 'pro' | 'business';

export function passPriceId(plan: PassPlan, period: number): ProPriceId {
  if (plan === 'pro') return proPriceIdForPeriod(period);
  const d = period === 365 ? '365d' : period === 90 ? '90d' : '30d';
  return `pass_${plan}_${d}` as ProPriceId;
}

export type ProPriceId = keyof typeof PRO_OFFERS;

export function proPriceIdForPeriod(period: number): ProPriceId {
  return period === 365 ? 'pass_growth_365d' : period === 90 ? 'pass_growth_90d' : 'pass_growth_30d';
}
