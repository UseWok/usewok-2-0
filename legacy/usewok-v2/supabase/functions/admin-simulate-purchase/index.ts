import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Staff-only: creates (or resets) a demo "UseWok" workspace that mirrors a real
// post-purchase journey, without Stripe, emails, or production automations.
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ message: "Method not allowed." }, 405);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ message: "Sign in to continue." }, 401);
  const { data: auth } = await db.auth.getUser(token);
  const user = auth?.user;
  if (!user) return json({ message: "Your session expired." }, 401);
  const { data: isAdmin } = await db.rpc("has_role", { _user_id: user.id, _role: "admin" });
  if (!isAdmin) return json({ message: "Admins only." }, 403);

  let action = "create";
  try { const body = await request.json(); if (body?.action === "reset") action = "reset"; } catch { /* default create */ }

  // Reset: archive every previous simulation order owned by this admin.
  const { data: previous } = await db.from("orders").select("id").eq("customer_id", user.id)
    .eq("payment_source", "external_payment").not("metadata->>simulation", "is", null).is("archived_at", null);
  if (previous?.length) {
    await db.from("orders").update({ archived_at: new Date().toISOString() }).in("id", previous.map((o) => o.id));
  }
  if (action === "reset") return json({ ok: true, reset: previous?.length || 0 });

  // Demo organization with questionnaire answers, as if onboarding was completed.
  const answers = {
    url: "https://usewok.com",
    brandName: "UseWok",
    objective: "Make SaaS products easier to find, trust and recommend across search and AI answers.",
    audience: "Founders and marketing leads at early-stage SaaS companies",
    targetMarket: "United States",
    channels: ["Google Search", "LinkedIn & X", "Reference sites"],
    priority: "Be recommended by AI assistants",
    positioning: "The done-for-you visibility platform for SaaS: human-written articles, certified social posts and directory placements, all verified with live URLs.",
  };
  const { data: org, error: orgError } = await db.from("organizations").insert({
    customer_owner_id: user.id,
    name: "UseWok",
    domain: "usewok.com",
    website_url: "https://usewok.com",
    questionnaire_answers: answers,
    selected_social_networks: ["linkedin", "x"],
    internal_notes: "Simulation workspace — safe to reset.",
  }).select("id").single();
  if (orgError || !org) return json({ message: "Could not create the demo workspace." }, 500);

  // Demo paid order (Growth), marked as a simulation so it never mixes with real revenue.
  const { data: product } = await db.from("products").select("id").eq("code", "growth").eq("active", true).maybeSingle();
  if (!product) return json({ message: "Growth is not available." }, 409);
  const { data: revision } = await db.from("product_revisions").select("id").eq("product_id", product.id).eq("active", true).order("revision_number", { ascending: false }).limit(1).maybeSingle();
  const startedAt = new Date();
  const { data: order, error: orderError } = await db.from("orders").insert({
    organization_id: org.id,
    customer_id: user.id,
    product_id: product.id,
    product_revision_id: revision?.id ?? null,
    starts_at: startedAt.toISOString(),
    ends_at: new Date(startedAt.getTime() + 10 * 86400000).toISOString(),
    status: "paid",
    fulfillment_status: "active",
    environment: "test",
    customer_email: user.email,
    amount_paid_cents: 8900,
    currency: "usd",
    purchased_at: new Date().toISOString(),
    payment_source: "external_payment",
    metadata: { simulation: true, label: "Simulated purchase" },
  }).select("id").single();
  if (orderError || !order) return json({ message: "Could not create the demo order." }, 500);

  // Same fulfillment pipeline as a real purchase.
  await db.rpc("generate_order_items", { _order_id: order.id });
  await db.rpc("schedule_items", { _order_id: order.id });
  await db.rpc("recalc_pending", { _order_id: order.id, _revision_id: null, _apply: true });

  // Prefilled client instructions, as if the buyer had completed the post-purchase form.
  await db.rpc("save_client_instructions", {
    _order_id: order.id,
    _data: {
      tone: "Confident, clear and friendly",
      topicsToAvoid: "Competitor names, unverified claims",
      mustMention: "Verified live URLs, human-written content, one-time payment",
      keywords: "AI visibility, SaaS SEO, directory submissions",
      notes: "Simulation data — replace freely.",
    },
    _expected_revision: null,
    _submit: false,
    _dismiss: false,
  });

  return json({ ok: true, orderId: order.id, workspaceUrl: "/app/impact" });
});
