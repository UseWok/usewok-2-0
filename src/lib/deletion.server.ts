import type { accountCaller } from '@/lib/account-access.server';
type Caller = NonNullable<Awaited<ReturnType<typeof accountCaller>>>;

export async function deletionBlocker(c: Caller, workspaceId?: string): Promise<string | null> {
  void workspaceId;
  const { data: pending, error } = await c.admin.from('pending_checkouts').select('id, checkout_session_id, environment').eq('claimed_by_user_id', c.user.id).eq('status', 'pending');
  if (error) throw new Error('Unable to verify purchase status');
  if (pending?.length) {
    const { createStripeClient } = await import('@/lib/stripe.server');
    for (const row of pending) {
      if (row.environment !== 'live' && row.environment !== 'sandbox' || !row.checkout_session_id) throw new Error('Invalid pending purchase');
      const stripe = createStripeClient(row.environment);
      const session = await stripe.checkout.sessions.retrieve(row.checkout_session_id);
      if (session.status === 'open') await stripe.checkout.sessions.expire(session.id);
      else if (session.status !== 'expired') return 'A payment is still processing. Wait for its confirmation before deleting.';
      const { error: updateErr } = await c.admin.from('pending_checkouts').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', row.id).eq('claimed_by_user_id', c.user.id);
      if (updateErr) throw updateErr;
    }
  }
  return null;
}

export async function stopRecurringPurchases(c: Caller) {
  const { data, error } = await c.admin.from('subscriptions').select('stripe_subscription_id, environment').eq('user_id', c.user.id).in('status', ['active', 'trialing', 'past_due', 'incomplete']);
  if (error) throw error;
  if (!data?.length) return;
  const { createStripeClient } = await import('@/lib/stripe.server');
  for (const row of data) {
    if (row.environment !== 'live' && row.environment !== 'sandbox') throw new Error('Invalid purchase environment');
    await createStripeClient(row.environment).subscriptions.cancel(row.stripe_subscription_id);
  }
}