import { useCallback, useEffect, useState } from 'react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { getCheckoutReturn } from '@/utils/payments.functions';
import { getStripeEnvironment } from '@/lib/stripe';
import { PaymentTestModeBanner } from '@/components/PaymentTestModeBanner';

export const Route = createFileRoute('/checkout/return')({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => (
    typeof search['session_id'] === 'string' ? { session_id: search['session_id'] } : {}
  ),
  head: () => ({
    meta: [
      { title: 'UseWok Pro — Payment status' },
      { name: 'description', content: 'Check your UseWok Pro test payment and access status.' },
      { property: 'og:title', content: 'UseWok Pro — Payment status' },
      { property: 'og:description', content: 'Check your UseWok Pro test payment and access status.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: CheckoutReturnPage,
});

type ReturnState = { status: 'pending' | 'paid' | 'failed'; paymentStatus: string; accessEndsAt: string | null } | null;

function CheckoutReturnPage() {
  const { session_id: sessionId } = Route.useSearch();
  const [result, setResult] = useState<ReturnState>(null);
  const [error, setError] = useState('');

  const check = useCallback(async () => {
    if (!sessionId) return;
    try {
      const response = await getCheckoutReturn({ data: { sessionId, environment: getStripeEnvironment() } });
      if ('error' in response) throw new Error(response.error);
      setResult(response);
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to check this payment');
    }
  }, [sessionId]);

  useEffect(() => {
    void check();
    if (result?.status !== 'pending') return;
    const timer = window.setTimeout(() => { void check(); }, 2500);
    return () => window.clearTimeout(timer);
  }, [check, result?.status]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PaymentTestModeBanner />
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-4 py-16 text-center">
        {!sessionId && <h1 className="text-2xl font-semibold">No session information found</h1>}
        {sessionId && !result && !error && <h1 className="text-2xl font-semibold">Confirming your payment…</h1>}
        {result?.status === 'pending' && <>
          <h1 className="text-2xl font-semibold">Payment received — activating access</h1>
          <p className="text-muted-foreground">Stripe reports “{result.paymentStatus}”. Your access will appear as soon as confirmation is recorded.</p>
        </>}
        {result?.status === 'paid' && <>
          <h1 className="text-2xl font-semibold">Your Pro access is active</h1>
          <p className="text-muted-foreground">Your one-time access is confirmed{result.accessEndsAt ? ` until ${new Date(result.accessEndsAt).toLocaleDateString('en-GB')}` : ''}. No automatic renewal was created.</p>
        </>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <div className="flex justify-center gap-4">
          <Link to="/workspace" className="rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Open workspace</Link>
          <Link to="/pricing" className="rounded-md border border-border px-5 py-3 text-sm font-medium">Back to pricing</Link>
        </div>
      </div>
    </main>
  );
}
