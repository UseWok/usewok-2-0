import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.24.2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { PACKS, accountPackCents, isLegacyOrder, packCents, upgradeCents } from "../_shared/pack-rules.js";
import { applyPackUpgrade } from "../_shared/pack-upgrade.ts";

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const Body = z.object({
  action: z.enum(["preview", "purchase"]),
  orderId: z.string().uuid(),
  target: z.enum(["allin", "bundle"]),
  environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().url().max(1000).optional(),
  confirmed: z.boolean().optional(),
});
const json = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
function allowedUrl(value: string) {
  try {
    const u = new URL(value);
    return (u.protocol === "https:" && (/^(www\.)?usewok\.com$/.test(u.hostname) || /^[\w-]+\.lovable\.app$/.test(u.hostname))) || (u.protocol === "http:" && u.hostname === "localhost");
  } catch { return false; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) return json({ error: "Sign in to continue." }, 401);
    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: "Invalid request" }, 400);
    const { action, orderId, target, environment, returnUrl, confirmed } = parsed.data;

    const { data: order } = await supabase.from("orders")
      .select("id,status,environment,stripe_customer_id,metadata,created_at,products(code)")
      .eq("id", orderId).eq("customer_id", user.id).is("archived_at", null).maybeSingle();
    if (!order || order.status !== "paid") return json({ error: "Active workspace not found" }, 404);
    if (order.environment !== environment) return json({ error: "Payment environment mismatch" }, 400);
    const current = (order as any).products?.code as string;
    const legacy = isLegacyOrder((order as any).created_at);
    const cents = upgradeCents(current, target, legacy);
    if (cents === null) return json({ error: "This pack is already included in your plan." }, 409);
    if (accountPackCents(user.id, target) === null) return json({ error: "This pack is not available for your account." }, 409);
    const pack = PACKS[target as keyof typeof PACKS];
    const description = `Upgrade to ${pack.name}`;
    const stripe = createStripeClient(environment as StripeEnv);

    let customerId = order.stripe_customer_id as string | null;
    let saved: { brand: string; last4: string } | null = null;
    let paymentMethod: string | undefined;
    if (customerId) {
      const customer: any = await stripe.customers.retrieve(customerId);
      if (!customer.deleted) {
        const dpm = customer.invoice_settings?.default_payment_method;
        paymentMethod = typeof dpm === "string" ? dpm : dpm?.id;
        if (!paymentMethod) {
          const list = await stripe.paymentMethods.list({ customer: customerId, type: "card", limit: 1 });
          paymentMethod = list.data[0]?.id;
        }
        if (paymentMethod) {
          const pm = await stripe.paymentMethods.retrieve(paymentMethod);
          if (pm.card) saved = { brand: pm.card.brand, last4: pm.card.last4 };
        }
      }
    }
    if (action === "preview") return json({ name: pack.name, from: current, amount_cents: cents, saved });

    const metadata = { upgradeTo: target, orderId: order.id, userId: user.id };
    // Every upgrade and repurchase pays on the full-page Stripe Checkout, exactly like a first purchase.
    void confirmed; void paymentMethod; void applyPackUpgrade;
    if (!returnUrl || !allowedUrl(returnUrl)) return json({ error: "Invalid return address" }, 400);
    if (!customerId) {
      const created = await stripe.customers.create({ email: user.email ?? undefined, metadata: { userId: user.id } });
      customerId = created.id;
      await supabase.from("orders").update({ stripe_customer_id: customerId }).eq("id", order.id);
    }
    // Full-page Stripe Checkout, same as a first purchase; back arrow returns to Billing.
    const cancelUrl = new URL(returnUrl); cancelUrl.search = "";
    // Show the target pack at its full price, then an automatic, locked discount for the pack already owned.
    const fullCents = packCents(target, legacy)!;
    const credit = fullCents - cents;
    let discounts: { coupon: string }[] | undefined;
    if (credit > 0) {
      const ownedName = PACKS[current as keyof typeof PACKS]?.name ?? "current";
      const coupon = await stripe.coupons.create({
        amount_off: credit, currency: "usd", duration: "once", max_redemptions: 1,
        name: `${ownedName} pack already paid`.slice(0, 40),
        metadata: { orderId: order.id, upgradeTo: target },
      });
      discounts = [{ coupon: coupon.id }];
    }
    const session = await stripe.checkout.sessions.create({
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: fullCents, product_data: { name: description } } }],
      ...(discounts ? { discounts } : { allow_promotion_codes: true }),
      mode: "payment",
      success_url: returnUrl,
      cancel_url: cancelUrl.toString(),
      customer: customerId,
      payment_method_types: ["card"],
      wallet_options: { link: { display: "never" } },
      payment_intent_data: { description, metadata },
      metadata,
    });
    return json({ status: "checkout", url: session.url });
  } catch (error) {
    console.error("upgrade-pack error", error);
    return json({ error: "We could not start this upgrade right now." }, 400);
  }
});
