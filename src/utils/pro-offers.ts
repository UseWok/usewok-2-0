import { currencySymbol, type Currency } from '@/lib/currency';

// listAmount is the reference price (monthly × months) shown struck through in Stripe; amount is what is charged.
// Base IDs remain attached to the existing products and entitlements. USD uses fixed, separate Stripe prices.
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
export type ProPriceId = keyof typeof PRO_OFFERS;

export function passPriceId(plan: PassPlan, period: number): ProPriceId {
  if (plan === 'pro') return proPriceIdForPeriod(period);
  const d = period === 365 ? '365d' : period === 90 ? '90d' : '30d';
  return `pass_${plan}_${d}` as ProPriceId;
}

export function proPriceIdForPeriod(period: number): ProPriceId {
  return period === 365 ? 'pass_growth_365d' : period === 90 ? 'pass_growth_90d' : 'pass_growth_30d';
}

export function stripePriceIdFor(priceId: ProPriceId, currency: Currency): string {
  return `${priceId}_${currency}`;
}

export function offerFor(priceId: ProPriceId, currency: Currency) {
  return { ...PRO_OFFERS[priceId], currency, stripePriceId: stripePriceIdFor(priceId, currency) };
}

const money = (cents: number, currency: Currency) => `${currencySymbol(currency)}${(cents / 100).toFixed(2)}`;

// Shown only on the Pro 1-month checkout: what 1 month costs when taking the 3-month pack, and the saving.
export function proMonthlyUpsell(currency: Currency = 'eur'): { perMonth: string; save: string; message: string } {
  const m = PRO_OFFERS.pass_growth_30d.amount;
  const q = PRO_OFFERS.pass_growth_90d.amount;
  const perMonth = money(Math.round(q / 3), currency);
  const save = money(m * 3 - q, currency);
  return { perMonth, save, message: `Save ${save} with the 3-month pack: ${perMonth}/month instead of ${money(m, currency)}.` };
}

// Friend referral: 10% off the first payment of a 1-month pack only, rounded to the euro/dollar like the pages show it.
export const REFERRAL_RATE = 0.1;
export function referralDiscount(priceId: ProPriceId): number {
  const offer = PRO_OFFERS[priceId];
  if (offer.days !== 30) return 0;
  return offer.amount - Math.round((offer.amount / 100) * (1 - REFERRAL_RATE)) * 100;
}

// Admin promotion (percent_off, amount_off, first_payment) applied to the charged amount, rounded to the
// whole euro/dollar exactly like the pricing cards (public/tt-plans.js promoOn) so page and Stripe always match.
export type ActivePromo = { id: string; name: string; kind: string; value: number | string; applies_to: string; ends_at: string };
const PERIOD_BY_DAYS: Record<number, string> = { 30: 'monthly', 90: 'quarterly', 365: 'yearly' };
export function promoAmount(amount: number, days: number, promo: ActivePromo | null | undefined, now = Date.now()): number {
  if (!promo || !(Date.parse(promo.ends_at) > now)) return amount;
  const v = Number(promo.value) || 0;
  if (v <= 0) return amount;
  const covers = promo.kind === 'first_payment' || ((promo.kind === 'percent_off' || promo.kind === 'amount_off') && (promo.applies_to === 'all' || promo.applies_to === PERIOD_BY_DAYS[days]));
  if (!covers) return amount;
  const units = amount / 100;
  const next = promo.kind === 'amount_off' ? Math.round(units - v) : Math.round(units * (1 - Math.min(v, 95) / 100));
  return Math.max(1, next) * 100;
}

// Same one-line descriptions as the pricing page cards; also written on the Stripe products.
export const PLAN_DESCRIPTIONS = {
  starter: 'Unlock new opportunities and build your visibility across AI.',
  pro: 'Accelerate your AI visibility with intelligent, automated growth strategies.',
  business: 'Lead your market and build unrivaled authority across AI.',
} as const;
export function planOfPrice(priceId: ProPriceId): PassPlan {
  return priceId.startsWith('pass_growth') ? 'pro' : priceId.startsWith('pass_starter') ? 'starter' : 'business';
}
