import { useEffect, useRef, useState } from 'react';
import { getStripeEnvironment } from '@/lib/stripe';
import { createCheckoutSession } from '@/utils/payments.functions';
import type { ProPriceId } from '@/utils/pro-offers';

// Opens the Stripe-hosted checkout page (the owner's branding and logo) for this pass.
export function StripeHostedCheckout({ priceId, returnUrl }: { priceId: ProPriceId; returnUrl: string }) {
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        const result = await createCheckoutSession({ data: { priceId, returnUrl, environment: getStripeEnvironment() } });
        if ('error' in result) throw new Error(result.error);
        window.location.assign(result.url);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to open the secure checkout.');
      }
    })();
  }, [priceId, returnUrl]);

  if (error) return <p role="alert" className="py-12 text-center text-sm text-destructive">{error}</p>;
  return <p className="py-12 text-center text-sm text-muted-foreground">Opening secure checkout…</p>;
}
