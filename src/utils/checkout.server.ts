import { type StripeEnv, createStripeClient } from '@/lib/stripe.server';
import { offerFor, referralDiscount, promoAmount, planOfPrice, PLAN_DESCRIPTIONS, type ActivePromo, type ProPriceId } from '@/utils/pro-offers';
import type { Currency } from '@/lib/currency';
import { isValidReferralCode } from '@/lib/referral-code';
import { CHECKOUT_BORDER_STYLE, CHECKOUT_BUTTON_COLOR, CHECKOUT_PAYMENT_METHODS, checkoutDiscountOptions } from '@/utils/checkout-settings';

export type ProCheckoutInput = {
  priceId: ProPriceId;
  currency: Currency;
  environment: StripeEnv;
  returnUrl: string;
  cancelUrl: string;
  userId: string;
  email: string;
  referralCode?: string | undefined;
};

// Same-origin only; anything else falls back to the workspace pricing view.
export function safeBackUrl(origin: string, back: unknown): string {
  try {
    const u = new URL(String(back || ''), origin);
    if (u.origin === origin && !u.pathname.startsWith('/checkout')) return u.toString();
  } catch { /* ignore */ }
  return `${origin}/workspace?view=pricing`;
}

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) throw new Error('Invalid userId');
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data[0]) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data[0]) {
      const customer = existing.data[0];
      if (options.userId && customer.metadata?.['userId'] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

export async function startProCheckout({ priceId, currency, environment, returnUrl, cancelUrl, userId, email, referralCode }: ProCheckoutInput): Promise<{ url: string }> {
  const data = { priceId, currency, environment };
      const offer = offerFor(data.priceId, data.currency);
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const { data: product, error: productError } = await supabaseAdmin
        .from('products')
        .select('id, code, active, default_duration_days, stripe_price_id')
        .eq('stripe_price_id', data.priceId)
        .eq('active', true)
        .eq('type', 'one_time')
        .maybeSingle();
      if (productError) throw productError;
      if (!product || product.default_duration_days !== offer.days) throw new Error('This offer is not available');

      const stripe = createStripeClient(data.environment);
      const prices = await stripe.prices.list({ lookup_keys: [offer.stripePriceId], active: true });
      const stripePrice = prices.data[0];
      if (!stripePrice) throw new Error('Price not found');
      if (stripePrice.type !== 'one_time') throw new Error('Automatic renewal is not enabled for this offer');
      if (stripePrice.unit_amount !== offer.listAmount || stripePrice.currency !== offer.currency) {
        throw new Error('The configured price does not match the current offer');
      }

      const productId = typeof stripePrice.product === 'string' ? stripePrice.product : stripePrice.product.id;
      const stripeProduct = await stripe.products.retrieve(productId);
      const customerId = await resolveOrCreateCustomer(stripe, { email, userId: userId });
      const purchaseRef = crypto.randomUUID();
      // Show the reference price struck through with the saving, so the buyer sees list − discount = total.
      // The admin promotion shown on the pricing cards is charged identically, named after the event.
      let promo: ActivePromo | null = null;
      try {
        const { publicConfig } = await import('@/v2/admin-preview/public-config.mjs');
        const { data: draft } = await supabaseAdmin.from('usewok_v2_admin_draft').select('payload').eq('id', 1).single();
        promo = draft ? ((publicConfig(draft.payload) as { promo?: ActivePromo | null }).promo ?? null) : null;
      } catch { promo = null; }
      const promoCharged = promoAmount(offer.amount, offer.days, promo);
      const promoLive = promoCharged < offer.amount;
      const desc = PLAN_DESCRIPTIONS[planOfPrice(data.priceId)];
      if (stripeProduct.description !== desc) await stripe.products.update(productId, { description: desc }).catch(() => undefined);
      const discount = offer.listAmount - promoCharged;
      let couponId: string | undefined;
      if (discount > 0) {
        const pct = Math.round((discount / offer.listAmount) * 100);
        couponId = promoLive ? `usewok_${offer.stripePriceId}_${String(promo?.id).replace(/[^\w-]/g, '').slice(0, 40)}_${discount}` : `usewok_${offer.stripePriceId}_save_${discount}`;
        try {
          await stripe.coupons.retrieve(couponId);
        } catch {
          await stripe.coupons.create({
            id: couponId,
            amount_off: discount,
            currency: offer.currency,
            duration: 'once',
            name: promoLive ? `${promo?.name || 'Promotion'} -${pct}%` : `Save ${pct}%`,
          });
        }
      }

      // Friend referral: 10% off the first payment of a 1-month pack, applied by Stripe and shown in its summary.
      let refOff = 0;
      const validReferralCode = referralCode && isValidReferralCode(referralCode) ? referralCode : null;
      if (discount <= 0 && validReferralCode && referralDiscount(data.priceId) > 0) {
        const { count } = await supabaseAdmin.from('orders').select('id', { count: 'exact', head: true })
          .eq('customer_id', userId).eq('environment', data.environment).in('status', ['paid', 'refunded']);
        if (!count) {
          refOff = referralDiscount(data.priceId);
          couponId = `usewok_referral10_${offer.stripePriceId}_${refOff}`;
          try {
            await stripe.coupons.retrieve(couponId);
          } catch {
            await stripe.coupons.create({ id: couponId, amount_off: refOff, currency: offer.currency, duration: 'once', name: 'Friend referral -10%' });
          }
        }
      }
      const chargedAmount = promoCharged - refOff;

      const session = await stripe.checkout.sessions.create({
        // Name only, no description; the struck-through reference price only on discounted packs.
        line_items: [{ price: stripePrice.id, quantity: 1 }],
        // Native subscription upsells require recurring prices; these passes remain one-time.
        ...checkoutDiscountOptions(couponId),
        mode: 'payment',
        // Stripe-hosted page: the only mode that shows the brand icon. Leaving it returns to pricing (no 404).
        ui_mode: 'hosted_page',
        success_url: returnUrl,
        cancel_url: cancelUrl,
        customer: customerId,
        client_reference_id: userId,
        // Remove only the artificial zero rate; do not change applicable tax calculation settings.
        payment_method_types: [...CHECKOUT_PAYMENT_METHODS],
        // The owner's Stripe branding, applied identically in test and live, with the UseWok logo as icon.
        branding_settings: {
          display_name: 'UseWok',
          background_color: '#ffffff',
          button_color: CHECKOUT_BUTTON_COLOR,
          font_family: 'default',
          border_style: CHECKOUT_BORDER_STYLE,
          icon: { type: 'url', url: 'https://usewok.com/logo.png' },
        },
        metadata: {
          userId: userId,
          priceId: data.priceId,
          accessDays: String(offer.days),
          purchaseRef,
          managed_payments: 'false',
          promotionCodesAllowed: couponId ? 'false' : 'true',
          ...(validReferralCode && { referralCode: validReferralCode }),
        },
        payment_intent_data: {
          description: stripeProduct.name,
          metadata: {
            userId: userId,
            priceId: data.priceId,
            accessDays: String(offer.days),
            purchaseRef,
          },
        },
      } as Parameters<typeof stripe.checkout.sessions.create>[0]);

      const { error: pendingError } = await supabaseAdmin.from('pending_checkouts').insert({
        purchase_ref: purchaseRef,
        checkout_session_id: session.id,
        email,
        plan_id: data.priceId,
        mode: 'payment',
        amount_total: chargedAmount,
        currency: offer.currency,
        environment: data.environment,
        status: 'pending',
        claimed_by_user_id: userId,
        claimed_at: new Date().toISOString(),
      });
      if (pendingError) throw pendingError;
      if (!session.url) throw new Error('Stripe did not return a checkout page');

      return { url: session.url };
}
