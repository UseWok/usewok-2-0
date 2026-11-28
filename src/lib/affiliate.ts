import type { Currency } from './currency';

export const AFFILIATE_RATE = 0.2;
export const AFFILIATE_REFERENCE_PACK_CENTS = 29900;

export function affiliateCommissionCents(amountPaidCents: number): number {
  if (!Number.isSafeInteger(amountPaidCents) || amountPaidCents <= 0) return 0;
  return Math.round(amountPaidCents * AFFILIATE_RATE);
}

export function affiliateSimulatorCommission(): number {
  return Math.round((AFFILIATE_REFERENCE_PACK_CENTS / 100) * AFFILIATE_RATE);
}

export function affiliateSimulatorRevenue(sales: number): number {
  if (!Number.isFinite(sales) || sales <= 0) return 0;
  return Math.floor(sales) * affiliateSimulatorCommission();
}

export type AffiliateOrder = {
  id: string;
  status: string;
  amount_paid_cents: number;
  currency: string;
  stripe_checkout_session_id: string | null;
};

export function summarizeAffiliateCommissions(orders: AffiliateOrder[]) {
  const seen = new Set<string>();
  const result: Record<Currency, { sales: number; commissionCents: number }> = {
    eur: { sales: 0, commissionCents: 0 },
    usd: { sales: 0, commissionCents: 0 },
  };
  for (const order of orders) {
    if (order.status !== 'paid') continue;
    const key = order.stripe_checkout_session_id || order.id;
    if (seen.has(key)) continue;
    seen.add(key);
    const currency: Currency = order.currency.toLowerCase() === 'eur' ? 'eur' : 'usd';
    result[currency].sales += 1;
    result[currency].commissionCents += affiliateCommissionCents(order.amount_paid_cents);
  }
  return result;
}
