import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from '@/lib/stripe.server';
import { PRO_OFFERS, type ProPriceId } from '@/utils/pro-offers';
import { isPaymentsEnvironment } from '@/utils/payment-environment';
import { currencyFromRequest } from '@/lib/currency';

type CheckoutInput = {
  priceId: ProPriceId;
  returnUrl: string;
  cancelUrl?: string;
  environment: StripeEnv;
  referralCode?: string | undefined;
};

type CheckoutSessionResult = { url: string } | { error: string };

function errorMessage(error: unknown): string {
  const stripeMessage = getStripeErrorMessage(error);
  if (stripeMessage !== 'Stripe request failed') return stripeMessage;
  return error instanceof Error ? error.message : stripeMessage;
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
      const request = getRequest();
      const { accountCaller, accountAccess } = await import('@/lib/account-access.server');
      const caller = await accountCaller(request);
      if (!caller) throw new Error('Your session has expired. Please sign in again.');
      const access = await accountAccess(caller, false);
      if (access.redirect) throw new Error('Complete onboarding before checkout.');
      const requestOrigin = new URL(request.url).origin;
      const returnUrl = new URL(data.returnUrl);
      if (returnUrl.origin !== requestOrigin || returnUrl.pathname !== '/checkout/return') {
        throw new Error('Invalid return URL');
      }
      const { data: authData, error: authError } = await context.supabase.auth.getUser();
      if (authError || !authData.user) throw new Error('Your session has expired. Please sign in again.');
      const email = authData.user.email;
      if (!email) throw new Error('Your account needs an email address');
      const { startProCheckout, safeBackUrl } = await import('./checkout.server');
      return await startProCheckout({
        priceId: data.priceId,
        currency: currencyFromRequest(request),
        environment: data.environment,
        returnUrl: data.returnUrl,
        cancelUrl: safeBackUrl(requestOrigin, data.cancelUrl),
        userId: context.userId,
        email,
        referralCode: typeof data.referralCode === 'string' ? data.referralCode : undefined,
      });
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
