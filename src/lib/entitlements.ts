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

/** AI engines queried per pack (order = pack cards in public/tt-plans.js). Free gets Starter's engines. */
export type Engine = 'chatgpt' | 'gemini' | 'copilot' | 'perplexity' | 'google' | 'grok' | 'claude';
// same order and counts as the pricing cards: 3, 6 and 7 assistants
const STARTER_ENGINES: Engine[] = ['chatgpt', 'gemini', 'google'];
export const PACK_ENGINES: Record<Pack, Engine[]> = {
  free: STARTER_ENGINES,
  starter: STARTER_ENGINES,
  pro: [...STARTER_ENGINES, 'copilot', 'perplexity', 'grok'],
  business: [...STARTER_ENGINES, 'copilot', 'perplexity', 'grok', 'claude'],
};

/** Discovery questions per scan: owner rule, free 15, every paid pack 20. */
export const PACK_QUESTIONS: Record<Pack, number> = { free: 15, starter: 20, pro: 20, business: 20 };