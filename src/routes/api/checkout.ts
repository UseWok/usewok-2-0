import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { passPriceId } from "@/utils/pro-offers";
import { currencyFromRequest } from "@/lib/currency";

const Body = z.object({
  plan: z.enum(["starter", "pro", "business"]),
  period: z.union([z.literal(30), z.literal(90), z.literal(365)]),
  back: z.string().max(500).optional(),
  ref: z.string().max(16).optional(),
});

// Static pages (pricing, workspace) open Stripe directly: the button keeps its own loading state and the
// buyer lands back where they were when leaving Stripe.
export const Route = createFileRoute("/api/checkout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
        if (!token) return Response.json({ error: "signin" }, { status: 401 });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
        const { accountCaller, accountAccess } = await import('@/lib/account-access.server');
        const c = await accountCaller(request);
        if (!c?.user.email) return Response.json({ error: 'signin' }, { status: 401 });
        const access = await accountAccess(c, false);
        if (access.redirect) return Response.json({ error: 'Complete onboarding before checkout', redirect: access.redirect }, { status: 403 });
        const origin = new URL(request.url).origin;
        const client = String(import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] || "");
        const environment = client.startsWith("pk_live_") ? "live" : "sandbox";
        const { startProCheckout, safeBackUrl } = await import("@/utils/checkout.server");
        const { getStripeErrorMessage } = await import("@/lib/stripe.server");
        try {
          const { url } = await startProCheckout({
            priceId: passPriceId(parsed.data.plan, parsed.data.period),
            currency: currencyFromRequest(request),
            environment,
            returnUrl: `${origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
            cancelUrl: safeBackUrl(origin, parsed.data.back),
            userId: c.user.id,
            email: c.user.email,
            referralCode: parsed.data.ref,
          });
          return Response.json({ url }, { headers: { "cache-control": "no-store" } });
        } catch (e) {
          const msg = getStripeErrorMessage(e);
          console.error("checkout", msg);
          return Response.json({ error: msg === "Stripe request failed" && e instanceof Error ? e.message : msg }, { status: 500 });
        }
      },
    },
  },
});
