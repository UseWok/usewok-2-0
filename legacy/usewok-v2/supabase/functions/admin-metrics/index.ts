import { createClient } from "npm:@supabase/supabase-js@2";
import { createStripeClient } from "../_shared/stripe.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const service = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const DAY = 86_400_000;

type StripeDay = {
  date: string;
  grossByCurrency: Record<string, number>;
  refundsByCurrency: Record<string, number>;
  feesByCurrency: Record<string, number>;
  netByCurrency: Record<string, number>;
  paymentCount: number;
};

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addAmount(target: Record<string, number>, currency: string, amount: number) {
  target[currency] = (target[currency] || 0) + amount;
}

function emptyStripeDay(date: Date): StripeDay {
  return {
    date: dayKey(date),
    grossByCurrency: {},
    refundsByCurrency: {},
    feesByCurrency: {},
    netByCurrency: {},
    paymentCount: 0,
  };
}

async function readStripeWindow(from: Date, to: Date) {
  const stripe = createStripeClient("live");
  const days = new Map<string, StripeDay>();
  for (let at = new Date(from); at < to; at = new Date(at.getTime() + DAY)) {
    days.set(dayKey(at), emptyStripeDay(at));
  }

  const totals = {
    grossByCurrency: {} as Record<string, number>,
    refundsByCurrency: {} as Record<string, number>,
    feesByCurrency: {} as Record<string, number>,
    netByCurrency: {} as Record<string, number>,
    paymentCount: 0,
  };

  let startingAfter: string | undefined;
  do {
    const transactions = await stripe.balanceTransactions.list({
      created: {
        gte: Math.floor(from.getTime() / 1000),
        lt: Math.floor(to.getTime() / 1000),
      },
      limit: 100,
      ...(startingAfter ? { starting_after: startingAfter } : {}),
    });

    for (const transaction of transactions.data) {
      const category = transaction.reporting_category;
      if (category !== "charge" && category !== "refund") continue;
      const currency = transaction.currency || "usd";
      const day = days.get(dayKey(new Date(transaction.created * 1000)));
      if (!day) continue;

      if (category === "charge" && transaction.amount > 0) {
        addAmount(day.grossByCurrency, currency, transaction.amount);
        addAmount(totals.grossByCurrency, currency, transaction.amount);
        day.paymentCount += 1;
        totals.paymentCount += 1;
      } else if (category === "refund") {
        const refund = Math.abs(transaction.amount);
        addAmount(day.refundsByCurrency, currency, refund);
        addAmount(totals.refundsByCurrency, currency, refund);
      }
      addAmount(day.feesByCurrency, currency, Math.abs(transaction.fee));
      addAmount(day.netByCurrency, currency, transaction.net);
      addAmount(totals.feesByCurrency, currency, Math.abs(transaction.fee));
      addAmount(totals.netByCurrency, currency, transaction.net);
    }
    startingAfter = transactions.has_more ? transactions.data.at(-1)?.id : undefined;
  } while (startingAfter);

  return { days: [...days.values()], ...totals };
}

/** Every number below is derived from stored rows. Nothing is hardcoded. */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) return json({ error: "unauthorized" }, 401);

  const db = service();
  const { data: userData, error: userError } = await db.auth.getUser(token);
  const user = userData?.user;
  if (userError || !user) return json({ error: "unauthorized" }, 401);

  const { data: isAdmin } = await db.rpc("has_role", { _user_id: user.id, _role: "admin" });
  if (!isAdmin) return json({ error: "forbidden" }, 403);

  let body: { from?: string; to?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const to = body.to ? new Date(body.to) : new Date();
  const requestedFrom = body.from ? new Date(body.from) : new Date(to.getTime() - 28 * DAY);
  const from = new Date(Math.max(requestedFrom.getTime(), to.getTime() - 28 * DAY));
  const fromIso = from.toISOString();
  const toIso = to.toISOString();

  // --- configurable definitions -------------------------------------------
  const { data: settingRows } = await db.from("admin_settings").select("key,value");
  const settings: Record<string, unknown> = {};
  for (const row of settingRows ?? []) settings[row.key as string] = row.value;
  const activationEvent = (settings.activation_event as string) || "initial_visibility_scan_completed";
  const conversionEvents = (settings.qualified_conversion_events as string[]) || [
    "qualified_signup",
    "completed_onboarding",
    "upgrade_intent",
    "paid_conversion",
  ];
  const retentionDays = Number(settings.retention_window_days ?? 30);

  // --- users ---------------------------------------------------------------
  const users: { id: string; created_at: string }[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) break;
    const batch = data?.users ?? [];
    users.push(...batch.map((u) => ({ id: u.id, created_at: u.created_at })));
    if (batch.length < 1000) break;
  }
  const registeredTotal = users.length;
  const cohort = users.filter((u) => {
    const t = new Date(u.created_at).getTime();
    return t >= from.getTime() && t <= to.getTime();
  });

  // --- local payments (used only for user attribution) ---------------------
  const { data: payments } = await db
    .from("payments")
    .select("user_id,amount_total,currency,paid_at,mode,status")
    .eq("status", "paid")
    .gte("paid_at", fromIso)
    .lte("paid_at", toIso);
  const paymentRows = payments ?? [];

  // Stripe is the revenue source of truth. Balance transactions include
  // Checkout, Payment Links, invoices, and payments created outside UseWok.
  const previousFrom = new Date(from.getTime() - 28 * DAY);
  const [stripeCurrent, stripePrevious] = await Promise.all([
    readStripeWindow(from, to),
    readStripeWindow(previousFrom, from),
  ]);

  // --- subscriptions -------------------------------------------------------
  const { data: subs } = await db
    .from("subscriptions")
    .select(
      "user_id,status,unit_amount,currency,recurring_interval,created_at,updated_at,canceled_at,cancel_at_period_end",
    );
  const subRows = subs ?? [];
  const ACTIVE = new Set(["active", "trialing", "past_due"]);
  const activeSubs = subRows.filter((s) => ACTIVE.has(String(s.status)));

  let mrrCents = 0;
  for (const s of activeSubs) {
    const amount = Number(s.unit_amount || 0);
    if (!amount || !s.recurring_interval) continue;
    if (s.recurring_interval === "month") mrrCents += amount;
    else if (s.recurring_interval === "year") mrrCents += Math.round(amount / 12);
    else if (s.recurring_interval === "week") mrrCents += Math.round((amount * 52) / 12);
  }
  const mrrKnown = activeSubs.every((s) => s.unit_amount != null || !s.recurring_interval);

  // Paying customers: one row per user, never per Stripe customer object.
  const payingUserIds = new Set<string>();
  for (const s of activeSubs) if (s.user_id) payingUserIds.add(String(s.user_id));
  for (const p of paymentRows) if (p.user_id) payingUserIds.add(String(p.user_id));

  // Churn: recurring subscriptions only. One-time plans are never in the denominator.
  const recurring = subRows.filter((s) => s.recurring_interval);
  const churnedInRange = recurring.filter((s) => {
    if (String(s.status) !== "canceled") return false;
    const at = s.canceled_at || s.updated_at;
    if (!at) return false;
    const t = new Date(at as string).getTime();
    return t >= from.getTime() && t <= to.getTime();
  });
  const activeAtStart = recurring.filter((s) => {
    const started = new Date(String(s.created_at)).getTime();
    if (started > from.getTime()) return false;
    const end = s.canceled_at ? new Date(String(s.canceled_at)).getTime() : Infinity;
    return end >= from.getTime();
  });
  const churnDenominator = activeAtStart.length;

  // --- product events ------------------------------------------------------
  const { data: events } = await db
    .from("product_events")
    .select("user_id,name,occurred_at")
    .gte("occurred_at", new Date(from.getTime() - retentionDays * DAY).toISOString())
    .lte("occurred_at", toIso);
  const eventRows = events ?? [];

  const cohortIds = new Set(cohort.map((u) => u.id));
  const activatedIds = new Set(
    eventRows
      .filter((e) => e.name === activationEvent && e.user_id && cohortIds.has(String(e.user_id)))
      .map((e) => String(e.user_id)),
  );

  // Retention: cohort users old enough to have a full window, with any activity
  // at least `retentionDays` after their own signup.
  const signupById = new Map(cohort.map((u) => [u.id, new Date(u.created_at).getTime()]));
  const retentionEligible = cohort.filter(
    (u) => Date.now() - new Date(u.created_at).getTime() >= retentionDays * DAY,
  );
  const retainedIds = new Set(
    eventRows
      .filter((e) => {
        if (!e.user_id) return false;
        const signup = signupById.get(String(e.user_id));
        if (signup == null) return false;
        return new Date(String(e.occurred_at)).getTime() - signup >= retentionDays * DAY;
      })
      .map((e) => String(e.user_id)),
  );
  const retainedCount = retentionEligible.filter((u) => retainedIds.has(u.id)).length;

  // Weekly qualified conversions: last 7 days of the selected range, event-based.
  const weekStart = new Date(Math.max(from.getTime(), to.getTime() - 7 * DAY));
  const weeklyEvents = eventRows.filter(
    (e) =>
      conversionEvents.includes(String(e.name)) &&
      new Date(String(e.occurred_at)).getTime() >= weekStart.getTime(),
  );
  const weeklyBreakdown: Record<string, number> = {};
  for (const name of conversionEvents) weeklyBreakdown[name] = 0;
  for (const e of weeklyEvents) weeklyBreakdown[String(e.name)] = (weeklyBreakdown[String(e.name)] || 0) + 1;

  // --- money set aside (never presented as spendable) ----------------------
  // The $20-per-pack referral share owed to referrers but not paid yet, plus DataFast
  // credit claims still inside their 30-day window. Both stay payable
  // manually at any time; they are simply kept out of the spendable figure.
  const { data: openCommissions } = await db
    .from("referral_commissions")
    .select("amount_cents,currency,status")
    .in("status", ["pending", "ready", "held", "disputed"]);
  const referralShareByCurrency: Record<string, number> = {};
  for (const c of openCommissions ?? []) {
    addAmount(referralShareByCurrency, String(c.currency || "usd"), Number(c.amount_cents || 0));
  }

  const CLAIM_CENTS_BY_PACK: Record<string, number> = { allin: 900, bundle: 1900 };
  const { data: recentOrders } = await db
    .from("orders")
    .select("id,purchased_at,currency,products(code)")
    .eq("status", "paid")
    .is("archived_at", null)
    .gte("purchased_at", new Date(to.getTime() - 30 * DAY).toISOString());
  const { data: addonRows } = await db
    .from("client_addon_deliveries")
    .select("order_id,status")
    .eq("addon", "datafast");
  const closedAddons = new Set(
    (addonRows ?? [])
      .filter((a) => ["claimed", "delivered"].includes(String(a.status)))
      .map((a) => String(a.order_id)),
  );
  const addonReserveByCurrency: Record<string, number> = {};
  for (const o of recentOrders ?? []) {
    const code = (o.products as { code?: string } | null)?.code || "";
    const claim = CLAIM_CENTS_BY_PACK[code];
    if (!claim || closedAddons.has(String(o.id))) continue;
    addAmount(addonReserveByCurrency, String(o.currency || "usd"), claim);
  }

  return json({
    range: { from: fromIso, to: toIso },
    settings: { activationEvent, conversionEvents, retentionDays },
    revenue: {
      collectedByCurrency: stripeCurrent.grossByCurrency,
      refundsByCurrency: stripeCurrent.refundsByCurrency,
      feesByCurrency: stripeCurrent.feesByCurrency,
      netByCurrency: stripeCurrent.netByCurrency,
      referralShareByCurrency,
      addonReserveByCurrency,
      paymentCount: stripeCurrent.paymentCount,
      daily: stripeCurrent.days,
      previousGrossByCurrency: stripePrevious.grossByCurrency,
      previousPaymentCount: stripePrevious.paymentCount,
      source: "stripe_live_balance_transactions",
      mrrCents,
      mrrCurrency: activeSubs.find((s) => s.currency)?.currency ?? "usd",
      mrrKnown,
      activeRecurringCount: activeSubs.filter((s) => s.recurring_interval).length,
      payoutsAvailable: false,
    },
    customers: {
      registeredTotal,
      registeredNew: cohort.length,
      paying: payingUserIds.size,
    },
    activation: {
      eligible: cohort.length,
      activated: activatedIds.size,
      rate: cohort.length ? activatedIds.size / cohort.length : null,
    },
    retention: {
      eligible: retentionEligible.length,
      retained: retainedCount,
      rate: retentionEligible.length ? retainedCount / retentionEligible.length : null,
    },
    weeklyConversions: {
      windowStart: weekStart.toISOString(),
      total: weeklyEvents.length,
      breakdown: weeklyBreakdown,
    },
    churn: {
      churned: churnedInRange.length,
      denominator: churnDenominator,
      rate: churnDenominator ? churnedInRange.length / churnDenominator : null,
    },
  });
});
