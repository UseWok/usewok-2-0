/** Pack entitlements. Numbers mirror the published pack cards (public/tt-plans.js). */
export type Pack = 'free' | 'starter' | 'pro' | 'business';

export const PACK_ALLOWANCE: Record<Pack, number> = {
  free: 200,
  starter: 200,
  pro: 450,
  business: 1000,
};

export const PACK_COMPETITORS: Record<Pack, number> = {
  free: 1,
  starter: 1,
  pro: 5,
  business: 10,
};

/** Product codes are historical: the Pro pack still ships as pass_growth_*. */
export function packFromProductCode(code: string | null | undefined): Pack {
  const c = String(code ?? '').toLowerCase();
  if (c.includes('business')) return 'business';
  if (c.includes('growth') || c.includes('pro')) return 'pro';
  if (c.includes('starter')) return 'starter';
  return 'free';
}

/** Only a paid, fulfilled order that has not ended counts as the active pack. */
export function packFromOrders(
  orders: { status: string; fulfillment_status: string | null; ends_at: string | null; code: string | null }[],
  now = new Date(),
): Pack {
  const at = now.getTime();
  const live = orders.filter((o) =>
    o.status === 'paid' && o.fulfillment_status === 'completed' &&
    (!o.ends_at || Date.parse(o.ends_at) > at));
  const order: Pack[] = ['business', 'pro', 'starter'];
  for (const pack of order) if (live.some((o) => packFromProductCode(o.code) === pack)) return pack;
  return 'free';
}
