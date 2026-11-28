// External admin API (v1): one hashed full-access key, audit log, idempotency and a per-key rate limit.
import { createHash, randomBytes } from "node:crypto";

const db = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const H = { "cache-control": "no-store", "access-control-allow-origin": "*" };

export const CORS = { ...H, "access-control-allow-headers": "authorization, content-type, idempotency-key", "access-control-allow-methods": "GET, POST, PATCH, DELETE, OPTIONS" };
export const ok = (data: unknown, status = 200) => Response.json({ ok: true, data }, { status, headers: H });
export const fail = (status: number, code: string, message: string) => Response.json({ ok: false, error: { code, message } }, { status, headers: H });

export async function generateKey(userId: string) {
  const key = "uwk_" + randomBytes(24).toString("base64url");
  const s = await db();
  await s.from("admin_api_keys").update({ revoked_at: new Date().toISOString() }).is("revoked_at", null);
  const { error } = await s.from("admin_api_keys").insert({ key_hash: sha(key), hint: "uwk_••••" + key.slice(-4), created_by: userId });
  if (error) throw error;
  return key;
}
export async function revokeKeys() {
  await (await db()).from("admin_api_keys").update({ revoked_at: new Date().toISOString() }).is("revoked_at", null);
}
export async function currentKey() {
  const { data } = await (await db()).from("admin_api_keys").select("hint, created_at, last_used_at").is("revoked_at", null).maybeSingle();
  return data;
}

const hits = new Map<string, number[]>();
export type Caller = { keyId: string };

/** Validates the bearer key; returns the caller or a ready error response. */
export async function authorize(request: Request): Promise<Caller | Response> {
  const m = /^Bearer\s+(uwk_[A-Za-z0-9_-]{20,64})$/.exec(request.headers.get("authorization") || "");
  if (!m) return fail(401, "unauthorized", "Send header Authorization: Bearer <UseWok API key>.");
  const s = await db();
  const { data } = await s.from("admin_api_keys").select("id").eq("key_hash", sha(m[1]!)).is("revoked_at", null).maybeSingle();
  if (!data) return fail(401, "invalid_key", "API key is invalid or revoked. Ask the admin for the current key.");
  const now = Date.now();
  const list = (hits.get(data.id) || []).filter((t) => now - t < 60_000);
  if (list.length >= 120) return fail(429, "rate_limited", "Max 120 requests per minute. Wait and retry.");
  list.push(now); hits.set(data.id, list);
  void s.from("admin_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return { keyId: data.id };
}

export async function audit(c: Caller, request: Request, status: number, target?: string) {
  await (await db()).from("admin_api_audit").insert({ key_id: c.keyId, method: request.method, path: new URL(request.url).pathname, status, target: target ?? null });
}

/** Replays the stored response when the same Idempotency-Key is sent again (24 h); rejects reuse with another body. */
export async function idempotent(request: Request, body: string, run: () => Promise<Response>): Promise<Response> {
  const k = request.headers.get("idempotency-key");
  if (!k) return run();
  if (k.length > 200) return fail(400, "invalid_idempotency_key", "Idempotency-Key must be at most 200 characters.");
  const s = await db();
  const key = sha(new URL(request.url).pathname + "|" + k);
  const hash = sha(request.method + body);
  const { data } = await s.from("admin_api_idempotency").select("request_hash, status, response, created_at").eq("idem_key", key).maybeSingle();
  if (data && Date.now() - Date.parse(data.created_at) < 86_400_000) {
    if (data.request_hash !== hash) return fail(409, "idempotency_conflict", "This Idempotency-Key was already used with a different body.");
    return Response.json(data.response, { status: data.status, headers: { ...H, "idempotent-replay": "true" } });
  }
  const res = await run();
  if (res.status < 500) await s.from("admin_api_idempotency").upsert({ idem_key: key, request_hash: hash, status: res.status, response: await res.clone().json(), created_at: new Date().toISOString() });
  return res;
}

export async function findArticle(ref: string) {
  const s = await db();
  const col = /^[0-9a-f-]{36}$/i.test(ref) ? "id" : "slug";
  const { data } = await s.from("editorial_articles").select("*").eq(col, ref).limit(1).maybeSingle();
  return data;
}
export const publicUrl = (request: Request, slug: string) => new URL("/blog/" + slug, request.url).origin.replace(/^http:/, "https:") + "/blog/" + slug;

/** Compact article view for agents: adds the public URL and whether it is visible now. */
export async function view(request: Request, a: Record<string, unknown>) {
  const { isLive } = await import("@/lib/editorial.server");
  return { ...a, url: publicUrl(request, String(a["slug"])), live: isLive(a as never) };
}
export async function readJson(request: Request): Promise<{ text: string; json: Record<string, unknown> | null }> {
  const text = await request.text();
  if (text.length > 700_000) return { text, json: null };
  try { const j = JSON.parse(text || "{}"); return { text, json: j && typeof j === "object" && !Array.isArray(j) ? j : null }; } catch { return { text, json: null }; }
}
