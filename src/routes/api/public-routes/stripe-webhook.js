import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import { enableAutoRenewal, invoiceSubscriptionId, verifyStripeSignature } from "@/lib/stripe-billing.server";

// Stripe calls this when an invoice is paid: the subscription switches to automatic charging of the saved card,
// so every renewal is collected without the customer doing anything, even if they never come back to the site.
export const Route = createFileRoute("/api/public-routes/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const payload = await request.text();
        const ok = await verifyStripeSignature(payload, request.headers.get("stripe-signature"), secrets.get("STRIPE_WEBHOOK_SECRET"));
        if (!ok) return Response.json({ error: "Unauthorized" }, { status: 401 });
        let event;
        try {
          event = JSON.parse(payload);
        } catch {
          return Response.json({ error: "Bad payload" }, { status: 400 });
        }
        if (event.type === "invoice.paid") {
          const subId = invoiceSubscriptionId(event.data?.object);
          if (subId) {
            try {
              await enableAutoRenewal(subId);
            } catch (err) {
              console.error("Stripe webhook: could not enable auto renewal", subId, err?.message);
              return Response.json({ error: "retry" }, { status: 500 });
            }
          }
        }
        return Response.json({ received: true });
      },
    },
  },
});