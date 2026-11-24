import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { z } from "npm:zod@3.24.2";
import { accountPackCents, packByPriceId } from "../_shared/pack-rules.js";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string | undefined> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0];
      if (options.userId && customer.metadata?.userId !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  if (!options.email && !options.userId) {
    // An anonymous buyer: let Stripe Checkout collect the email itself.
    return undefined;
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

const PRICE_CACHE = new Map<string, any>();
const COUPON_CACHE = new Map<string, string>();
const CheckoutBody = z.object({
  priceId: z.string().regex(/^[a-zA-Z0-9_-]+$/), environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().max(1000), cancelUrl: z.string().max(1000).optional(), embedded: z.boolean().optional(), offer: z.string().max(80).optional(),
  addOns: z.array(z.enum(["authority", "youtube"])).max(2).optional(), funnelSession: z.string().max(32).optional(),
  currency: z.enum(["usd", "eur"]).optional(),
});
function checkoutUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" && (/^(www\.)?usewok\.com$/.test(url.hostname) || /^[\w-]+\.lovable\.app$/.test(url.hostname))) || (url.protocol === "http:" && url.hostname === "localhost");
  } catch { return false; }
}

async function resolveBundleCoupon(
  stripe: ReturnType<typeof createStripeClient>,
  environment: StripeEnv,
  amountOff: number,
  currency: string,
): Promise<string | undefined> {
  if (!amountOff) return undefined;
  const cacheKey = `${environment}:${currency}:${amountOff}`;
  const cached = COUPON_CACHE.get(cacheKey);
  if (cached) return cached;

  const marker = `usewok_bundle_${currency}_${amountOff}`;
  const coupons = await stripe.coupons.list({ limit: 100 });
  const existing = coupons.data.find((coupon) => coupon.valid && coupon.metadata?.usewokBundle === marker);
  if (existing) {
    COUPON_CACHE.set(cacheKey, existing.id);
    return existing.id;
  }

  const created = await stripe.coupons.create({
    amount_off: amountOff,
    currency,
    duration: "once",
    name: `Bundle saving — $${amountOff / 100}`,
    metadata: { usewokBundle: marker },
  });
  COUPON_CACHE.set(cacheKey, created.id);
  return created.id;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  try {
    const parsed = CheckoutBody.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) throw new Error("Invalid checkout request");
    const body = parsed.data;
    const funnelSession = typeof body.funnelSession === "string" && /^[a-z0-9]{8,32}$/i.test(body.funnelSession) ? body.funnelSession : null;
    const priceId: string = body?.priceId ?? "";
    const environment: StripeEnv = body.environment;
    const returnUrl: string = body?.returnUrl ?? "";
    const cancelUrl: string = body?.cancelUrl ?? "";
    // Add-ons are priced server-side only; the browser just names them.
    const ADDONS: Record<string, { name: string; cents: number }> = {
      authority: { name: "Authority Boost", cents: 2900 },
      youtube: { name: "YouTube Launch", cents: 4900 },
    };
    // Public onboarding offer: Growth at a fixed server-side amount.
    const onboardingOffer = body?.offer === "onboarding" && priceId === "growth_once";
    const OFFER_CENTS = 8900;
    const addOns: string[] = Array.isArray(body?.addOns)
      ? [...new Set((body.addOns as unknown[]).filter((id): id is string => typeof id === "string" && id in ADDONS))]
      : [];
    const bundleDiscountCents = onboardingOffer ? (addOns.length >= 2 ? 2000 : 0) : 0;

    if (!/^[a-zA-Z0-9_-]+$/.test(priceId)) throw new Error("Invalid priceId");
    if (!checkoutUrl(returnUrl)) throw new Error("Invalid returnUrl");
    if (cancelUrl && !checkoutUrl(cancelUrl)) throw new Error("Invalid cancelUrl");

    // Buying does NOT require an account. When a session is present we link the
    // purchase immediately; otherwise it is claimed after payment.
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    let userId: string | undefined;
    let userEmail: string | undefined;
    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        userId = user.id;
        userEmail = user.email ?? undefined;
      }
    }

    // Catalog is the source of truth: only active products can be bought.
    const { data: product } = await supabase.from("products").select("id, code, type, active, upgrade_from_code")
      .eq("stripe_price_id", priceId).maybeSingle();
    if (!product || !product.active) throw new Error("This plan is not available");
    // Each paid pack creates its own workspace, so one account may own several websites.
    let parentOrderId: string | undefined;
    // The continuation offer is account-specific; a browser flag is never eligibility.
    if (product.code === "authority") {
      if (!userId) throw new Error("Sign in to your workspace to continue");
      const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: offer, error: offerError } = await caller.rpc("resolve_authority_offer");
      if (offerError || !offer?.can_purchase) throw new Error("Authority is not available for this workspace yet");
      parentOrderId = offer.workspace_id;
      const { data: existingSubs } = await supabase.from("subscriptions").select("status,current_period_end")
        .eq("user_id", userId).eq("environment", environment).eq("price_id", "authority_monthly")
        .in("status", ["active", "trialing", "past_due", "incomplete", "canceled"]);
      if (existingSubs?.some((s) => s.status === "incomplete" || (s.status === "canceled" ? s.current_period_end && Date.parse(s.current_period_end) > Date.now() : !s.current_period_end || Date.parse(s.current_period_end) > Date.now()))) throw new Error("An Authority subscription already exists. Manage it in Settings instead.");
    }
    // Monthly plans: one live plan per account; switching or cancelling happens in Settings.
    // One-time passes (30/90 days) live in their own workspace; a signed-in account keeps purchases linked.
    const isPass = Boolean(product.code?.startsWith("pass_"));
    if (isPass && !userId) throw new Error("Sign in to your workspace to choose a plan");
    if (product.code?.startsWith("plan_")) {
      if (!userId) throw new Error("Sign in to your workspace to choose a plan");
      const { data: plans } = await supabase.from("subscriptions").select("status,current_period_end")
        .eq("user_id", userId).eq("environment", environment)
        .in("price_id", ["usewok_monthly_49", "usewok_monthly_89", "usewok_monthly_169"])
        .in("status", ["active", "trialing", "past_due", "incomplete"]);
      if (plans?.some((s) => !s.current_period_end || Date.parse(s.current_period_end) > Date.now())) throw new Error("You already have a plan. Manage it in Settings → Billing.");
    }
    if (product.type === "upgrade") {
      if (!userId) throw new Error("Sign in to continue from your Foundation work");
      const { data: parents } = await supabase.from("orders").select("id, products!inner(code)")
        .eq("customer_id", userId).eq("status", "paid").eq("products.code", product.upgrade_from_code ?? "foundation")
        .order("purchased_at", { ascending: false });
      for (const parent of parents ?? []) {
        const { data: used } = await supabase.from("orders").select("id").eq("parent_order_id", parent.id).eq("status", "paid").limit(1);
        if (!used?.length) { parentOrderId = parent.id; break; }
      }
      if (!parentOrderId) throw new Error("This upgrade needs an unused paid Foundation order");
    }

    const stripe = createStripeClient(environment);
    // Price (with its product, one call, cached per instance) and customer run in parallel.
    const cacheKey = `${environment}:${priceId}`;
    const [stripePrice, customerId] = await Promise.all([
      PRICE_CACHE.get(cacheKey) ?? stripe.prices
        .list({ lookup_keys: [priceId], expand: ["data.product"] })
        .then((r) => {
          if (!r.data.length) throw new Error("Price not found");
          PRICE_CACHE.set(cacheKey, r.data[0]);
          return r.data[0];
        }),
      resolveOrCreateCustomer(stripe, { email: userEmail, userId }),
    ]);
    const isRecurring = stripePrice.type === "recurring";
    const serverPack = isRecurring ? null : packByPriceId(priceId);
    // Per-account offers (pack-rules ACCOUNT_PACKS): only the listed packs, at the listed amount.
    const accountCents = serverPack ? accountPackCents(userId, serverPack.code) : undefined;
    if (accountCents === null) throw new Error("This plan is not available");
    const packUnitCents = accountCents ?? serverPack?.cents;
    const offerCents = accountCents ?? OFFER_CENTS;
    const productDescription: string | undefined = !isRecurring && typeof stripePrice.product !== "string"
      ? (stripePrice.product as any).name
      : undefined;
    // Passes: euro-area buyers pay the same amount in euros, so Stripe shows their local payment methods
    // (only the currency comes from the browser; the amount is the Stripe price's).
    const passEuro = isPass && body.currency === "eur" && stripePrice.currency === "usd" && Number.isInteger(stripePrice.unit_amount);
    const currency = passEuro ? "eur" : stripePrice.currency ?? "usd";
    const passProductId = typeof stripePrice.product === "string" ? stripePrice.product : stripePrice.product?.id;
    const couponId = await resolveBundleCoupon(stripe, environment, bundleDiscountCents, currency);

    // Server-generated correlation id: the browser never decides who owns a purchase.
    const purchaseRef = crypto.randomUUID();

    // In-app payment only for buyers with a saved card; first purchases use the Stripe page.
    const hasCard = customerId ? (await stripe.paymentMethods.list({ customer: customerId, type: "card", limit: 1 }).catch(() => ({ data: [] }))).data.length > 0 : false;
    const embedded = Boolean(body?.embedded && userId && hasCard);
    const session = await stripe.checkout.sessions.create({
      line_items: [
        onboardingOffer
          ? { quantity: 1, price_data: { currency, unit_amount: offerCents, product_data: { name: serverPack?.name ?? "Growth" } } }
          // Packs are priced server-side and shown by name only, without catalog descriptions.
          : serverPack ? { quantity: 1, price_data: { currency, unit_amount: packUnitCents, product_data: { name: serverPack.name } } }
          : passEuro ? { quantity: 1, price_data: { currency, unit_amount: stripePrice.unit_amount, product: passProductId } }
          : { price: stripePrice.id, quantity: 1 },
        ...(isRecurring ? [] : addOns.map((id) => ({
          quantity: 1,
          price_data: { currency, unit_amount: ADDONS[id].cents, product_data: { name: ADDONS[id].name } },
        }))),
      ],
      mode: isRecurring ? "subscription" : "payment",
      // Stripe-hosted checkout page (not embedded): the buyer pays on Stripe,
      // then comes back to UseWok. The logo on that page links to cancel_url,
      // which is the exact pricing screen the buyer left.
      // Signed-in buyers inside the workspace pay in-app (embedded); others use the hosted page.
      ...(embedded
        ? { ui_mode: "embedded_page", return_url: returnUrl }
        : { ui_mode: "hosted_page", success_url: returnUrl, ...(cancelUrl && { cancel_url: cancelUrl }) }),
      // Every payment method enabled on the account (Apple Pay, Link, card, PayPal, Klarna, local European methods…):
      // no payment_method_types, so Stripe shows the account's configuration. Local currency lets local methods
      // (iDEAL, Bancontact, EPS, MB WAY…) appear for European buyers.
      adaptive_pricing: { enabled: !isRecurring },
      ...(couponId ? { discounts: [{ coupon: couponId }] } : { allow_promotion_codes: true }),
      // Billing details (full name, country, address) and "I'm purchasing as a business", as on the Stripe page.
      // Owner rule: no VAT is ever added (no automatic_tax, no managed payments).
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      // Stripe requires name/address updates on an existing customer to collect a business tax ID.
      ...(customerId && { customer_update: { name: "auto", address: "auto" } }),
      ...(customerId ? { customer: customerId } : { customer_creation: isRecurring ? undefined : "always" }),
      ...(!isRecurring && !serverPack && { payment_intent_data: { description: productDescription } }),
      ...(!isRecurring && { invoice_creation: { enabled: true } }),
      metadata: {
        purchaseRef,
        priceId,
        ...(onboardingOffer && { offer: "onboarding" }),
        ...(accountCents && { accountOffer: String(accountCents) }),
        ...(bundleDiscountCents && { bundleDiscount: String(bundleDiscountCents) }),
        ...(!isRecurring && addOns.length && { addOns: addOns.join(",") }),
        ...(userId && { userId }),
        ...(parentOrderId && { parentOrderId }),
        ...(funnelSession && { funnelSession }),
      },
      ...(isRecurring && {
        subscription_data: { metadata: { purchaseRef, priceId, ...(userId && { userId }), ...(parentOrderId && { parentOrderId }) } },
      }),
    } as any);

    // Recorded in the background: the buyer is redirected without waiting for it.
    const record = supabase.from("pending_checkouts").insert({
      purchase_ref: purchaseRef,
      checkout_session_id: session.id,
      email: userEmail ?? null,
      plan_id: priceId,
      mode: isRecurring ? "subscription" : "payment",
      amount_total: stripePrice.unit_amount == null ? null
        : (onboardingOffer ? offerCents - bundleDiscountCents : packUnitCents ?? stripePrice.unit_amount) + (isRecurring ? 0 : addOns.reduce((t, id) => t + ADDONS[id].cents, 0)),
      currency,
      environment,
      status: "pending",
      claimed_by_user_id: userId ?? null,
      claimed_at: userId ? new Date().toISOString() : null,
    }).then(({ error }) => { if (error) console.error("pending_checkouts insert", error); });
    // @ts-ignore EdgeRuntime is provided by the runtime
    if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(record); else await record;

    return new Response(JSON.stringify(embedded ? { clientSecret: session.client_secret } : { url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("create-checkout error", error);
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
