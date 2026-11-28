import { createFileRoute } from '@tanstack/react-router';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { type StripeEnv, verifyWebhook } from '@/lib/stripe.server';
import { checkoutAmountMatches } from '@/utils/checkout-amount';

let _supabase: SupabaseClient<Database> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient<Database>(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return _supabase;
}

function text(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

async function fulfillCheckout(session: any, env: StripeEnv) {
  if (session.payment_status === 'unpaid') {
    await getSupabase().from('pending_checkouts').update({ status: 'pending', updated_at: new Date().toISOString() })
      .eq('checkout_session_id', session.id).eq('environment', env);
    return;
  }

  const { data: pending, error: pendingError } = await getSupabase()
    .from('pending_checkouts').select('*').eq('checkout_session_id', session.id).eq('environment', env).maybeSingle();
  if (pendingError) throw pendingError;
  if (!pending) throw new Error('Pending checkout not found');
  if (pending.status === 'paid') return;

  const userId = text(session.metadata?.userId);
  const priceId = text(session.metadata?.priceId);
  if (!userId || userId !== pending.claimed_by_user_id) throw new Error('Checkout account mismatch');
  if (!priceId || priceId !== pending.plan_id) throw new Error('Checkout price mismatch');
  // A native promotion code can lower the amount after the pending session was created.
  // Trust only Stripe's signed event and the server-created session's explicit permission.
  const promotionAllowed = session.metadata?.promotionCodesAllowed === 'true';
  const amountMatches = checkoutAmountMatches({ expected: pending.amount_total, subtotal: session.amount_subtotal ?? null, discount: session.total_details?.amount_discount ?? 0, promotionsAllowed: promotionAllowed });
  if (!amountMatches || session.currency !== pending.currency) throw new Error('Checkout amount mismatch');

  const { data: product, error: productError } = await getSupabase()
    .from('products')
    .select('id, code, default_duration_days, product_revisions(id, configuration_snapshot, active)')
    .eq('stripe_price_id', priceId).eq('active', true).eq('type', 'one_time').maybeSingle();
  if (productError) throw productError;
  if (!product) throw new Error('Product not found');
  const revisions = Array.isArray(product.product_revisions) ? product.product_revisions : [];
  const revision = revisions.find((item: any) => item.active) ?? revisions[0];
  if (!revision) throw new Error('Product revision not found');

  const now = new Date();
  const endsAt = new Date(now.getTime() + product.default_duration_days * 86_400_000).toISOString();
  const paymentIntentId = text(session.payment_intent);
  const customerId = text(session.customer);
  const snapshot = revision.configuration_snapshot as unknown as {
    entitlements?: Record<string, number>;
    features?: string[];
  };
  const orderMetadata = {
    purchase_ref: pending.purchase_ref,
    entitlements: snapshot.entitlements ?? {},
    features: snapshot.features ?? [],
    managed_payments: session.metadata?.managed_payments === 'true',
    ...(text(session.metadata?.referralCode) && { referralCode: text(session.metadata?.referralCode) }),
  };

  const { error: orderError } = await getSupabase().from('orders').upsert({
    customer_id: userId,
    product_id: product.id,
    product_revision_id: revision.id,
    status: 'paid',
    fulfillment_status: 'active',
    environment: env,
    customer_email: pending.email,
    stripe_customer_id: customerId,
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: paymentIntentId,
    amount_paid_cents: session.amount_total,
    currency: session.currency,
    purchased_at: now.toISOString(),
    starts_at: now.toISOString(),
    ends_at: endsAt,
    metadata: orderMetadata,
    updated_at: now.toISOString(),
  }, { onConflict: 'stripe_checkout_session_id' });
  if (orderError) throw orderError;

  const { error: paymentError } = await getSupabase().from('payments').upsert({
    user_id: userId,
    stripe_session_id: session.id,
    stripe_customer_id: customerId,
    price_id: priceId,
    mode: 'payment',
    amount_total: session.amount_total,
    currency: session.currency,
    status: 'paid',
    environment: env,
    paid_at: now.toISOString(),
  }, { onConflict: 'stripe_session_id' });
  if (paymentError) throw paymentError;

  const { error: updateError } = await getSupabase().from('pending_checkouts')
    .update({ status: 'paid', updated_at: now.toISOString() }).eq('checkout_session_id', session.id);
  if (updateError) throw updateError;
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  const supabase = getSupabase();
  const { error: eventError } = await supabase.from('payment_events').upsert({
    stripe_event_id: event.id,
    event_type: event.type,
    environment: env,
    processing_status: 'received',
    payload: event,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'stripe_event_id', ignoreDuplicates: true });
  if (eventError) throw eventError;

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await fulfillCheckout(event.data.object, env);
        break;
      case 'checkout.session.async_payment_succeeded':
        await fulfillCheckout(event.data.object, env);
        break;
      case 'checkout.session.async_payment_failed': {
        const session = event.data.object;
        await supabase.from('pending_checkouts').update({ status: 'failed', updated_at: new Date().toISOString() })
          .eq('checkout_session_id', session.id).eq('environment', env);
        await supabase.from('orders').update({ status: 'failed', fulfillment_status: 'pending', updated_at: new Date().toISOString() })
          .eq('stripe_checkout_session_id', session.id).eq('environment', env);
        break;
      }
      case 'checkout.session.expired': {
        const session = event.data.object;
        await supabase.from('pending_checkouts').update({ status: 'cancelled', updated_at: new Date().toISOString() })
          .eq('checkout_session_id', session.id).eq('environment', env);
        break;
      }
      case 'charge.refunded': {
        const charge = event.data.object;
        const paymentIntentId = text(charge.payment_intent);
        if (paymentIntentId) {
          await supabase.from('orders').update({
            status: 'refunded', fulfillment_status: 'completed', ends_at: new Date().toISOString(), updated_at: new Date().toISOString(),
          }).eq('stripe_payment_intent_id', paymentIntentId).eq('environment', env);
        }
        break;
      }
      default:
        await supabase.from('payment_events').update({ processing_status: 'ignored', processed_at: new Date().toISOString() })
          .eq('stripe_event_id', event.id);
        return;
    }
    await supabase.from('payment_events').update({
      processing_status: 'processed', processed_at: new Date().toISOString(), error_message: null, updated_at: new Date().toISOString(),
    }).eq('stripe_event_id', event.id);
  } catch (error) {
    await supabase.from('payment_events').update({
      processing_status: 'failed', error_message: error instanceof Error ? error.message : String(error), updated_at: new Date().toISOString(),
    }).eq('stripe_event_id', event.id);
    throw error;
  }
}

export const Route = createFileRoute('/api/public/payments/webhook')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get('env');
        if (rawEnv !== 'sandbox' && rawEnv !== 'live') {
          return Response.json({ received: true, ignored: 'invalid env' });
        }
        const env: StripeEnv = rawEnv;
        try {
          await handleWebhook(request, env);
          return Response.json({ received: true });
        } catch (error) {
          console.error('Webhook error:', error);
          return new Response('Webhook error', { status: 400 });
        }
      },
    },
  },
});
