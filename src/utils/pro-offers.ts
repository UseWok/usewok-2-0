export const PRO_OFFERS = {
  pass_growth_30d: { amount: 16900, currency: 'eur', days: 30, mode: 'payment' },
  pass_growth_90d: { amount: 34900, currency: 'eur', days: 90, mode: 'payment' },
} as const;

export type ProPriceId = keyof typeof PRO_OFFERS;
