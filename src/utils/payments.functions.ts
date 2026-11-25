import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from '@/lib/stripe.server';
import { PRO_OFFERS, type ProPriceId } from '@/utils/pro-offers';
import { isPaymentsEnvironment } from '@/utils/payment-environment';

type CheckoutInput = {
  priceId: ProPriceId;
  returnUrl: string;
  environment: StripeEnv;
};

type CheckoutSessionResult = { url: string } | { error: string };

function errorMessage(error: unknown): string {
  const stripeMessage = getStripeErrorMessage(error);
  if (stripeMessage !== 'Stripe request failed') return stripeMessage;
  return error instanceof Error ? error.message : stripeMessage;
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
    if (found.data.length) return found.data[0]!.id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0]!;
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

export const createCheckoutSession = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: CheckoutInput) => {
    if (!(data.priceId in PRO_OFFERS)) throw new Error('This price is not available');
    if (!isPaymentsEnvironment(data.environment)) throw new Error('Invalid payment environment');
    return data;
  })
  .handler(async ({ data, context }): Promise<CheckoutSessionResult> => {
    try {
      const offer = PRO_OFFERS[data.priceId];
      const request = getRequest();
      const requestOrigin = new URL(request.url).origin;
      const returnUrl = new URL(data.returnUrl);
      if (returnUrl.origin !== requestOrigin || returnUrl.pathname !== '/checkout/return') {
        throw new Error('Invalid return URL');
      }

      const { data: authData, error: authError } = await context.supabase.auth.getUser();
      if (authError || !authData.user) throw new Error('Your session has expired. Please sign in again.');
      const email = authData.user.email;
      if (!email) throw new Error('Your account needs an email address');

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
      const prices = await stripe.prices.list({ lookup_keys: [data.priceId], active: true });
      const stripePrice = prices.data[0];
      if (!stripePrice) throw new Error('Price not found');
      if (stripePrice.type !== 'one_time') throw new Error('Automatic renewal is not enabled for this offer');
      if (stripePrice.unit_amount !== offer.amount || stripePrice.currency !== offer.currency) {
        throw new Error('The configured price does not match the current offer');
      }

      const productId = typeof stripePrice.product === 'string' ? stripePrice.product : stripePrice.product.id;
      const stripeProduct = await stripe.products.retrieve(productId);
      const customerId = await resolveOrCreateCustomer(stripe, { email, userId: context.userId });
      const purchaseRef = crypto.randomUUID();
      // Show the reference price struck through with the saving, so the buyer sees list − discount = total.
      const discount = offer.listAmount - offer.amount;
      let couponId: string | undefined;
      if (discount > 0) {
        couponId = `usewok_${data.priceId}_save_${discount}`;
        try {
          await stripe.coupons.retrieve(couponId);
        } catch {
          await stripe.coupons.create({
            id: couponId,
            amount_off: discount,
            currency: offer.currency,
            duration: 'once',
            name: `Save ${Math.round((discount / offer.listAmount) * 100)}%`,
          });
        }
      }

      const session = await stripe.checkout.sessions.create({
        line_items: [discount > 0
          ? { price_data: { currency: offer.currency, product: productId, unit_amount: offer.listAmount, tax_behavior: stripePrice.tax_behavior ?? undefined }, quantity: 1 }
          : { price: stripePrice.id, quantity: 1 }],
        ...(couponId && { discounts: [{ coupon: couponId }] }),
        mode: 'payment',
        // Stripe-hosted page: the only mode that shows the brand icon. Leaving it returns to pricing (no 404).
        ui_mode: 'hosted_page',
        success_url: data.returnUrl,
        cancel_url: `${requestOrigin}/pricing`,
        customer: customerId,
        client_reference_id: context.userId,
        managed_payments: { enabled: true },
        // The owner's Stripe branding, applied identically in test and live, with the UseWok logo as icon.
        branding_settings: {
          display_name: 'UseWok',
          background_color: '#2d2f34',
          button_color: '#1502cf',
          font_family: 'inter',
          border_style: 'rounded',
          icon: { type: 'url', url: 'https://usewok.com/logo.png' },
        },
        // Stripe Climate's badge is shown by Stripe itself once Climate is enabled on the account (custom_text is rejected with managed payments).
        metadata: {
          userId: context.userId,
          priceId: data.priceId,
          accessDays: String(offer.days),
          purchaseRef,
          managed_payments: 'true',
        },
        payment_intent_data: {
          description: stripeProduct.name,
          metadata: {
            userId: context.userId,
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
        amount_total: offer.amount,
        currency: offer.currency,
        environment: data.environment,
        status: 'pending',
        claimed_by_user_id: context.userId,
        claimed_at: new Date().toISOString(),
      });
      if (pendingError) throw pendingError;
      if (!session.url) throw new Error('Stripe did not return a checkout page');

      return { url: session.url };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  });

type CheckoutReturnResult = {
  status: 'pending' | 'paid' | 'failed';
  paymentStatus: string;
  priceId: string | null;
  accessEndsAt: string | null;
} | { error: string };

export const getCheckoutReturn = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { sessionId: string; environment: StripeEnv }) => {
    if (!/^cs_(test|live)_[a-zA-Z0-9]+$/.test(data.sessionId)) throw new Error('Invalid session ID');
    if (!isPaymentsEnvironment(data.environment)) throw new Error('Invalid payment environment');
    return data;
  })
  .handler(async ({ data, context }): Promise<CheckoutReturnResult> => {
    try {
      const stripe = createStripeClient(data.environment);
      const session = await stripe.checkout.sessions.retrieve(data.sessionId);
      if (session.metadata?.['userId'] !== context.userId) throw new Error('This checkout belongs to another account');
      const { data: order, error: orderError } = await context.supabase
        .from('orders')
        .select('status, ends_at')
        .eq('stripe_checkout_session_id', data.sessionId)
        .eq('customer_id', context.userId)
        .maybeSingle();
      if (orderError) throw orderError;
      return {
        status: order?.status === 'paid'
          ? 'paid'
          : order?.status === 'failed' || order?.status === 'cancelled' || order?.status === 'refunded'
            ? 'failed'
            : 'pending',
        paymentStatus: session.payment_status,
        priceId: session.metadata?.['priceId'] ?? null,
        accessEndsAt: order?.ends_at ?? null,
      };
    } catch (error) {
      return { error: errorMessage(error) };
    }
  });
