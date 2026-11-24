import { createClient } from "npm:@supabase/supabase-js@2";
import { ADDON_IDS, applyAddOns, featuresFor } from "../_shared/fulfillment.ts";
import { runAdminService } from "../_shared/admin-service.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {sendCampaignConfirmation} from '../_shared/campaign-confirmation.ts';

const headers = {
  ...corsHeaders,
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return json({ message: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return json({ message: "User management is unavailable." }, 500);

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ message: "Sign in to continue." }, 401);
  const db = createClient(url, key);
  const { data: account, error: authError } = await db.auth.getUser(token);
  if (authError || !account.user) return json({ message: "Your session expired." }, 401);
  const { data: isAdmin, error: roleError } = await db.rpc("has_role", { _user_id: account.user.id, _role: "admin" });
  if (roleError || !isAdmin) return json({ message: "Administrator access required." }, 403);

  let page = 1;
  let body: any;
  try {
    body = await request.json();
    page = Number(body?.page);
  } catch {
    return json({ message: "Invalid request." }, 400);
  }
  if (body?.action === "set_plan") return setPlan(db, account.user.id, body);
  const origin = appOrigin(request);
  if (body?.action === "create_client") return createClientWorkspace(db, account.user.id, body, origin);
  if (body?.action === "resend_invite") return resendInvite(db, account.user.id, body, origin);
  if (body?.action === "add_extras") return addExtras(db, account.user.id, body);
  if (!Number.isInteger(page) || page < 1 || page > 10000) return json({ message: "Invalid page." }, 400);

  const perPage = 100;
  const { data, error } = await db.auth.admin.listUsers({ page, perPage });
  if (error) return json({ message: "Users could not be loaded." }, 500);
  const accounts = data?.users ?? [];
  const ids = accounts.map((user) => user.id);
  if (!ids.length) return json({ users: [], page, hasMore: false, total: data?.total ?? 0 });

  const { data: planRows } = await db.from("orders").select("customer_id,status,products(code,name)")
    .in("customer_id", ids).eq("status", "paid").is("archived_at", null).order("purchased_at", { ascending: false });
  const plans = new Map<string, string>();
  for (const row of planRows ?? []) if (!plans.has(row.customer_id)) plans.set(row.customer_id, (row as any).products?.code ?? "free");
  const [rolesResult, profilesResult, demoResult] = await Promise.all([
    db.from("user_roles").select("user_id,role").in("user_id", ids),
    db.from("profiles").select("id,display_name,full_name").in("id", ids),
    db.from("account_demo_settings").select("user_id,enabled").in("user_id", ids),
  ]);
  if (rolesResult.error || profilesResult.error || demoResult.error) return json({ message: "User settings could not be loaded." }, 500);
  const demoEnabled = new Set((demoResult.data || []).filter(row => row.enabled).map(row => row.user_id));
  const roles = new Map<string, string[]>();
  for (const row of rolesResult.data ?? []) {
    roles.set(row.user_id, [...(roles.get(row.user_id) ?? []), row.role]);
  }
  const profiles = new Map((profilesResult.data ?? []).map((profile) => [profile.id, profile]));
  return json({
    users: accounts.map((user) => {
      const assigned = roles.get(user.id) ?? [];
      const role = assigned.includes("owner") ? "owner" : assigned.includes("operator") ? "operator" : assigned.includes("admin") ? "admin" : "user";
      const profile = profiles.get(user.id);
      return {
        id: user.id,
        email: user.email ?? "",
        name: profile?.full_name || profile?.display_name || user.user_metadata?.full_name || "",
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
        role,
        plan: plans.get(user.id) ?? "free",
        demoEnabled: demoEnabled.has(user.id),
      };
    }),
    page,
    hasMore: accounts.length === perPage,
    total: data?.total ?? null,
  });
});
async function setPlan(db: any, actorId: string, body: any) {
  const userId = String(body?.userId ?? "");
  const plan = String(body?.plan ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !/^[a-z_]{2,40}$/.test(plan)) return json({ message: "Invalid request." }, 400);
  const { data: target } = await db.auth.admin.getUserById(userId);
  if (!target?.user) return json({ message: "Unknown user." }, 404);
  const { data: current } = await db.from("orders").select("id,status,product_id").eq("customer_id", userId)
    .eq("status", "paid").is("archived_at", null);
  const now = new Date().toISOString();

  if (plan === "free") {
    if (current?.length) {
      const { error } = await db.from("orders").update({ status: "cancelled", archived_at: now, payment_changed_by: actorId, payment_changed_at: now, admin_note: "Set to free by admin" })
        .in("id", current.map((o: any) => o.id));
      if (error) return json({ message: "The plan could not be removed." }, 500);
    }
    await db.from("audit_logs").insert({ actor_id: actorId, actor_type: "admin", action: "admin_set_plan", entity_type: "user", entity_id: userId, before_data: { orders: current?.map((o: any) => o.id) ?? [] }, after_data: { plan: "free" } });
    return json({ plan: "free" });
  }

  const { data: product } = await db.from("products").select("id,code,name,default_duration_days,type")
    .eq("code", plan).eq("active", true).neq("type", "upgrade").is("archived_at", null).maybeSingle();
  if (!product) return json({ message: "This plan is not available." }, 400);
  if (current?.some((o: any) => o.product_id === product.id)) return json({ plan: product.code });
  if (["growth", "allin", "bundle"].includes(plan)) {
    const { data: company } = await db.from("organizations").select("name,website_url").eq("customer_owner_id", userId).is("archived_at", null).order("created_at").limit(1).maybeSingle();
    try {
      const result = await runAdminService(db, { actorId, agentKeyId: null }, "activations.create", {
        user_id: userId, startup_name: company?.name || target.user.user_metadata?.full_name || "Client workspace",
        website_url: company?.website_url || "", pack_code: plan, request_key: body.requestKey || crypto.randomUUID(), environment: "live",
      });
      await db.rpc('prepare_authorized_campaigns');
      if(result.workspace_id)await sendCampaignConfirmation(db,result.workspace_id);
      return json({ plan, orderId: result.workspace_id });
    } catch (error) { return json({ message: error instanceof Error ? error.message : "The pack could not be activated." }, 400); }
  }
  if (current?.length) {
    await db.from("orders").update({ status: "cancelled", archived_at: now, payment_changed_by: actorId, payment_changed_at: now, admin_note: `Replaced by ${product.name} (admin)` })
      .in("id", current.map((o: any) => o.id));
  }
  const { data: revision } = await db.from("product_revisions").select("id,configuration_snapshot").eq("product_id", product.id)
    .eq("active", true).order("revision_number", { ascending: false }).limit(1).maybeSingle();
  const days = Number(revision?.configuration_snapshot?.duration_days ?? product.default_duration_days) || 14;
  const { data: org } = await db.from("organizations").select("id").eq("customer_owner_id", userId).order("created_at").limit(1).maybeSingle();
  const { data: order, error } = await db.from("orders").insert({
    organization_id: org?.id ?? null, customer_id: userId, product_id: product.id, product_revision_id: revision?.id ?? null,
    status: "paid", fulfillment_status: "pending", environment: "live", customer_email: target.user.email ?? null,
    amount_paid_cents: 0, currency: "usd", purchased_at: now, starts_at: now,
    ends_at: new Date(Date.now() + days * 86400000).toISOString(), metadata: { granted_by_admin: true },
    payment_source: "complimentary", admin_note: "Plan granted by admin", payment_changed_by: actorId, payment_changed_at: now,
  }).select("id").single();
  if (error || !order) { console.error("set_plan", error); return json({ message: "The plan could not be granted." }, 500); }
  await db.rpc("generate_order_items", { _order_id: order.id }); await db.rpc("schedule_items", { _order_id: order.id });
  await db.from("notifications").insert({ user_id: userId, workspace_id: order.id, type: "plan_started", title: `Your ${product.name} plan has started`, body: "Your workspace is ready. Your included work is now being scheduled.", target_url: "/app/impact" });
  await db.from("audit_logs").insert({ actor_id: actorId, actor_type: "admin", action: "admin_set_plan", entity_type: "orders", entity_id: order.id, before_data: { orders: current?.map((o: any) => o.id) ?? [] }, after_data: { plan: product.code, user_id: userId } });
  return json({ plan: product.code, orderId: order.id });
}

function appOrigin(request: Request) {
  const o = request.headers.get("origin") ?? "";
  return /^https:\/\/([a-z0-9-]+\.)*(usewok\.com|lovable\.app)$/i.test(o) || /^http:\/\/localhost(:\d+)?$/.test(o) ? o : "https://usewok.com";
}
const SOURCES = ["stripe", "paid_manually", "complimentary", "external_payment"];
const cleanAddOns = (v: unknown) => Array.isArray(v) ? [...new Set(v.map(String).filter((a) => (ADDON_IDS as readonly string[]).includes(a)))] : [];

async function sendSignInLink(db: any, email: string, origin: string) {
  const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${origin}/auth/callback` } });
  return !error;
}

/** Admin "Add client": creates the same order → workspace → deliverables as a Stripe purchase. */
async function createClientWorkspace(db: any, actorId: string, body: any, origin: string) {
  const email = String(body?.email ?? "").trim().toLowerCase();
  const brand = String(body?.brand ?? "").trim().slice(0, 120);
  let website = String(body?.website ?? "").trim().slice(0, 300);
  const source = String(body?.source ?? "");
  const reference = String(body?.reference ?? "").trim();
  const addOns = cleanAddOns(body?.addOns);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ message: "Enter a valid email." }, 400);
  if (!brand) return json({ message: "Enter the brand name." }, 400);
  if (!SOURCES.includes(source)) return json({ message: "Pick a payment source." }, 400);
  if (reference && !/^[A-Za-z0-9_]{3,200}$/.test(reference)) return json({ message: "The Stripe reference looks invalid." }, 400);
  if (source === "stripe" && !reference) return json({ message: "Add the Stripe Checkout Session or Payment ID." }, 400);
  let site: URL | null = null;
  if (website) { try { site = new URL(/^https?:/i.test(website) ? website : `https://${website}`); website = site.toString(); } catch { return json({ message: "The website looks invalid." }, 400); } }

  if (reference) {
    const col = reference.startsWith("cs_") ? "stripe_checkout_session_id" : "stripe_payment_intent_id";
    const { data: dup } = await db.from("orders").select("id").eq(col, reference).maybeSingle();
    if (dup) return json({ message: "This Stripe payment already has a workspace. The webhook created it automatically." }, 409);
  }

  // Create or link the account; new clients get an invite to claim it.
  let userId: string | null = null;
  let invited = false;
  const { data: profile } = await db.from("profiles").select("id").ilike("email", email).limit(1).maybeSingle();
  userId = profile?.id ?? null;
  if (!userId) {
    const { data: inv } = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${origin}/auth/callback`, data: { full_name: brand } });
    userId = inv?.user?.id ?? null;
    invited = Boolean(userId);
    if (!userId) {
      const { data: link } = await db.auth.admin.generateLink({ type: "magiclink", email });
      userId = link?.user?.id ?? null;
    }
  }
  if (!userId) return json({ message: "The client account could not be created." }, 500);
  await db.from("profiles").upsert({ id: userId, email }, { onConflict: "id" });

  const { data: open } = await db.from("orders").select("id").eq("customer_id", userId).eq("status", "paid").is("archived_at", null).limit(1);
  if (open?.length) return json({ message: "This client already has an active workspace.", orderId: open[0].id }, 409);

  let { data: org } = await db.from("organizations").select("id").eq("customer_owner_id", userId).order("created_at").limit(1).maybeSingle();
  const orgFields = { name: brand, ...(site && { website_url: website, domain: site.hostname.replace(/^www\./, "") }) };
  if (org) await db.from("organizations").update(orgFields).eq("id", org.id);
  else ({ data: org } = await db.from("organizations").insert({ customer_owner_id: userId, ...orgFields }).select("id").single());

  const { data: product } = await db.from("products").select("id,code,name,default_duration_days")
    .eq("stripe_price_id", "growth_once").eq("active", true).is("archived_at", null).maybeSingle();
  if (!product) return json({ message: "The Growth plan is not available." }, 400);
  const { data: revision } = await db.from("product_revisions").select("id,configuration_snapshot").eq("product_id", product.id)
    .eq("active", true).order("revision_number", { ascending: false }).limit(1).maybeSingle();
  const days = Number(revision?.configuration_snapshot?.duration_days ?? product.default_duration_days) || 10;
  const now = new Date();
  const { data: order, error } = await db.from("orders").insert({
    organization_id: org?.id ?? null, customer_id: userId, product_id: product.id, product_revision_id: revision?.id ?? null,
    status: "paid", fulfillment_status: "pending", environment: "live", customer_email: email,
    amount_paid_cents: 0, currency: "usd", purchased_at: now.toISOString(), starts_at: now.toISOString(),
    ends_at: new Date(now.getTime() + days * 86400000).toISOString(),
    stripe_checkout_session_id: reference.startsWith("cs_") ? reference : null,
    stripe_payment_intent_id: reference && !reference.startsWith("cs_") ? reference : null,
    metadata: { created_by_admin: true, website: website || null, addOns, features: featuresFor(addOns), stripe_reference: reference || null },
    payment_source: source, admin_note: "Client added by admin", payment_changed_by: actorId, payment_changed_at: now.toISOString(),
  }).select("id").single();
  if (error || !order) { console.error("create_client", error); return json({ message: "The workspace could not be created." }, 500); }
  await db.rpc("generate_order_items", { _order_id: order.id }); await db.rpc("schedule_items", { _order_id: order.id });
  await applyAddOns(db, order.id, [...new Set([...addOns, "social"])]);
  await db.from("notifications").insert({ user_id: userId, workspace_id: order.id, type: "plan_started", title: "Your workspace is ready", body: "Your Growth plan has started. Complete your brand brief within 48 hours.", target_url: "/app/brief" });
  if (!invited) await sendSignInLink(db, email, origin);
  await db.from("audit_logs").insert({ actor_id: actorId, actor_type: "admin", action: "admin_create_client", entity_type: "orders", entity_id: order.id, after_data: { email, brand, website, addOns, source, reference: reference || null, invited } });
  return json({ orderId: order.id, invited });
}

async function resendInvite(db: any, actorId: string, body: any, origin: string) {
  const orderId = String(body?.orderId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return json({ message: "Invalid request." }, 400);
  const { data: order } = await db.from("orders").select("id,customer_id,customer_email").eq("id", orderId).maybeSingle();
  if (!order?.customer_email) return json({ message: "This order has no client email." }, 400);
  let ok = false;
  if (order.customer_id) {
    const { data: u } = await db.auth.admin.getUserById(order.customer_id);
    if (u?.user && !u.user.email_confirmed_at && !u.user.last_sign_in_at) {
      ok = !(await db.auth.admin.inviteUserByEmail(order.customer_email, { redirectTo: `${origin}/auth/callback` })).error;
    }
  }
  if (!ok) ok = await sendSignInLink(db, order.customer_email, origin);
  if (!ok) return json({ message: "The invite could not be sent." }, 500);
  await db.from("audit_logs").insert({ actor_id: actorId, actor_type: "admin", action: "admin_resend_invite", entity_type: "orders", entity_id: orderId, after_data: { email: order.customer_email } });
  return json({ sent: true });
}

async function addExtras(db: any, actorId: string, body: any) {
  const orderId = String(body?.orderId ?? "");
  const addOns = cleanAddOns(body?.addOns);
  if (!/^[0-9a-f-]{36}$/i.test(orderId) || !addOns.length) return json({ message: "Invalid request." }, 400);
  const { data: order } = await db.from("orders").select("id,customer_id").eq("id", orderId).eq("status", "paid").maybeSingle();
  if (!order) return json({ message: "Unknown workspace." }, 404);
  const added = await applyAddOns(db, orderId, addOns);
  if (added.length && order.customer_id) {
    await db.from("notifications").insert({ user_id: order.customer_id, workspace_id: orderId, type: "addon_activated", title: "New work added to your plan", body: "Your workspace was updated with new deliverables.", target_url: "/app/work" });
  }
  await db.from("audit_logs").insert({ actor_id: actorId, actor_type: "admin", action: "admin_add_extras", entity_type: "orders", entity_id: orderId, after_data: { added } });
  return json({ added });
}
