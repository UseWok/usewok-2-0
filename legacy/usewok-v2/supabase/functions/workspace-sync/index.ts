import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Links a signed-in customer's paid plan to the website from their questionnaire,
// so admin-granted and Stripe plans open the same workspace.
Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ message: "Method not allowed." }, 405);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ message: "Sign in to continue." }, 401);
  const { data: auth } = await db.auth.getUser(token);
  const user = auth?.user;
  if (!user) return json({ message: "Your session expired." }, 401);

  const { data: orders } = await db.from("orders").select("id,organization_id").eq("customer_id", user.id)
    .eq("status", "paid").is("archived_at", null);
  if (!orders?.length) return json({ paid: false });

  let answers: Record<string, unknown> = {};
  try {
    const body = await request.json();
    if (body?.answers && typeof body.answers === "object" && !Array.isArray(body.answers)) answers = body.answers;
  } catch { /* answers optional */ }
  const rawUrl = String(answers.url ?? "").trim().slice(0, 300);
  let site: URL | null = null;
  try { site = rawUrl ? new URL(/^https?:/i.test(rawUrl) ? rawUrl : `https://${rawUrl}`) : null; } catch { site = null; }

  let { data: org } = await db.from("organizations").select("id,website_url").eq("customer_owner_id", user.id).order("created_at").limit(1).maybeSingle();
  const nets = Array.isArray(answers.channels) ? answers.channels.map(String).slice(0, 10) : [];
  if (!org && site) {
    const { data } = await db.from("organizations").insert({
      customer_owner_id: user.id, name: String(answers.brandName || site.hostname.replace(/^www\./, "")).slice(0, 120),
      domain: site.hostname.replace(/^www\./, ""), website_url: site.toString(),
      questionnaire_answers: answers, selected_social_networks: nets,
    }).select("id,website_url").single();
    org = data;
  } else if (org && !org.website_url && site) {
    await db.from("organizations").update({ website_url: site.toString(), domain: site.hostname.replace(/^www\./, ""), questionnaire_answers: answers }).eq("id", org.id);
  }
  if (org) {
    for (const o of orders.filter((o) => !o.organization_id)) {
      await db.from("orders").update({ organization_id: org.id }).eq("id", o.id);
      await db.rpc("generate_order_items", { _order_id: o.id }); await db.rpc("schedule_items", { _order_id: o.id });
      await db.rpc("recalc_pending", { _order_id: o.id, _revision_id: null, _apply: true });
    }
  }
  return json({ paid: true });
});
