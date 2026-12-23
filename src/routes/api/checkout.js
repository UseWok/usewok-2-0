import { createFileRoute } from "@tanstack/react-router";
import { currencyFromRequest } from '@/lib/static-page.js';
import { secrets } from "base44:runtime";
import { currentUser, profileFor, updateProfile } from "@/lib/account.server";
import { profileOfUser, referralSource } from "@/lib/referral.server";
import { enableAutoRenewal, invoiceSubscriptionId, stripeRequest } from "@/lib/stripe-billing.server";

// Subscription checkout on Stripe's own hosted page. Prices always come from Stripe price IDs kept in
// secrets, never from the browser. Stripe shows its official "Switch to annual billing, save X%" card by
// itself when the monthly price has an upsell configured in Stripe (Product catalog > monthly price > Upsells):
// set it only on the Starter and Pro monthly prices, pointing to their yearly prices.
// Referral: 10% off one Monthly payment for the invited account, and 10% off one Monthly payment for the
// referrer per invited account that paid. STRIPE_REFERRAL_COUPON_ID must be a 10% coupon with duration "once".
const PLANS = ["starter", "pro", "business"];
const PERIODS = { 30: "MONTHLY", 90: "QUARTERLY", 365: "YEARLY" };
const noStore = { headers: { "cache-control": "no-store" } };

function safeBack(origin, back) {
  try {
    const u = new URL(String(back || ""), origin);
    if (u.origin === origin) return u.toString();
  } catch {
    /* invalid URL: falls back below */
  }
  return `${origin}/pricing`;
}

// Which discount this account gets on a Monthly checkout, if any.
async function referralDiscount(context, user, profile) {
  if (profile.referral_code && !profile.referral_used) {
    const source = await referralSource(context, profile.referral_code);
    if (source && source.owner_id !== user.id) return { kind: "referee", code: profile.referral_code };
  }
  if ((profile.referrer_credits || 0) > 0) return { kind: "referrer" };
  return null;
}

// Card only: no Satispay, MB WAY, Bancontact, EPS, Pay By Bank, and no Link "save my information" box.
const CARD_ONLY = ["card"];
const isCardOnly = (sub) => {
  const t = sub?.payment_settings?.payment_method_types;
  return Array.isArray(t) && t.length === 1 && t[0] === "card";
};

// Find existing Stripe customer for user or create one
async function getOrCreateStripeCustomer(user, profile) {
  const userEmail = (user.email || profile?.email || "").toLowerCase().trim();
  const userName = profile?.name || profile?.billing_name || user.full_name || "";
  const existingCustomers = await stripeRequest(
    "customers",
    new URLSearchParams({ email: userEmail, limit: "1" }),
    "GET"
  );
  if (existingCustomers.data && existingCustomers.data.length > 0) {
    const cust = existingCustomers.data[0];
    if (cust.metadata?.user_id !== user.id) {
      await stripeRequest(
        `customers/${cust.id}`,
        new URLSearchParams({ "metadata[user_id]": user.id }),
        "POST"
      );
    }
    return cust.id;
  }
  const newCust = await stripeRequest(
    "customers",
    new URLSearchParams({
      email: userEmail,
      name: userName,
      "metadata[user_id]": user.id,
      "metadata[base44_app_id]": secrets.get("BASE44_APP_ID") || "",
    }),
    "POST"
  );
  return newCust.id;
}

export const Route = createFileRoute("/api/checkout")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const plan = String(body.plan || "");
        const period = PERIODS[Number(body.period)];
        if (!PLANS.includes(plan) || !period) return Response.json({ error: "Unknown plan." }, { status: 400 });

        const key = secrets.get("STRIPE_SECRET_KEY");
        const CATALOG = {
          STARTER_MONTHLY: "price_1UoRA2BtDWDQPoNjztuFntlp",
          STARTER_QUARTERLY: "price_1UlvwZBtDWDQPoNjdec0bRep",
          STARTER_YEARLY: "price_1UlvwaBtDWDQPoNjKK2DUeSR",
          PRO_MONTHLY: "price_1UoRA2BtDWDQPoNjtsgscXW6",
          PRO_QUARTERLY: "price_1UlvwaBtDWDQPoNj4lCtuwZt",
          PRO_YEARLY: "price_1UlvwaBtDWDQPoNjU3WcE93c",
          BUSINESS_MONTHLY: "price_1UoRA2BtDWDQPoNjnMOS7EE1",
          BUSINESS_QUARTERLY: "price_1UlvwaBtDWDQPoNjlIh9MK4a",
          BUSINESS_YEARLY: "price_1UlvwbBtDWDQPoNj2jH1GMdk",
        };
        const priceKey = `${plan.toUpperCase()}_${period}`;
        const price = secrets.get(`STRIPE_PRICE_${priceKey}`) || CATALOG[priceKey];
        const currency = period === 'MONTHLY' && price === CATALOG[priceKey] ? currencyFromRequest(request) : null;
        if (!key || !price) {
          return Response.json({ error: "Payments are being set up. Please try again soon." }, { status: 503 });
        }

        const user = await currentUser(context);
        if (!user) return Response.json({ error: "Please sign in again." }, { status: 401 });

        const profile = await profileFor(context, user);
        const base44AppId = secrets.get("BASE44_APP_ID") || "";

        try {
          const customerId = await getOrCreateStripeCustomer(user, profile);

          // Check if there is an existing active or incomplete subscription for this customer with the same plan
          // If there is an open invoice for this subscription, reuse it immediately (no duplicates)
          const subsList = await stripeRequest(
            "subscriptions",
            new URLSearchParams({
              customer: customerId,
              status: "incomplete",
              limit: "10",
            }),
            "GET"
          );

          for (const sub of subsList.data || []) {
            if (sub.items?.data?.[0]?.price?.id === price && (!currency || sub.currency === currency) && sub.metadata?.plan === plan && sub.metadata?.period === period.toLowerCase() && isCardOnly(sub)) {
              const latestInvoiceId = typeof sub.latest_invoice === "string" ? sub.latest_invoice : sub.latest_invoice?.id;
              if (latestInvoiceId) {
                const inv = await stripeRequest(`invoices/${latestInvoiceId}`, null, "GET");
                if (inv.status === "open" && inv.hosted_invoice_url) {
                  return Response.json({ url: inv.hosted_invoice_url, invoice_id: inv.id });
                }
              }
            }
          }

          // Build subscription creation parameters
          // collection_method is send_invoice with days_until_due=0 to display "Due today" in red on the invoice
          // save_default_payment_method saves the customer card on subscription for automated future renewals
          const subParams = new URLSearchParams({
            customer: customerId,
            "items[0][price]": price,
            ...(currency ? {currency} : {}),
            "items[0][quantity]": "1",
            collection_method: "send_invoice",
            days_until_due: "0",
            payment_behavior: "default_incomplete",
            "payment_settings[save_default_payment_method]": "on_subscription",
            "payment_settings[payment_method_types][0]": CARD_ONLY[0],
            "metadata[user_id]": user.id,
            "metadata[plan]": plan,
            "metadata[period]": period.toLowerCase(),
            "metadata[base44_app_id]": base44AppId,
            "description": `UseWok ${plan.charAt(0).toUpperCase() + plan.slice(1)} - ${period.toLowerCase()}`,
          });

          // Handle referral / promotional discount if applicable
          const discount = period === "MONTHLY" ? await referralDiscount(context, user, profile) : null;
          if (discount) {
            const coupon = secrets.get("STRIPE_REFERRAL_COUPON_ID");
            if (coupon) {
              subParams.set("coupon", coupon);
              if (discount.kind === "referee") subParams.set("metadata[referral]", discount.code);
              else subParams.set("metadata[referrer_credit]", "1");
            }
          }

          const subscription = await stripeRequest("subscriptions", subParams, "POST");

          const latestInvoiceId =
            typeof subscription.latest_invoice === "string"
              ? subscription.latest_invoice
              : subscription.latest_invoice?.id;

          if (!latestInvoiceId) {
            throw new Error("No initial invoice generated for subscription");
          }

          // Ensure memo/description is set to "Thank you for choosing UseWok."
          await stripeRequest(
            `invoices/${latestInvoiceId}`,
            new URLSearchParams({
              description: "Thank you for choosing UseWok.",
              footer: "Thank you for choosing UseWok.",
            }),
            "POST"
          ).catch((e) => {
            console.warn("Could not update invoice details before finalize:", e?.message);
          });

          let invoice = await stripeRequest(`invoices/${latestInvoiceId}`, null, "GET");
          if (invoice.status === "draft") {
            invoice = await stripeRequest(`invoices/${latestInvoiceId}/finalize`, new URLSearchParams({ auto_advance: "false" }), "POST");
          }

          if (!invoice.hosted_invoice_url) {
            throw new Error("Hosted invoice URL unavailable");
          }

          return Response.json({ url: invoice.hosted_invoice_url, invoice_id: invoice.id });
        } catch (err) {
          console.error("Stripe invoice subscription creation error:", err);
          return Response.json(
            { error: "Unable to generate the hosted invoice.", details: err?.message },
            { status: 502 }
          );
        }
      },

      // Verification / invoice check endpoint
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
        const id = new URL(request.url).searchParams.get("session_id") || new URL(request.url).searchParams.get("invoice_id") || "";
        if (!id) return Response.json({ ok: false }, noStore);

        const key = secrets.get("STRIPE_SECRET_KEY");
        if (!key) return Response.json({ ok: false }, noStore);

        try {
          if (id.startsWith("in_")) {
            const invoice = await stripeRequest(`invoices/${id}`, null, "GET");
            if (invoice.status === "paid") {
              // Ensure subscription is set to charge_automatically for recurring cycles
              // Backup of the Stripe webhook, which does the same as soon as the invoice is paid
              const subId = invoiceSubscriptionId(invoice);
              if (subId) await enableAutoRenewal(subId).catch((e) => console.error("Could not enable auto renewal:", e?.message));

              const meta = invoice.subscription_details?.metadata || invoice.metadata || {};
              const profile = await profileFor(context, user);
              if (meta.referral && profile.referral_code === meta.referral && !profile.referral_used) {
                await updateProfile(context, profile.id, { referral_used: true, referral_session: id });
                const source = await referralSource(context, meta.referral);
                const referrer = source && source.owner_id !== user.id ? await profileOfUser(context, source.owner_id) : null;
                if (referrer) await updateProfile(context, referrer.id, { referrer_credits: (referrer.referrer_credits || 0) + 1 });
              }
              if (meta.referrer_credit === "1" && profile.last_credit_session !== id && (profile.referrer_credits || 0) > 0) {
                await updateProfile(context, profile.id, { referrer_credits: profile.referrer_credits - 1, last_credit_session: id });
              }
              return Response.json({ ok: true, paid: true }, noStore);
            }
            return Response.json({ ok: true, paid: false, status: invoice.status }, noStore);
          } else if (id.startsWith("cs_")) {
            const session = await stripeRequest(`checkout/sessions/${id}`, null, "GET");
            return Response.json({ ok: session.status === "complete", paid: session.payment_status === "paid" }, noStore);
          }
          return Response.json({ ok: false }, noStore);
        } catch {
          return Response.json({ ok: false }, noStore);
        }
      },
    },
  },
});