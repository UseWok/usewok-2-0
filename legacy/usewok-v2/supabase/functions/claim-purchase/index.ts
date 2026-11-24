import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { sendPurchaseBrief } from "../_shared/purchase-brief.ts";
import { classifyUrl } from "../_shared/audience.ts";
import { createPaidOrder } from "../_shared/orders.ts";
import { applyAddOns, featuresFor, scopeFromLineItems } from "../_shared/fulfillment.ts";
import {sendCampaignConfirmation} from '../_shared/campaign-confirmation.ts';

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** Attach a completed Stripe checkout to the authenticated user.
 *  Payment status is read from Stripe, never from the browser. */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return json({ error: "Unauthorized" }, 401);

    const body = await req.json().catch(() => ({}));
    const sessionId: string = body?.sessionId ?? "";
    if (!/^[a-zA-Z0-9_-]+$/.test(sessionId)) return json({ error: "Invalid session" }, 400);

    const { data: found } = await supabase
      .from("pending_checkouts")
      .select("*")
      .eq("checkout_session_id", sessionId)
      .maybeSingle();

    let pending = found;
    if (!pending) {
      // Payment Link buyers may arrive before the webhook: verify directly with Stripe.
      // Strictly paid sessions only — never "no_payment_required" or unpaid.
      const guessEnv: StripeEnv = sessionId.startsWith("cs_live_") ? "live" : "sandbox";
      const s = await createStripeClient(guessEnv).checkout.sessions.retrieve(sessionId).catch(() => null);
      if (!s || s.payment_status !== "paid") return json({ error: "Payment is not complete yet.", claimed: false }, 409);
      // The buyer must own the payment: the account email must match the Stripe receipt.
      const paidEmail = (s.customer_details?.email ?? "").toLowerCase();
      if (!paidEmail || paidEmail !== (user.email ?? "").toLowerCase()) {
        return json({ error: "This purchase belongs to a different email address." }, 403);
      }
      const { data: created } = await supabase.from("pending_checkouts").upsert({
        purchase_ref: `ext_${sessionId}`.slice(0, 200), checkout_session_id: sessionId, email: s.customer_details?.email ?? null,
        plan_id: (s.metadata as any)?.priceId || "growth_once", mode: s.mode ?? "payment", amount_total: s.amount_total ?? null,
        currency: s.currency ?? null, environment: guessEnv, status: "paid",
      }, { onConflict: "checkout_session_id" }).select("*").maybeSingle();
      pending = created;
      if (!pending) return json({ error: "Unknown checkout" }, 404);
    }
    if (pending.claimed_by_user_id && pending.claimed_by_user_id !== user.id) {
      return json({ error: "This purchase is already attached to another account." }, 409);
    }

    const env: StripeEnv = pending.environment === "live" ? "live" : "sandbox";
    const stripe = createStripeClient(env);
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription", "subscription.items.data.price", "line_items"],
    } as any);

    // Only a verified Stripe "paid" status unlocks a workspace — never trust
    // "no_payment_required" (100%-off sessions) or any browser claim.
    if (session.payment_status !== "paid") return json({ error: "Payment is not complete yet.", claimed: false }, 409);

    // The buyer must own the payment on every path, including checkouts the
    // webhook already recorded: the account email must match the Stripe
    // receipt (or the email stored with the pending checkout).
    const receiptEmail = (session.customer_details?.email ?? pending.email ?? "").toLowerCase();
    if (!receiptEmail || receiptEmail !== (user.email ?? "").toLowerCase()) {
      return json({ error: "This purchase belongs to a different email address." }, 403);
    }

    const customerId = typeof session.customer === "string"
      ? session.customer
      : (session.customer as any)?.id ?? null;

    if (customerId) {
      await stripe.customers.update(customerId, { metadata: { userId: user.id } });
    }
    const subscription: any = session.subscription && typeof session.subscription !== "string"
      ? session.subscription
      : null;
    if (subscription) {
      await stripe.subscriptions.update(subscription.id, {
        metadata: { ...(subscription.metadata ?? {}), userId: user.id, purchaseRef: pending.purchase_ref },
      });
    }

    await supabase
      .from("pending_checkouts")
      .update({
        status: "claimed",
        claimed_by_user_id: user.id,
        claimed_at: new Date().toISOString(),
        email: session.customer_details?.email ?? pending.email,
        amount_total: session.amount_total ?? pending.amount_total,
        currency: session.currency ?? pending.currency,
        updated_at: new Date().toISOString(),
      })
      .eq("checkout_session_id", sessionId);

    // Entitlement rows: a payment record always, plus the subscription when recurring.
    await supabase.from("payments").upsert(
      {
        user_id: user.id,
        stripe_session_id: session.id,
        stripe_customer_id: customerId,
        stripe_invoice_id: typeof session.invoice === "string" ? session.invoice : (session.invoice as any)?.id ?? null,
        price_id: pending.plan_id,
        mode: session.mode ?? pending.mode,
        amount_total: session.amount_total ?? 0,
        currency: session.currency ?? pending.currency ?? "usd",
        status: "paid",
        environment: env,
        paid_at: new Date((session.created ?? Math.floor(Date.now() / 1000)) * 1000).toISOString(),
      },
      { onConflict: "stripe_session_id" },
    );

    if (subscription) {
      const item = subscription.items?.data?.[0];
      const periodStart = item?.current_period_start ?? subscription.current_period_start;
      const periodEnd = item?.current_period_end ?? subscription.current_period_end;
      await supabase.from("subscriptions").upsert(
        {
          user_id: user.id,
          stripe_subscription_id: subscription.id,
          stripe_customer_id: customerId,
          product_id: item?.price?.product ?? null,
          price_id: item?.price?.lookup_key ?? pending.plan_id,
          status: subscription.status,
          unit_amount: item?.price?.unit_amount ?? null,
          currency: item?.price?.currency ?? pending.currency ?? null,
          recurring_interval: item?.price?.recurring?.interval ?? null,
          current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
          current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
          cancel_at_period_end: subscription.cancel_at_period_end || false,
          environment: env,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "stripe_subscription_id" },
      );
    }

    await supabase.from("product_events").insert({
      user_id: user.id,
      name: "purchase_claimed",
      metadata: { mode: session.mode ?? null, plan_id: pending.plan_id, environment: env },
    });

    let addOns = String(session.metadata?.addOns ?? "").split(",").filter(Boolean);
    let { data: paidOrder } = await supabase.from("orders").select("id,metadata")
      .eq("stripe_checkout_session_id", sessionId).maybeSingle();
    // Payment verified with Stripe above: create the order here too, so access
    // never depends on the webhook arriving. Idempotent per checkout session.
    if (!paidOrder) {
      let priceId: string | null = (session.metadata as any)?.priceId ?? null;
      if (!priceId) {
        const res = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 20, expand: ["data.price.product"] } as any);
        const scope = scopeFromLineItems(res.data);
        if (scope.growth) { priceId = "growth_once"; addOns = scope.addOns; }
      }
      const orderId = await createPaidOrder(supabase, {
        priceId, env, sessionId,
        paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent as any)?.id ?? null,
        subscriptionId: subscription?.id ?? null, customerId, email: session.customer_details?.email ?? user.email ?? null,
        userId: user.id, amount: session.amount_total ?? 0, currency: session.currency ?? "usd",
        parentOrderId: session.metadata?.parentOrderId ?? null,
        metadata: { addOns, features: featuresFor(addOns, priceId === "growth_once"), created_by: "claim" },
      });
      if (orderId) {
        await applyAddOns(supabase, orderId, addOns);
        await supabase.from("audit_logs").insert({ actor_type: "system", action: "order_paid_via_claim", entity_type: "orders", entity_id: orderId, after_data: { session: sessionId } });
      }
      ({ data: paidOrder } = await supabase.from("orders").select("id,metadata").eq("stripe_checkout_session_id", sessionId).maybeSingle());
    }
    if (paidOrder && addOns.length) {
      const metadata = paidOrder.metadata && typeof paidOrder.metadata === "object" ? paidOrder.metadata : {};
      await supabase.from("orders").update({
        metadata: {
          ...metadata,
          addOns,
          features: {
            growth: pending.plan_id === "growth_once",
            authority_boost: addOns.includes("authority"),
            youtube_launch: addOns.includes("youtube"),
            social_distribution: addOns.includes("social"),
          },
        },
      }).eq("id", paidOrder.id);
    }

    // Organization + B2B/B2C classification, in the background.
    if (!paidOrder) return json({ error: "Your payment was verified, but workspace setup is not complete. Please retry.", claimed: false }, 409);
    await sendCampaignConfirmation(supabase,paidOrder.id);
    const ctxAnswers: any = body?.context?.answers && typeof body.context.answers === "object" ? body.context.answers : {};
    const rawUrl = String(ctxAnswers.url || "").slice(0, 300);
    const orgTask = (async () => {
      try {
        let { data: org } = await supabase.from("organizations").select("id, audience_source").eq("customer_owner_id", user.id).limit(1).maybeSingle();
        let site: URL | null = null;
        try { site = rawUrl ? new URL(/^https?:/i.test(rawUrl) ? rawUrl : `https://${rawUrl}`) : null; } catch { site = null; }
        const nets = Array.isArray(ctxAnswers.networks) ? ctxAnswers.networks.map(String).slice(0, 10) : [];
        if (!org) {
          const { data } = await supabase.from("organizations").insert({
            customer_owner_id: user.id, name: site?.hostname.replace(/^www\./, "") ?? (user.email ?? ""),
            domain: site?.hostname ?? null, website_url: site?.toString() ?? null,
            questionnaire_answers: ctxAnswers, selected_social_networks: nets,
          }).select("id, audience_source").single();
          org = data;
        }
        if (!org) return;
        if (site && org.audience_source !== "manual") {
          const a = await classifyUrl(site.toString());
          await supabase.from("organizations").update({
            audience_type: a.audience, audience_confidence: a.confidence, audience_signals: a.signals,
            audience_source: "automatic", needs_review: a.confidence < 65,
          }).eq("id", org.id);
        }
        const { data: orders } = await supabase.from("orders").update({ customer_id: user.id, organization_id: org.id })
          .eq("stripe_checkout_session_id", sessionId).select("id");
        for (const o of orders ?? []) {
          await supabase.rpc("generate_order_items", { _order_id: o.id }); await supabase.rpc("schedule_items", { _order_id: o.id });
          await supabase.rpc("recalc_pending", { _order_id: o.id, _revision_id: null, _apply: true });
        }
      } catch (e) {
        console.error("organization setup failed", e);
      }
    })();
    // @ts-ignore EdgeRuntime is provided by the runtime
    if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(orgTask); else await orgTask;

    // One brief per checkout: skip if already sent for this session.
    const { data: prior } = await supabase
      .from("product_events")
      .select("id")
      .eq("name", "purchase_brief")
      .eq("metadata->>session_id", sessionId)
      .limit(1);
    if (!prior?.length) {
      await supabase.from("product_events").insert({
        user_id: user.id,
        name: "purchase_brief",
        metadata: { session_id: sessionId },
      });
      const lineItem: any = (session as any).line_items?.data?.[0];
      const total = session.amount_total ?? pending.amount_total ?? 0;
      const task = sendPurchaseBrief({
        sessionId,
        planId: pending.plan_id,
        planName: lineItem?.description || pending.plan_id,
        amount: `$${(total / 100).toFixed(total % 100 ? 2 : 0)}${session.currency && session.currency !== "usd" ? " " + session.currency.toUpperCase() : ""}`,
        mode: session.mode ?? pending.mode,
        email: session.customer_details?.email ?? user.email ?? null,
        name: session.customer_details?.name ?? (user.user_metadata as any)?.full_name ?? null,
        address: session.customer_details?.address ?? null,
        clientContext: body?.context ?? null,
      });
      // @ts-ignore EdgeRuntime is provided by the runtime
      if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(task); else await task;
    }

    return json({ claimed: true, planId: pending.plan_id, order_id: paidOrder.id });
  } catch (error) {
    console.error("claim-purchase error", error);
    return json({ error: "We could not attach this purchase right now." }, 400);
  }
});
