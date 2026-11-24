import { paidAuthorityInvoice } from './authority-rules.js';
import { createPaidOrder, notifyStaff } from './orders.ts';
import { createStripeClient, type StripeEnv } from './stripe.ts';

export async function fulfillAuthorityInvoice(db: any, invoice: any, env: StripeEnv) {
  if (!paidAuthorityInvoice(invoice)) return null;
  const subscriptionId = invoice.parent?.subscription_details?.subscription ?? invoice.subscription;
  const id = typeof subscriptionId === 'string' ? subscriptionId : subscriptionId?.id;
  if (!id) return null;
  const stripe = createStripeClient(env);
  const sub = await stripe.subscriptions.retrieve(id, { expand: ['items.data.price'] });
  if (sub.metadata?.priceId !== 'authority_monthly' || !sub.metadata?.userId) return null;
  const parentId = sub.metadata.parentOrderId;
  const { data: parent, error: parentError } = await db.from('orders').select('id,customer_id,customer_email,stripe_customer_id,organization_id,environment')
    .eq('id', parentId).eq('customer_id', sub.metadata.userId).eq('environment', env).eq('status','paid').is('archived_at', null).maybeSingle();
  if (parentError || !parent) throw new Error('Authority parent workspace unavailable');
  const period = invoice.lines?.data?.find((l: any) => l.parent?.subscription_item_details?.subscription_item === sub.items.data[0]?.id)?.period ?? invoice.lines?.data?.[0]?.period;
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  if(parent.stripe_customer_id!==customerId)throw new Error('Authority billing ownership mismatch');
  const periodStart=period?.start ?? sub.items.data[0]?.current_period_start;
  const periodEnd=period?.end ?? sub.items.data[0]?.current_period_end;
  if(!Number.isFinite(periodStart)||!Number.isFinite(periodEnd)||periodEnd<=periodStart)throw new Error('Invalid Authority invoice period');
  const { data: prior, error: priorError } = await db.from('orders').select('id').eq('stripe_subscription_id', sub.id)
    .eq('environment',env).eq('starts_at', new Date(periodStart * 1000).toISOString()).maybeSingle();
  if (priorError) throw priorError;
  const orderId = prior?.id ?? await createPaidOrder(db, {
    priceId: 'authority_monthly', env, invoiceId: invoice.id, subscriptionId: sub.id,
    customerId, email: parent.customer_email, userId: parent.customer_id, parentOrderId: parent.id,
    periodStart: period?.start ?? sub.items.data[0]?.current_period_start,
    periodEnd: period?.end ?? sub.items.data[0]?.current_period_end,
    amount: invoice.amount_paid ?? 0, currency: invoice.currency ?? 'usd', metadata: { renewal: invoice.billing_reason === 'subscription_cycle', source: 'verified_invoice' },
  });
  if (!orderId) throw new Error('Authority workspace setup failed');
  const {error:briefError}=await db.rpc('seed_authority_cycle_brief',{_order_id:orderId});
  if(briefError)throw briefError;
  // Re-run idempotent fulfillment even after a partial prior attempt.
  for (const name of ['generate_order_items', 'schedule_items']) {
    const { error } = await db.rpc(name, { _order_id: orderId }); if (error) throw error;
  }
  const item = sub.items.data[0];
  const { error: subError } = await db.from('subscriptions').upsert({
    user_id: parent.customer_id, stripe_subscription_id: sub.id, stripe_customer_id: customerId,
    product_id: typeof item.price.product === 'string' ? item.price.product : item.price.product.id,
    price_id: 'authority_monthly', status: sub.status, unit_amount: item.price.unit_amount,
    currency: item.price.currency, recurring_interval: item.price.recurring?.interval,
    current_period_start: new Date(item.current_period_start * 1000).toISOString(),
    current_period_end: new Date(item.current_period_end * 1000).toISOString(), cancel_at_period_end: sub.cancel_at_period_end,
    environment: env, updated_at: new Date().toISOString(),
  }, { onConflict: 'stripe_subscription_id' });
  if (subError) throw subError;
  const { error: paymentError } = await db.from('payments').upsert({
    user_id: parent.customer_id, stripe_session_id: `authority_invoice_${invoice.id}`, stripe_customer_id: customerId,
    stripe_invoice_id: invoice.id, price_id: 'authority_monthly', mode: 'subscription', amount_total: invoice.amount_paid ?? 0,
    currency: invoice.currency ?? 'usd', status: 'paid', environment: env,
    paid_at: new Date((invoice.status_transitions?.paid_at ?? invoice.created) * 1000).toISOString(),
  }, { onConflict: 'stripe_session_id' });
  if (paymentError) throw paymentError;
  const {error:attemptError}=await db.from('authority_purchase_attempts').update({status:'succeeded',stripe_subscription_id:sub.id,updated_at:new Date().toISOString()})
    .eq('user_id',parent.customer_id).eq('workspace_id',parent.id).eq('environment',env).or(`stripe_subscription_id.eq.${sub.id},id.eq.${sub.metadata.purchaseAttempt || '00000000-0000-0000-0000-000000000000'}`);
  if(attemptError)throw attemptError;
  const {error:preparedError}=await db.from('orders').update({automation_prepared_at:new Date().toISOString()}).eq('id',orderId).is('automation_prepared_at',null);
  if(preparedError)throw preparedError;
  if (!prior) await notifyStaff(db, { type: 'admin_authority_paid', title: invoice.billing_reason === 'subscription_cycle' ? 'Authority renewed' : 'Authority purchased', workspace_id: orderId, target_url: '/admin/customers' });
  return { orderId, subscription: sub };
}