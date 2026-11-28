import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.24.2";
import { createStripeClient } from "../_shared/stripe.ts";
import { directoryIdentity } from "../_shared/directory-rules.js";
import { DIRECTORY_TIERS, DIRECTORY_CATEGORIES, PRICING_MODELS, extraLinkCount } from "../_shared/directory-tiers.js";

// Directory tiers are priced on the server only; the browser just names a tier.
const Submission = z.object({
  website_url: z.string().min(3).max(500),
  name: z.string().min(1).max(120),
  headline: z.string().min(10).max(160),
  description: z.string().min(80).max(2400),
  category: z.enum(DIRECTORY_CATEGORIES as [string, ...string[]]),
  best_for: z.array(z.string().min(2).max(80)).max(4).default([]),
  pricing_model: z.enum(PRICING_MODELS as [string, ...string[]]).optional(),
  links: z.array(z.object({ label: z.string().min(2).max(40), url: z.string().url().max(500) })).max(4).default([]),
}).strict();
const Body = z.object({
  action: z.enum(["preview", "purchase"]),
  tier: z.enum(["free", "fast", "featured", "spotlight"]).optional(),
  submission: Submission.optional(),
  confirmed: z.boolean().optional(),
  environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().max(1000).optional(),
}).strict();
const okUrl = (u: string) => { try { const x = new URL(u); return (x.protocol === "https:" && (/^(www\.)?usewok\.com$/.test(x.hostname) || /\.lovable\.app$/.test(x.hostname))) || x.hostname === "localhost"; } catch { return false; } };
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    const { data: { user } } = token ? await db.auth.getUser(token) : { data: { user: null } };
    if (!user?.email) return json({ error: "Sign in to submit your SaaS." }, 401);
    const p = Body.safeParse(await req.json().catch(() => ({})));
    if (!p.success) return json({ error: "Please complete every required field.", fields: p.error.flatten().fieldErrors }, 400);
    const b = p.data;
    const stripe = createStripeClient(b.environment);

    // Any paid UseWok workspace unlocks a listing without badge or queue.
    const { data: paidOrders } = await db.from("orders").select("id,stripe_customer_id").eq("customer_id", user.id).eq("status", "paid").is("archived_at", null).eq("environment", b.environment);
    const packIncluded = Boolean(paidOrders?.length);

    // Saved card: reuse the customer of a workspace purchase, or a customer tagged with this user.
    let customerId = paidOrders?.find((o) => o.stripe_customer_id)?.stripe_customer_id as string | undefined;
    if (!customerId) {
      const found = await stripe.customers.search({ query: `metadata['userId']:'${user.id}'`, limit: 1 });
      customerId = found.data[0]?.id;
    }
    let paymentMethod: string | undefined; let saved: { brand: string; last4: string } | null = null;
    if (customerId) {
      const c: any = await stripe.customers.retrieve(customerId);
      if (!c.deleted) {
        const dpm = c.invoice_settings?.default_payment_method;
        paymentMethod = typeof dpm === "string" ? dpm : dpm?.id;
        if (!paymentMethod) paymentMethod = (await stripe.paymentMethods.list({ customer: customerId, type: "card", limit: 1 })).data[0]?.id;
        if (paymentMethod) { const pm = await stripe.paymentMethods.retrieve(paymentMethod); if (pm.card) saved = { brand: pm.card.brand, last4: pm.card.last4 }; }
      }
    }
    if (b.action === "preview") return json({ saved, pack_included: packIncluded, email: user.email });

    if (!b.tier || !b.submission) return json({ error: "Choose a listing option." }, 400);
    const s = b.submission;
    const identity = directoryIdentity(/^https?:\/\//i.test(s.website_url) ? s.website_url : `https://${s.website_url}`);
    if (!identity) return json({ error: "Enter a valid public website." }, 400);
    const { data: listed } = await db.from("client_directory_listings").select("id,owner_user_id").eq("source_key", identity.source_key).eq("status", "published").maybeSingle();
    if (listed && b.tier === "free") return json({ error: "This website is already listed in the directory." }, 409);
    if (listed?.owner_user_id && listed.owner_user_id !== user.id) return json({ error: "This listing belongs to another account." }, 409);
    const submission = { ...s, website_url: identity.website_url, links: s.links.slice(0, extraLinkCount(b.tier === "free" && packIncluded ? "fast" : b.tier)) };
    const base = { website_url: identity.website_url, company_name: s.name, contact_email: user.email, owner_user_id: user.id, submission };

    if (b.tier === "free") {
      const { data: prior } = await db.from("client_directory_jobs").select("id").eq("website_url", identity.website_url).neq("status", "awaiting_payment").limit(1);
      if (prior?.length) return json({ error: "This website is already in the queue." }, 409);
      const tier = packIncluded ? "fast" : "free";
      const { error } = await db.from("client_directory_jobs").insert({ ...base, tier, available_at: new Date(Date.now() + (packIncluded ? 0 : 21 * 864e5)).toISOString() });
      if (error) throw error;
      return json({ queued: true, included: packIncluded });
    }

    const tier = DIRECTORY_TIERS[b.tier];
    const description = `UseWok Directory · ${tier.name}`;
    const metadata = { kind: "directory", tier: b.tier, website_url: identity.website_url, name: s.name.slice(0, 120), email: user.email, userId: user.id };

    // One-click: the card already saved on this account, after the buyer confirmed the exact amount.
    if (b.confirmed && customerId && paymentMethod) {
      try {
        const pi = await stripe.paymentIntents.create({ amount: tier.cents, currency: "usd", customer: customerId, payment_method: paymentMethod, off_session: true, confirm: true, description, metadata });
        if (pi.status === "succeeded") {
          const { error } = await db.from("client_directory_jobs").upsert({ ...base, tier: b.tier, available_at: new Date().toISOString(), stripe_checkout_session_id: pi.id }, { onConflict: "stripe_checkout_session_id", ignoreDuplicates: true });
          if (error) throw error;
          return json({ paid: true });
        }
      } catch (e) { console.warn("directory one-click fell back to checkout", e instanceof Error ? e.message : e); }
    }

    if (!b.returnUrl || !okUrl(b.returnUrl)) return json({ error: "Invalid return URL" }, 400);
    if (!customerId) customerId = (await stripe.customers.create({ email: user.email, metadata: { userId: user.id } })).id;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: customerId,
      line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: tier.cents, product_data: { name: description } } }],
      success_url: `${b.returnUrl}${b.returnUrl.includes("?") ? "&" : "?"}listing=paid`,
      cancel_url: b.returnUrl,
      metadata,
      payment_intent_data: { description, metadata, setup_future_usage: "off_session" },
    });
    // Details wait here until the webhook confirms payment, then the publisher lists it automatically.
    const { error } = await db.from("client_directory_jobs").insert({ ...base, tier: b.tier, status: "awaiting_payment", stripe_checkout_session_id: session.id });
    if (error) throw error;
    return json({ url: session.url });
  } catch (e) {
    console.error("directory-order", e);
    return json({ error: "Checkout could not start. Please try again." }, 500);
  }
});
