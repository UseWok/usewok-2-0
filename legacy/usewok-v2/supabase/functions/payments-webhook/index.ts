import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient, verifyWebhook } from "../_shared/stripe.ts";
import { applyAddOns, featuresFor, scopeFromLineItems } from "../_shared/fulfillment.ts";
import { createPaidOrder, notifyStaff, seedAddonDeliverables } from "../_shared/orders.ts";
import { fulfillAuthorityInvoice } from "../_shared/authority-invoice.ts";
import { applyPackUpgrade as applyPackUpgradeShared } from "../_shared/pack-upgrade.ts";
import {sendCampaignConfirmation} from '../_shared/campaign-confirmation.ts';
import { ONE_TIME_BY_CODE } from '../_shared/one-time-packs.js';
import { kickPlanSession } from '../_shared/plan-session.ts';

let _supabase: SupabaseClient | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
  }
  return _supabase;
}

function priceIdOf(item: any) {
  return item?.price?.lookup_key
    || item?.price?.metadata?.lovable_external_id
    || item?.price?.id;
}

async function upsertSubscription(subscription: any, env: StripeEnv) {
  const userId = subscription.metadata?.userId;
  if (!userId) {
    console.error("No userId in subscription metadata");
    return;
  }
  const item = subscription.items?.data?.[0];
  const periodStart = item?.current_period_start ?? subscription.current_period_start;
  const periodEnd = item?.current_period_end ?? subscription.current_period_end;

  const { error } = await getSupabase().from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer,
      product_id: item?.price?.product,
      price_id: priceIdOf(item),
      status: subscription.status,
      // Recorded so MRR is a real run rate instead of a guessed number.
      unit_amount: item?.price?.unit_amount ?? null,
      currency: item?.price?.currency ?? subscription.currency ?? null,
      recurring_interval: item?.price?.recurring?.interval ?? null,
      canceled_at: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : null,
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: subscription.cancel_at_period_end || false,
      environment: env,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" },
  );
  if (error) throw error;
  await syncPlanSwitch(subscription.id, priceIdOf(item));
}

const PLAN_PRICES = ["usewok_monthly_49", "usewok_monthly_89", "usewok_monthly_169"];
// One-time passes (30/90 days): same first AI prompt session right after payment.
const PASS_PRICES = ["pass_starter_30d", "pass_growth_30d", "pass_scale_30d", "pass_starter_90d", "pass_growth_90d", "pass_scale_90d"];
/** A plan switch (Billing or Stripe portal) moves the same workspace to the new plan's current revision, so quotas, competitors and sessions follow. */
async function syncPlanSwitch(subId: string, priceId: string | null) {
  if (!priceId || !PLAN_PRICES.includes(priceId)) return;
  const db = getSupabase();
  const { data: product } = await db.from("products").select("id").eq("stripe_price_id", priceId).like("code", "plan_%").maybeSingle();
  if (!product) return;
  const { data: rev } = await db.from("product_revisions").select("id").eq("product_id", product.id).eq("active", true).order("revision_number", { ascending: false }).limit(1).maybeSingle();
  if (!rev) return;
  const { data: moved } = await db.from("orders").update({ product_id: product.id, product_revision_id: rev.id }).eq("stripe_subscription_id", subId).neq("product_id", product.id).select("id");
  if (moved?.length) await audit("plan_switched", "subscriptions", subId, { price: priceId, orders: moved.map((o: any) => o.id) });
}

/** First AI prompt session right after a plan purchase (the 10-min tick also catches it if this call is lost). */
async function startPlanSession(orderId: string) {
  const db = getSupabase();
  const { data: tok } = await db.from("internal_job_tokens").select("token").eq("name", "plan-sessions").maybeSingle();
  if (!tok?.token) return;
  await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ai-visibility`, {
    method: "POST", headers: { "Content-Type": "application/json", apikey: Deno.env.get("SUPABASE_ANON_KEY") || "" },
    body: JSON.stringify({ action: "plan_session", order_id: orderId, job_token: tok.token }),
  }).catch((e) => console.error("plan-session start", e));
}

/** Collected revenue, including one-time plans — never labelled MRR. */
async function recordPayment(session: any, env: StripeEnv) {
  // Authority payments are keyed by verified invoice, not duplicated by Checkout.
  if(session.metadata?.priceId === 'authority_monthly')return;
  if (session.payment_status && session.payment_status !== "paid") return;
  // client_reference_id is an outbound reference, never a user id.
  const userId = /^[0-9a-f-]{36}$/i.test(session.metadata?.userId ?? "") ? session.metadata.userId : null;

  // Stripe is the source of truth that the money arrived. The buyer may still
  // have no account: the record waits to be claimed after they authenticate.
  const { data: pending } = await getSupabase()
    .from("pending_checkouts")
    .select("claimed_by_user_id, status")
    .eq("checkout_session_id", session.id)
    .maybeSingle();

  if (pending) {
    await getSupabase()
      .from("pending_checkouts")
      .update({
        status: pending.claimed_by_user_id ? "claimed" : "paid",
        email: session.customer_details?.email ?? null,
        amount_total: session.amount_total ?? null,
        currency: session.currency ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("checkout_session_id", session.id);
  }

  await getSupabase().from("payments").upsert(
    {
      user_id: userId,
      stripe_session_id: session.id,
      stripe_customer_id: typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
      stripe_invoice_id: typeof session.invoice === "string" ? session.invoice : session.invoice?.id ?? null,
      price_id: session.metadata?.priceId ?? null,
      mode: session.mode ?? null,
      amount_total: session.amount_total ?? 0,
      currency: session.currency ?? "usd",
      status: "paid",
      environment: env,
      paid_at: new Date((session.created ?? Math.floor(Date.now() / 1000)) * 1000).toISOString(),
    },
    { onConflict: "stripe_session_id" },
  );

  if (userId) {
    await getSupabase().from("product_events").insert({
      user_id: userId,
      name: "paid_conversion",
      metadata: { mode: session.mode ?? null, amount_total: session.amount_total ?? 0, environment: env },
    });
    // Referral commission: fixed $20 per verified paid purchase, ready after 60 days. Idempotent per session.
    await getSupabase().rpc("record_referral_commission", {
      _user_id: userId,
      _session_id: session.id,
      _amount_cents: session.amount_total ?? 0,
      _currency: session.currency ?? "usd",
    });
    // Remember the payment so a later refund or dispute on its charge finds this commission.
    const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
    if (pi) await getSupabase().from("referral_commissions").update({ stripe_payment_intent: pi }).eq("stripe_session_id", session.id).is("stripe_payment_intent", null);
  }
}

async function audit(action: string, entity: string, id: string | null, after: unknown) {
  await getSupabase().from("audit_logs").insert({ actor_type: "stripe_webhook", action, entity_type: entity, entity_id: id, after_data: after as any });
}

const ADDON_INFO: Record<string, { name: string; body: string; page: string }> = {
  authority_boost: { name: "Authority Boost", body: "3 authority backlinks were added to your plan.", page: "/app/work" },
  youtube_launch: { name: "YouTube Launch", body: "1 main video and 3 Shorts were added to your plan.", page: "/app/work?filter=videos" },
  social_distribution: { name: "Social Distribution", body: "Social distribution was added to your plan.", page: "/app/social" },
};
/** One-time packs ($19 scan, $39 article, Boost): one row per verified payment; the scan starts at once, briefs are asked in the workspace. */
async function recordOneTimePack(object: any, env: StripeEnv) {
  const kind = object.metadata?.pack;
  if (!kind || !(kind in ONE_TIME_BY_CODE)) return false;
  const orderId = object.metadata?.orderId, userId = object.metadata?.userId;
  const isIntent = object.object === "payment_intent";
  const pi = isIntent ? object.id : (typeof object.payment_intent === "string" ? object.payment_intent : object.payment_intent?.id);
  if (!orderId || !userId || !pi) return true;
  if (!isIntent && object.payment_status !== "paid") return true;
  const db = getSupabase();
  const { data: order } = await db.from("orders").select("id").eq("id", orderId).eq("customer_id", userId).maybeSingle();
  if (!order) throw new Error("One-time pack order ownership mismatch");
  const { data: row, error } = await db.from("one_time_packs").upsert({
    order_id: orderId, user_id: userId, kind, environment: env, payment_intent: pi,
    amount_cents: Number(isIntent ? object.amount_received ?? object.amount : object.amount_total) || ONE_TIME_BY_CODE[kind].cents,
    status: kind === "scan_once" ? "scanning" : "paid",
  }, { onConflict: "payment_intent", ignoreDuplicates: true }).select("id").maybeSingle();
  if (error) throw error;
  if (!row) return true; // already recorded by the other event
  await audit("one_time_pack_paid", "one_time_packs", row.id, { kind, payment_intent: pi });
  await notifyStaff(db, { type: "admin_addon_purchased", title: `${ONE_TIME_BY_CODE[kind].name} purchased`, workspace_id: orderId, target_url: "/admin/analytics" });
  if (kind === "scan_once") await kickPlanSession(db, orderId, row.id);
  return true;
}
async function activateAuthorityBoost(object: any, env?: StripeEnv) {
  if (object.metadata?.pack) return recordOneTimePack(object, env || "sandbox");
  const addon = object.metadata?.addon;
  const info = ADDON_INFO[addon];
  if (!info) return false;
  const orderId = object.metadata?.orderId;
  const userId = object.metadata?.userId;
  if (!orderId || !userId) return true;
  const { data: order } = await getSupabase().from("orders").select("id,customer_id,metadata")
    .eq("id", orderId).eq("customer_id", userId).maybeSingle();
  if (!order) throw new Error("Add-on order ownership mismatch");
  const metadata = order.metadata && typeof order.metadata === "object" ? order.metadata : {};
  const features = metadata.features && typeof metadata.features === "object" ? metadata.features : {};
  if ((features as Record<string, unknown>)[addon] === true) {await seedAddonDeliverables(getSupabase(),orderId,addon);await sendCampaignConfirmation(getSupabase(),orderId,{addon:info.name,eventId:object.id});return true;}
  await getSupabase().from("orders").update({
    metadata: { ...metadata, features: { ...features, [addon]: true }, [`${addon}_payment_intent_id`]: object.id },
  }).eq("id", orderId);
  await audit(`${addon}_added`, "orders", orderId, { payment_intent: object.id });
  await getSupabase().from("notifications").insert({
    user_id: userId, workspace_id: orderId, type: `${addon}_activated`,
    title: `${info.name} activated`, body: info.body, target_url: info.page,
  });
  await seedAddonDeliverables(getSupabase(), orderId, addon);
  const {error:scheduleError}=await getSupabase().rpc('schedule_items',{_order_id:orderId});if(scheduleError)throw scheduleError;
  await sendCampaignConfirmation(getSupabase(),orderId,{addon:info.name,eventId:object.id});
  await notifyStaff(getSupabase(), { type: "admin_addon_purchased", title: `${info.name} purchased`, workspace_id: orderId, target_url: "/admin/customers" });
  return true;
}

const applyPackUpgrade = (object: any) => applyPackUpgradeShared(getSupabase(), object, "stripe_webhook");

async function rememberDefaultPaymentMethod(intent: any) {
  if (intent.setup_future_usage !== "off_session") return;
  const customerId = typeof intent.customer === "string" ? intent.customer : intent.customer?.id;
  const paymentMethodId = typeof intent.payment_method === "string" ? intent.payment_method : intent.payment_method?.id;
  if (!customerId || !paymentMethodId) return;
  const environment = intent.livemode ? "live" : "sandbox";
  await createStripeClient(environment).customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });
}

/** Account that should own this payment: app checkout user, an already-claimed
 *  session, or an existing account with the same paid email. */
async function ownerOf(session: any): Promise<string | null> {
  if (/^[0-9a-f-]{36}$/i.test(session.metadata?.userId ?? "")) return session.metadata.userId;
  const { data: pending } = await getSupabase().from("pending_checkouts").select("claimed_by_user_id").eq("checkout_session_id", session.id).maybeSingle();
  if (pending?.claimed_by_user_id) return pending.claimed_by_user_id;
  const email = session.customer_details?.email;
  if (!email) return null;
  const { data: profile } = await getSupabase().from("profiles").select("id").ilike("email", email).limit(1).maybeSingle();
  return profile?.id ?? null;
}

async function orderFromSession(session: any, env: StripeEnv) {
  if (session.payment_status === "unpaid") return;
  if (session.metadata?.kind === "directory") {
    // Paid directory listing: release the saved submission for immediate automatic publication (idempotent per session).
    const m = session.metadata;
    const { data: waiting, error: wErr } = await getSupabase().from("client_directory_jobs").update({ status: "queued", available_at: new Date().toISOString() })
      .eq("stripe_checkout_session_id", session.id).eq("status", "awaiting_payment").select("id");
    if (wErr) throw wErr;
    if (waiting?.length) return;
    const { error } = await getSupabase().from("client_directory_jobs").upsert({
      website_url: m.website_url, company_name: m.name || null, contact_email: m.email || session.customer_details?.email || null,
      owner_user_id: m.userId || null, tier: m.tier, available_at: new Date().toISOString(), stripe_checkout_session_id: session.id,
    }, { onConflict: "stripe_checkout_session_id", ignoreDuplicates: true });
    if (error) throw error;
    return;
  }
  if (await applyPackUpgrade(session)) return;
  if (await activateAuthorityBoost(session, env)) return;
  if (session.metadata?.priceId === "authority_monthly" && session.subscription) {
    const id = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
    const sub = await createStripeClient(env).subscriptions.retrieve(id, { expand: ["latest_invoice"] });
    if (sub.latest_invoice && typeof sub.latest_invoice !== "string") await fulfillAuthorityInvoice(getSupabase(), sub.latest_invoice, env);
    return;
  }
  const fromApp = Boolean(session.metadata?.priceId);
  let priceId: string | null = session.metadata?.priceId ?? null;
  let addOns = String(session.metadata?.addOns ?? "").split(",").filter(Boolean);
  let lineItems: any[] = [];
  if (!fromApp) {
    // Payment Link (or any checkout created outside the app): read what was bought from Stripe.
    const res = await createStripeClient(env).checkout.sessions.listLineItems(session.id, { limit: 20, expand: ["data.price.product"] } as any);
    const scope = scopeFromLineItems(res.data);
    if (!scope.growth) { console.log("Session without a Growth item, skipped", session.id); return; }
    priceId = "growth_once"; addOns = scope.addOns; lineItems = scope.items;
    // Lets the buyer claim this payment from /welcome even with no account yet.
    await getSupabase().from("pending_checkouts").upsert({
      purchase_ref: `ext_${session.id}`.slice(0, 200), checkout_session_id: session.id, email: session.customer_details?.email ?? null,
      plan_id: "growth_once", mode: session.mode ?? "payment", amount_total: session.amount_total ?? null, currency: session.currency ?? null,
      environment: env, status: "paid",
    }, { onConflict: "checkout_session_id", ignoreDuplicates: true });
  }
  const userId = await ownerOf(session);
  const paymentLink = typeof session.payment_link === "string" ? session.payment_link : session.payment_link?.id ?? null;
  const id = await createPaidOrder(getSupabase(), {
    priceId, env, sessionId: session.id,
    paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null,
    subscriptionId: typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null,
    customerId: typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
    email: session.customer_details?.email ?? null, userId,
    amount: session.amount_total ?? 0, currency: session.currency ?? "usd",
    parentOrderId: session.metadata?.parentOrderId ?? null,
    metadata: {
      purchaseRef: session.metadata?.purchaseRef ?? null,
      addOns,
      features: featuresFor(addOns, priceId === "growth_once"),
      payment_link_id: paymentLink,
      client_reference_id: session.client_reference_id ?? null,
      customer_name: session.customer_details?.name ?? null,
      funnel_session: /^[a-z0-9]{8,32}$/i.test(session.metadata?.funnelSession ?? "") ? session.metadata.funnelSession : null,
      ...(lineItems.length && { line_items: lineItems }),
    },
  });
  if (id) {
    await audit("order_paid", "orders", id, { session: session.id, payment_link: paymentLink, client_reference_id: session.client_reference_id ?? null });
    await applyAddOns(getSupabase(), id, addOns);
    await sendCampaignConfirmation(getSupabase(),id);
    if (PLAN_PRICES.includes(priceId) || PASS_PRICES.includes(priceId)) await startPlanSession(id);
    const fs = session.metadata?.funnelSession;
    if (/^[a-z0-9]{8,32}$/i.test(fs ?? "")) {
      // Links the payment to the visit that started checkout; unmatched payments stay unattributed.
      await getSupabase().from("funnel_events").insert({ session_id: fs, user_id: userId, event: "payment_completed", step: "payment", metadata: { order_id: id, amount_cents: session.amount_total ?? 0 } });
    }
    if (userId) {
      await getSupabase().from("notifications").insert({ user_id: userId, workspace_id: id, type: "plan_started", title: "Your workspace is ready", body: "Your plan has started. Personalize your campaign within 48 hours.", target_url: "/app/campaign" });
    }
    await notifyStaff(getSupabase(), { type: "admin_new_order", title: paymentLink ? "New Payment Link order" : "New paid order", body: session.customer_details?.email ?? undefined, workspace_id: id, target_url: "/admin/customers" });
  }
}

/** Renewal: one new 30-day cycle per paid renewal invoice (keyed by invoice id). */
async function renewalOrder(invoice: any, env: StripeEnv) {
  if (invoice.billing_reason !== "subscription_cycle") return;
  const subId = invoice.parent?.subscription_details?.subscription ?? invoice.subscription ?? null;
  if (!subId) return;
  const { data: first } = await getSupabase().from("orders").select("customer_id, customer_email, stripe_customer_id, product_id, parent_order_id, products(stripe_price_id)")
    .eq("stripe_subscription_id", subId).order("created_at").limit(1).maybeSingle();
  if (!first) return;
  const line = invoice.lines?.data?.[0];
  // Monthly plans keep one workspace: a paid renewal extends it, and Brand Studio slots reset with the period.
  if (PLAN_PRICES.includes((first as any).products?.stripe_price_id)) {
    const end = line?.period?.end ? new Date(line.period.end * 1000).toISOString() : null;
    if (end) await getSupabase().from("orders").update({ ends_at: end }).eq("stripe_subscription_id", subId).lt("ends_at", end);
    await audit("subscription_period_renewed", "subscriptions", subId, { invoice: invoice.id, ends_at: end });
    return;
  }
  const id = await createPaidOrder(getSupabase(), {
    priceId: (first as any).products?.stripe_price_id ?? null, env, invoiceId: invoice.id, subscriptionId: subId,
    customerId: first.stripe_customer_id, email: first.customer_email, userId: first.customer_id,
    amount: invoice.amount_paid ?? 0, currency: invoice.currency ?? "usd",
    parentOrderId: first.parent_order_id,
    periodStart: line?.period?.start ?? null, periodEnd: line?.period?.end ?? null, metadata: { renewal: true },
  });
  if (id) await audit("subscription_cycle_created", "orders", id, { invoice: invoice.id });
}

const idOf = (v: any) => (typeof v === "string" ? v : v?.id ?? null);

// Finds the checkout session behind a payment: order row first, then (subscriptions) its invoice.
async function sessionForPayment(pi: string | null, env: StripeEnv): Promise<string | null> {
  if (!pi) return null;
  const { data: order } = await getSupabase().from("orders").select("stripe_checkout_session_id").eq("stripe_payment_intent_id", pi).not("stripe_checkout_session_id", "is", null).limit(1).maybeSingle();
  if (order?.stripe_checkout_session_id) return order.stripe_checkout_session_id;
  try {
    const list: any = await (createStripeClient(env) as any).invoicePayments.list({ payment: { type: "payment_intent", payment_intent: pi }, limit: 1 });
    const invoice = idOf(list?.data?.[0]?.invoice);
    if (invoice) {
      const { data: pay } = await getSupabase().from("payments").select("stripe_session_id").eq("stripe_invoice_id", invoice).limit(1).maybeSingle();
      if (pay?.stripe_session_id) return pay.stripe_session_id;
    }
  } catch (e) {
    console.error("invoice lookup for referral reversal failed", e);
  }
  return null;
}

// Refunds (full or partial) and disputes adjust the referrer's commission; paid ones come off the next payout.
async function reverseReferral(pi: string | null, env: StripeEnv, kind: string, paid: number, reversed: number, ref: string) {
  if (!pi) return;
  const session = await sessionForPayment(pi, env);
  const { error } = await getSupabase().rpc("reverse_referral_commission", {
    _session_id: session, _payment_intent: pi, _kind: kind, _paid_cents: paid, _reversed_cents: reversed, _ref: ref,
  });
  if (error) throw error;
}

async function refund(charge: any, env: StripeEnv, eventId: string) {
  const pi = idOf(charge.payment_intent);
  if (!pi) return;
  if (Number(charge.amount_refunded || 0) > 0) {
    await reverseReferral(pi, env, "refund", Number(charge.amount || 0), Number(charge.amount_refunded || 0), eventId);
  }
  if (!charge.refunded) return;
  const { data: orders } = await getSupabase().from("orders").update({ status: "refunded", fulfillment_status: "paused" }).eq("stripe_payment_intent_id", pi).select("id");
  for (const o of orders ?? []) {
    await getSupabase().from("order_delivery_items").update({ status: "cancelled" }).eq("order_id", o.id).in("status", ["scheduled", "ready"]);
    await audit("order_refunded", "orders", o.id, { payment_intent: pi });
  }
}

async function dispute(d: any, env: StripeEnv, eventId: string, closed: boolean) {
  const kind = !closed ? "dispute_open" : d.status === "lost" ? "dispute_lost" : (d.status === "won" || d.status === "warning_closed") ? "dispute_won" : null;
  if (!kind) return;
  await reverseReferral(idOf(d.payment_intent), env, kind, Number(d.amount || 0), Number(d.amount || 0), eventId);
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event: any = await verifyWebhook(req, env);
  const db = getSupabase();
  const claimToken=crypto.randomUUID();
  const {data:claim,error:claimError}=await db.rpc('claim_stripe_event',{_event_id:event.id,_event_type:event.type,_environment:env,_payload:{id:event.data?.object?.id??null,object:event.data?.object?.object??null},_token:claimToken});
  if(claimError)throw claimError;
  if(claim==='done')return;
  if(claim==='busy')throw new Error('Event is processing; retry later');
  const finalize=async(status:string,errorMessage:string|null=null)=>{
    const {error}=await db.from('payment_events').update({processing_status:status,processed_at:new Date().toISOString(),error_message:errorMessage,processing_token:null,processing_started_at:null}).eq('stripe_event_id',event.id).eq('processing_token',claimToken);
    if(error)throw error;
  };
  try {
    const obj = event.data.object;
    switch (event.type) {
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await upsertSubscription(obj, env);
        break;
      case "customer.subscription.deleted":
        await upsertSubscription(obj,env);
        // The paid cycle continues to its end; no future cycle is created.
        await audit("subscription_cancelled", "subscriptions", obj.id, { ends: "current cycle kept" });
        break;
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await recordPayment(obj, env);
        await orderFromSession(obj, env);
        break;
      case "checkout.session.async_payment_failed":
        await db.from("orders").update({ status: "failed" }).eq("stripe_checkout_session_id", obj.id);
        break;
      case "invoice.paid":
        if (!(await fulfillAuthorityInvoice(db, obj, env))) await renewalOrder(obj, env);
        break;
      case "payment_intent.payment_failed":
        await db.from("orders").update({ status: "failed" }).eq("stripe_payment_intent_id", obj.id).neq("status", "paid");
        break;
      case "payment_intent.succeeded":
        await rememberDefaultPaymentMethod(obj);
        if (!(await applyPackUpgrade(obj)) && !(await activateAuthorityBoost(obj, env))) {
          await finalize('ignored');
          return;
        }
        break;
      case "charge.refunded":
        await refund(obj, env, event.id);
        break;
      case "charge.dispute.created":
        await dispute(obj, env, event.id, false);
        break;
      case "charge.dispute.closed":
        await dispute(obj, env, event.id, true);
        break;
      default:
        await finalize('ignored');
        return;
    }
    await finalize('processed');
  } catch (e) {
    await finalize('failed',String((e as Error).message).slice(0,500));
    throw e;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  try {
    await handleWebhook(req, rawEnv);
    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook error:", e);
    return new Response("Webhook error", { status: 400 });
  }
});
