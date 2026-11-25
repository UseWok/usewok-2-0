import { passPriceId, type PassPlan, type ProPriceId } from '@/utils/pro-offers';
import { useEffect, useState } from 'react';
import { ClientOnly, Link, createFileRoute } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { StripeEmbeddedCheckout } from '@/components/StripeEmbeddedCheckout';
import { PaymentTestModeBanner } from '@/components/PaymentTestModeBanner';

export const Route = createFileRoute('/checkout/pro')({
  validateSearch: (search: Record<string, unknown>): { plan: PassPlan; period: 30 | 90 | 365 } => ({
    plan: search['plan'] === 'starter' || search['plan'] === 'business' ? search['plan'] : 'pro',
    period: String(search['period']) === '365' ? 365 : String(search['period']) === '90' ? 90 : 30,
  }),
  head: () => ({
    meta: [
      { title: 'UseWok — Secure checkout' },
      { name: 'description', content: 'Complete your UseWok pass purchase with secure embedded checkout.' },
      { property: 'og:title', content: 'UseWok — Secure checkout' },
      { property: 'og:description', content: 'Complete your UseWok pass purchase with secure embedded checkout.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: ProCheckoutPage,
});

function ProCheckoutPage() {
  const { plan, period } = Route.useSearch();
  const priceId = passPriceId(plan, period);
  const returnUrl = typeof window === 'undefined'
    ? ''
    : `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <PaymentTestModeBanner />
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-8">
        <Link to="/pricing" className="text-sm text-muted-foreground underline underline-offset-4">Back to pricing</Link>
        <ClientOnly fallback={<p className="py-12 text-center text-sm text-muted-foreground">Loading secure checkout…</p>}>
          <AuthenticatedCheckout priceId={priceId} returnUrl={returnUrl} />
        </ClientOnly>
      </div>
    </main>
  );
}

function AuthenticatedCheckout({ priceId, returnUrl }: { priceId: ProPriceId; returnUrl: string }) {
  const [state, setState] = useState<'loading' | 'anonymous' | 'ready'>('loading');

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setState(data.session ? 'ready' : 'anonymous');
    });
    return () => { active = false; };
  }, []);

  if (state === 'loading') return <p className="py-12 text-center text-sm text-muted-foreground">Checking your session…</p>;
  if (state === 'anonymous') {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-semibold">Sign in to continue</h1>
        <p className="text-sm text-muted-foreground">Your purchase and access period must be linked to your UseWok account.</p>
        <Link to="/login" className="rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Sign in</Link>
      </div>
    );
  }
  return <StripeEmbeddedCheckout priceId={priceId} returnUrl={returnUrl} />;
}
