import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.24.2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { ONE_TIME_BY_CODE } from "../_shared/one-time-packs.js";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function allowedReturnUrl(value: string) {
  try {
    const u = new URL(value);
    return (u.protocol === "https:" && (/^(www\.)?usewok\.com$/.test(u.hostname) || /^[\w-]+\.lovable\.app$/.test(u.hostname))) || (u.protocol === "http:" && u.hostname === "localhost");
  } catch { return false; }
}

const PurchaseSchema = z.object({
  action: z.literal("purchase"),
  orderId: z.string().uuid(),
  addon: z.enum(["youtube_launch", "social_distribution", "scan_once", "usewok_article", "founder_boost"]),
  environment: z.enum(["sandbox", "live"]),
  // Only our own app may receive the shopper after checkout.
  returnUrl: z.string().url().max(2000).refine(allowedReturnUrl, "Return address must be on usewok.com"),
  confirmed: z.boolean().optional(),
});
const PreviewSchema = z.object({
  action: z.literal("preview"),
  orderId: z.string().uuid(),
  addon: z.enum(["youtube_launch", "social_distribution", "scan_once", "usewok_article", "founder_boost"]),
  environment: z.enum(["sandbox", "live"]),
});

const ConfirmSchema = z.object({
  action: z.literal("confirm_checkout"),
  sessionId: z.string().regex(/^[a-zA-Z0-9_-]+$/),
  environment: z.enum(["sandbox", "live"]),
});

const BodySchema = z.discriminatedUnion("action", [PurchaseSchema, ConfirmSchema, PreviewSchema]);
// Server-side prices; never trust the browser.
const ADDONS: Record<string, { cents: number; name: string }> = {
  youtube_launch: { cents: 4900, name: "YouTube Launch" },
  social_distribution: { cents: 2900, name: "Social Distribution" },
  ...Object.fromEntries(Object.values(ONE_TIME_BY_CODE).map((p: any) => [p.code, { cents: p.cents, name: p.name }])),
};
// One-time packs can be bought again; they are recorded per payment (metadata.pack), never as a workspace feature flag.
const isPack = (code: string) => code in ONE_TIME_BY_CODE;

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return json({ error: "Unauthorized" }, 401);

    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const stripe = createStripeClient(parsed.data.environment as StripeEnv);

    if (parsed.data.action === "confirm_checkout") {
      const session = await stripe.checkout.sessions.retrieve(parsed.data.sessionId);
      if (session.metadata?.userId !== user.id || !(String(session.metadata?.addon ?? session.metadata?.pack) in ADDONS)) {
        return json({ error: "This checkout does not belong to this account." }, 403);
      }
      if (session.payment_status !== "paid") {
        return json({ error: "Payment is not complete yet." }, 409);
      }
      const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
      // Activation happens only in the verified webhook; this call just saves the card on Stripe.
      if (paymentIntentId && typeof session.customer === "string") {
        const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
        const paymentMethodId = typeof intent.payment_method === "string" ? intent.payment_method : intent.payment_method?.id;
        if (paymentMethodId) {
          await stripe.customers.update(session.customer, { invoice_settings: { default_payment_method: paymentMethodId } });
        }
      }
      return json({ status: "processing" });
    }

    const { data: order } = await supabase
      .from("orders")
      .select("id,status,environment,stripe_customer_id,metadata")
      .eq("id", parsed.data.orderId)
      .eq("customer_id", user.id)
      .maybeSingle();
    if (!order || order.status !== "paid") return json({ error: "Active workspace not found" }, 404);
    if (order.environment !== parsed.data.environment) return json({ error: "Payment environment mismatch" }, 400);

    const metadata = order.metadata && typeof order.metadata === "object" ? order.metadata : {};
    const features = metadata.features && typeof metadata.features === "object" ? metadata.features : {};
    const addon = parsed.data.addon;
    const spec = ADDONS[addon];
    if (!isPack(addon) && (features as Record<string, unknown>)[addon] === true) return json({ status: "succeeded" });
    const meta = isPack(addon) ? { pack: addon, orderId: order.id, userId: user.id } : { addon, orderId: order.id, userId: user.id };
    if (!order.stripe_customer_id) {
      if (parsed.data.action === "preview") return json({ name: spec.name, amount_cents: spec.cents, saved: null });
      // Complimentary or admin-granted workspaces have no billing customer yet: create one.
      const created = await stripe.customers.create({ email: user.email ?? undefined, metadata: { userId: user.id, orderId: order.id } });
      const { error: attachError } = await supabase.from("orders").update({ stripe_customer_id: created.id }).eq("id", order.id);
      if (attachError) throw attachError;
      order.stripe_customer_id = created.id;
    }

    const customer = await stripe.customers.retrieve(order.stripe_customer_id);
    if (customer.deleted) return json({ error: "Billing customer is no longer available." }, 409);
    const defaultPaymentMethod = typeof customer.invoice_settings?.default_payment_method === "string"
      ? customer.invoice_settings.default_payment_method
      : customer.invoice_settings?.default_payment_method?.id;

    if (parsed.data.action === "preview") {
      let saved = null;
      // Charge a saved card only after the customer explicitly confirmed it in the dialog.
      if (defaultPaymentMethod) {
        const pm = await stripe.paymentMethods.retrieve(defaultPaymentMethod);
        if (pm.card) saved = { brand: pm.card.brand, last4: pm.card.last4 };
      }
      return json({ name: spec.name, amount_cents: spec.cents, saved });
    }

    if (defaultPaymentMethod) {
      if (parsed.data.confirmed !== true) return json({ error: "Please confirm this purchase before charging your saved card." }, 400);
      try {
        const intent = await stripe.paymentIntents.create({
          amount: spec.cents,
          currency: "usd",
          customer: order.stripe_customer_id,
          payment_method: defaultPaymentMethod,
          confirm: true,
          off_session: true,
          description: spec.name,
          metadata: meta,
        }, { idempotencyKey: isPack(addon) ? `${addon}-${order.id}-${Math.floor(Date.now() / 60000)}` : `${addon}-${order.id}` });
        // Webhook (payment_intent.succeeded) is the source of truth for activation.
        if (intent.status === "succeeded" || intent.status === "processing") return json({ status: "processing" });
      } catch (error) {
        console.info("Saved payment method needs customer action", (error as Error).message);
      }
    }

    const session = await stripe.checkout.sessions.create({
      line_items: [{
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: spec.cents,
          product_data: { name: spec.name },
        },
      }],
      mode: "payment",
      ui_mode: "embedded_page",
      return_url: parsed.data.returnUrl,
      customer: order.stripe_customer_id,
      payment_method_types: ["card"],
      wallet_options: { link: { display: "never" } },
      allow_promotion_codes: true,
      payment_intent_data: {
        description: spec.name,
        metadata: meta,
      },
      metadata: meta,
    });
    return json({ status: "checkout", clientSecret: session.client_secret });
  } catch (error) {
    console.error("purchase-addon error", error);
    return json({ error: "We could not start this purchase right now." }, 400);
  }
});