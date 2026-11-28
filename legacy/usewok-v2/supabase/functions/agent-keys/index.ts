import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.23.8";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { AGENT_SCOPES, BLOG_SCOPES, ADMIN_SCOPES } from "../_shared/agent-access.js";

const headers = {
  ...corsHeaders,
  "Content-Type": "application/json",
  "Cache-Control": "no-store",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("create"), name: z.string().trim().min(1).max(80), scopes: z.array(z.string().refine((s) => [...AGENT_SCOPES,...ADMIN_SCOPES].includes(s))).min(1).max(ADMIN_SCOPES.length).optional(), workspace_ids: z.array(z.string().uuid()).max(100).optional(), all_paid_workspaces: z.boolean().optional() }),
  z.object({ action: z.literal("revoke"), id: z.string().uuid() }),
]);

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256(value: string) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return json({ message: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) return json({ message: "Agent access management is unavailable." }, 500);

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ message: "Sign in to continue." }, 401);
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data: account, error: authError } = await db.auth.getUser(token);
  if (authError || !account.user) return json({ message: "Your session expired." }, 401);
  const { data: allowed, error: roleError } = await db.rpc("has_role", { _user_id: account.user.id, _role: "admin" });
  if (roleError || !allowed) return json({ message: "Administrator access required." }, 403);

  let body: z.infer<typeof Body>;
  try {
    const parsed = Body.safeParse(await request.json());
    if (!parsed.success) return json({ message: "Invalid request." }, 400);
    body = parsed.data;
  } catch {
    return json({ message: "Invalid request." }, 400);
  }

  const columns = "id,name,key_prefix,scopes,workspace_ids,created_at,last_used_at,expires_at,revoked_at";
  if (body.action === "list") {
    const { data, error } = await db.from("agent_api_keys").select(columns).order("created_at", { ascending: false });
    return error ? json({ message: "Agent keys could not be loaded." }, 500) : json({ keys: data ?? [] });
  }

  if (body.action === "revoke") {
    const revokedAt = new Date().toISOString();
    const { data, error } = await db.from("agent_api_keys").update({ revoked_at: revokedAt }).eq("id", body.id).is("revoked_at", null).select(columns).maybeSingle();
    if (error) return json({ message: "The agent key could not be revoked." }, 500);
    if (!data) return json({ message: "This key is already revoked or does not exist." }, 404);
    await db.from("audit_logs").insert({ actor_id: account.user.id, actor_type: "user", action: "agent.key.revoke", entity_type: "agent_api_key", entity_id: data.id, after_data: { name: data.name, revoked_at: revokedAt } });
    return json({ key: data });
  }

  const secret = `uwk_${hex(crypto.getRandomValues(new Uint8Array(32)))}`;
  const keyHash = await sha256(secret);
  const keyPrefix = secret.slice(0, 20);
  const scopes = body.scopes || BLOG_SCOPES;
  const adminAccess = scopes.some((s) => ADMIN_SCOPES.includes(s));
  if (adminAccess && scopes.some((s) => !ADMIN_SCOPES.includes(s))) return json({ message: "Keep administrative credentials separate from blog and client credentials." }, 400);
  const workspaceAccess = !adminAccess && scopes.some((s) => !s.startsWith("blog:"));
  const allPaid = workspaceAccess && body.all_paid_workspaces === true && !scopes.includes("clients:write");
  const workspaceIds = workspaceAccess ? (allPaid ? null : body.workspace_ids || []) : null;
  if (workspaceAccess && scopes.some((s) => s.startsWith("blog:"))) return json({ message: "Keep blog credentials separate from client workspace credentials." }, 400);
  if (workspaceIds?.length) {
    const uniqueIds = [...new Set(workspaceIds)];
    const { data: orders, error: orderError } = await db.from("orders").select("id").in("id", uniqueIds).eq("status", "paid").is("archived_at", null);
    if (orderError || orders?.length !== uniqueIds.length) return json({ message: "Choose active paid workspaces only." }, 400);
  }
  const { data, error } = await db.from("agent_api_keys").insert({ name: body.name, key_prefix: keyPrefix, key_hash: keyHash, scopes, workspace_ids: workspaceIds, created_by: account.user.id }).select(columns).single();
  if (error) return json({ message: "The agent key could not be created." }, 500);
  await db.from("audit_logs").insert({ actor_id: account.user.id, actor_type: "user", action: "agent.key.create", entity_type: "agent_api_key", entity_id: data.id, after_data: { name: data.name, key_prefix: data.key_prefix, scopes: data.scopes, workspace_ids: workspaceIds } });
  return json({ key: data, secret }, 201);
});