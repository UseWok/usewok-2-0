import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { INSTRUCTION_KEYS, normalizeClientWebsite, provisionSeed, provisionResponse, secureInviteUrl } from "../_shared/provisioning-rules.js";
import { sameHash } from "../_shared/agent-access.js";
import { isDisposableEmail } from "../_shared/disposable-email.js";
import { directoryIdentity, directoryUrl } from "../_shared/directory-rules.js";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });

const BodySchema = z.object({
  email: z.string().trim().email().max(320).transform((s) => s.toLowerCase()),
  brand_name: z.string().trim().min(1).max(120),
  website_url: z.string().trim().min(3).max(500),
  plan: z.enum(["growth", "growth_once"]).default("growth"),
  payment_source: z.literal("external_payment").default("external_payment"),
  environment: z.enum(["live", "test"]).default("live"),
  payment_reference: z.string().trim().max(200).optional(),
  audience: z.string().max(2500).optional(),
  target_market: z.string().max(2500).optional(),
  objective: z.string().max(2500).optional(),
  positioning: z.string().max(2500).optional(),
  instructions: z.object(Object.fromEntries(INSTRUCTION_KEYS.map((key) => [key, z.string().max(key === "company_name" ? 120 : key === "website_url" ? 500 : 2500).optional()]))).strict().optional(),
  channels: z.array(z.string().max(60)).max(10).optional(),
  idempotency_key: z.string().trim().min(8).max(120),
}).strict();
const InviteSchema = z.object({ action: z.literal("invite"), idempotency_key: z.string().trim().min(8).max(120) }).strict();
const digest = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))), (b) => b.toString(16).padStart(2, "0")).join("");

// API 2 — external client-creation apps provision a full paid workspace here.
// Auth: agent API key with the clients:write scope (hashed, revocable).
// Idempotent on idempotency_key: re-sending the same key returns the same workspace.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secret) return json({ success: false, error: "Client provisioning is unavailable." }, 503);
  const db = createClient(url, secret, { auth: { persistSession: false } });
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() || "";
  if (!given) return json({ success: false, error: "Missing API key." }, 401);
  const { data: agent } = await db.from("agent_api_keys").select("id,name,key_hash,scopes,expires_at,revoked_at").eq("key_prefix", given.slice(0, 20)).maybeSingle();
  const hash = await digest(given);
  if (!agent || !sameHash(agent.key_hash, hash) || agent.revoked_at || (agent.expires_at && new Date(agent.expires_at) <= new Date())) {
    return json({ success: false, error: "Invalid or revoked API key." }, 401);
  }
  if (!agent.scopes.includes("clients:write")) return json({ success: false, error: "This key needs the clients:write scope." }, 403);

  await db.from("agent_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", agent.id);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > 40000) return json({ success: false, error: "Request is too large." }, 413);
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return json({ success: false, error: "Invalid JSON." }, 400); }
  let requestId: string | null = null;
  const lease = crypto.randomUUID();
  const readResult = async (orderId: string, customerId: string, inviteUrl: string | null, reused: boolean) => {
    const { data: order, error } = await db.from("orders").select("id,organization_id,starts_at,ends_at").eq("id", orderId).eq("customer_id", customerId).eq("status", "paid").is("archived_at", null).single();
    if (error || !order) return json({ success: false, error: "Workspace is no longer active." }, 409);
    const { data: org } = await db.from("organizations").select("id,name,website_url,domain").eq("id", order.organization_id).single();
    if (!org) throw new Error("Workspace company data is unavailable.");
    const identity = directoryIdentity(org.website_url || "");
    const { data: listing } = identity ? await db.from("client_directory_listings").select("slug,status").eq("source_key", identity.source_key).maybeSingle() : { data: null };
    return json({ ...provisionResponse(order, org, customerId, inviteUrl, reused), directory_status: listing?.status || "queued", directory_url: listing?.status === "published" ? directoryUrl(listing.slug) : null, directory_candidate_url: identity ? directoryUrl(identity.slug) : null }, reused ? 200 : 201);
  };
  try {
    const invitation = InviteSchema.safeParse(input);
    if (invitation.success) {
      const { data: existing } = await db.from("client_provision_requests").select("id,order_id,customer_id").eq("agent_key_id", agent.id).eq("idempotency_key", invitation.data.idempotency_key).eq("status", "ready").maybeSingle();
      if (!existing) return json({ success: false, error: "Ready workspace not found for this credential." }, 404);
      const { data: permitted, error: permissionError } = await db.rpc("provision_invite_permission", { _request_id: existing.id, _agent_key_id: agent.id });
      if (permissionError) throw new Error("Could not check invitation eligibility.");
      if (!permitted) return json({ success: false, error: "This client already has an account. Ask them to sign in normally; a new invitation cannot be issued." }, 403);
      const { data: order } = await db.from("orders").select("customer_email").eq("id", existing.order_id).eq("status", "paid").is("archived_at", null).maybeSingle();
      if (!order?.customer_email) return json({ success: false, error: "Workspace is no longer active." }, 409);
      const { data: link, error } = await db.auth.admin.generateLink({ type: "magiclink", email: order.customer_email });
      if (error || !link?.properties?.hashed_token || link.user?.id !== existing.customer_id) throw new Error("Could not issue a new invitation.");
      await db.from("audit_logs").insert({ actor_type: "system", action: "client.invite_issued", entity_type: "order", entity_id: existing.order_id, after_data: { agent_key_id: agent.id } });
      return readResult(existing.order_id, existing.customer_id, secureInviteUrl(link.properties.hashed_token, existing.order_id), true);
    }
    const parsed = BodySchema.safeParse(input);
    if (!parsed.success) return json({ success: false, error: "Invalid payload. Stripe payments use the verified checkout flow; this endpoint grants an externally sold workspace.", fields: parsed.error.flatten().fieldErrors }, 400);
    const body = parsed.data;
    // Throwaway inboxes can never become client accounts.
    if (isDisposableEmail(body.email)) return json({ success: false, error: "Use a permanent email address for the client account." }, 422);
    const website = normalizeClientWebsite(body.website_url);
    if (!website) return json({ success: false, error: "Add a valid public HTTP(S) website without credentials." }, 400);
    const seed = provisionSeed(body, website);
    const { data: claim, error: claimError } = await db.rpc("claim_client_provision", { _agent_key_id: agent.id, _key: body.idempotency_key, _hash: await digest(JSON.stringify(seed)), _lease: lease });
    if (claimError || !claim) {
      console.error("Provision reservation failed", { code: claimError?.code, message: claimError?.message });
      throw new Error("Could not reserve the workspace request.");
    }
    if (claim.state === "conflict") return json({ success: false, error: "This idempotency key was already used with different client details." }, 409);
    if (claim.state === "processing") return json({ success: false, status: "processing", retry_after_seconds: 2 }, 202);
    if (claim.state === "ready") return readResult(claim.order_id, claim.customer_id, null, true);
    requestId = claim.request_id;
    // Never mint a sign-in link for an account this credential did not create.
    const { data: existingIdentity, error: identityError } = await db.rpc("provision_account_identity", { _email: body.email });
    if (identityError) throw new Error("Could not check the client account.");
    let customerId = claim.customer_id || existingIdentity || null;
    let inviteToken: string | null = null;
    if (!customerId) {
      // Auth's unique email constraint resolves concurrent requests for the same email.
      const { data: created, error: createError } = await db.auth.admin.createUser({ email: body.email, email_confirm: false });
      if (createError || !created?.user) {
        const { data: racedIdentity, error: lookupError } = await db.rpc("provision_account_identity", { _email: body.email });
        if (lookupError || !racedIdentity) throw new Error("Could not create the client account.");
        customerId = racedIdentity;
      } else {
        customerId = created.user.id;
        const { error: createdError } = await db.from("client_provision_requests").update({ customer_id: customerId, created_auth_user: true }).eq("id", requestId).eq("lease_id", lease);
        if (createdError) throw new Error("Could not save client identity.");
        const { data: link, error: linkError } = await db.auth.admin.generateLink({ type: "magiclink", email: body.email });
        if (linkError || link?.user?.id !== customerId || !link.properties?.hashed_token) throw new Error("Could not prepare the client invitation.");
        inviteToken = link.properties.hashed_token;
      }
    }
    // Account creation is owned by Auth; all application records commit in one transaction.
    const { error: progressError } = await db.from("client_provision_requests").update({ customer_id: customerId }).eq("id", requestId).eq("lease_id", lease);
    if (progressError) throw new Error("Could not save client identity.");
    const { data: result, error: finishError } = await db.rpc("complete_client_provision", { _request_id: requestId, _lease: lease, _customer_id: customerId, _payload: seed });
    if (finishError || !result?.order_id) {
      console.error("Provision initialization failed", { code: finishError?.code, message: finishError?.message });
      throw new Error("Could not initialize the workspace. Retry with the same idempotency key.");
    }
    return readResult(result.order_id, customerId, inviteToken ? secureInviteUrl(inviteToken, result.order_id) : null, false);
  } catch (error) {
    console.error("Client provisioning failed", { request_id: requestId, message: error instanceof Error ? error.message : "Unknown error" });
    if (requestId) await db.from("client_provision_requests").update({ status: "failed", lease_until: null }).eq("id", requestId).eq("lease_id", lease).neq("status", "ready");
    return json({ success: false, error: error instanceof Error ? error.message : "Client provisioning failed. Retry with the same idempotency key." }, 500);
  }
});
