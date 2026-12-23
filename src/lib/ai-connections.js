import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { PROVIDER, PROVIDER_IDS } from "@/lib/ai-providers";
import { agents, initialProfile } from "@/lib/operation-slots";

const Id = z.object({ id: z.string().min(1).max(80) });
function admin(context) {
  if (context.user.role !== "admin") throw new Error("Administrator access required.");
  return context.getBase44().entities;
}
// the key itself never leaves the server
const shape = ({ id, provider, label, base_url, hint, enabled, status, message, checked_at, models }) =>
  ({ id, provider, label, base_url: base_url || "", hint, enabled: enabled !== false, status, message, checked_at, models: models || [] });

async function verify(conn) {
  const checked_at = new Date().toISOString();
  try {
    if (conn.provider === "brightdata") {
      const { openKey } = await import("@/lib/ai-keys.server");
      const r = await fetch("https://api.brightdata.com/status", { headers: { authorization: `Bearer ${await openKey(conn.secret)}` }, signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error(`Bright Data (${r.status}): this key was refused.`);
      return { status: "ok", message: "Key accepted.", checked_at, models: [] };
    }
    const { connectionModels } = await import("@/lib/ai-connect.server");
    const models = await connectionModels(conn);
    if (!models.length) throw new Error("This key gives access to no model.");
    return { status: "ok", message: `${models.length} models available.`, checked_at, models };
  } catch (e) {
    return { status: "failed", message: e.name === "TimeoutError" ? "The provider did not answer in time." : String(e.message).slice(0, 280), checked_at };
  }
}

export const listConnections = createServerFn({ method: "GET" }).middleware([requireUser]).handler(async ({ context }) => {
  const db = admin(context);
  const [rows, profiles] = await Promise.all([db.AiConnection.list("-created_date", 100), db.OperationProfile.list("-updated_date", 200)]);
  const used = (id) => profiles.filter((p) => p.connection_id === id).map((p) => p.slot);
  return rows.map((r) => ({ ...shape(r), used: used(r.id) }));
});

/** Adds a key, or replaces the key of an existing connection. It is checked with the provider before it is saved. */
export const saveConnection = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ id: z.string().max(80).optional(), provider: z.enum(PROVIDER_IDS), label: z.string().trim().max(60), base_url: z.string().trim().max(300), key: z.string().trim().min(8).max(600) }))
  .handler(async ({ context, data }) => {
    const db = admin(context);
    const [{ sealKey }, { safeUrl }] = await Promise.all([import("@/lib/ai-keys.server"), import("@/lib/integrations-verify.server")]);
    const conn = { provider: data.provider, label: data.label || PROVIDER[data.provider].name, base_url: "", secret: await sealKey(data.key), hint: data.key.slice(-4), enabled: true };
    try { if (data.provider === "custom") conn.base_url = safeUrl(data.base_url, "API address").href.replace(/\/$/, ""); } catch (e) { return { error: e.message }; }
    const check = await verify(conn);
    if (check.status !== "ok") return { error: check.message };
    const row = { ...conn, ...check };
    return { saved: shape(data.id ? await db.AiConnection.update(data.id, row) : await db.AiConnection.create(row)) };
  });

export const testConnection = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Id).handler(async ({ context, data }) => {
  const db = admin(context), conn = await db.AiConnection.get(data.id), check = await verify(conn);
  await db.AiConnection.update(conn.id, check);
  return { status: check.status, message: check.message };
});

export const toggleConnection = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Id.extend({ enabled: z.boolean() })).handler(async ({ context, data }) => {
  await admin(context).AiConnection.update(data.id, { enabled: data.enabled });
  return { ok: true };
});

/** Removes a key; the agents that used it stop with a clear message until another one is chosen. */
export const removeConnection = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Id).handler(async ({ context, data }) => {
  await admin(context).AiConnection.delete(data.id);
  return { ok: true };
});

/** Runs every agent, and the assistant, on this connection with the chosen model. */
export const assignConnection = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Id.extend({ model: z.string().min(1).max(180) })).handler(async ({ context, data }) => {
  const db = admin(context), conn = await db.AiConnection.get(data.id);
  if (!conn.models?.includes(data.model)) throw new Error("This key does not offer that model.");
  const slots = [...Object.keys(agents), "chat", "article", "post", "directory"];
  const rows = await db.OperationProfile.filter({ slot: { $in: slots } }, "-updated_date", 150);
  const fields = { connection_id: conn.id, model: data.model, effort: "default" };
  await Promise.all(slots.map((slot) => {
    const row = rows.find((r) => r.slot === slot);
    return row ? db.OperationProfile.update(row.id, fields) : db.OperationProfile.create({ ...initialProfile(slot), ...fields });
  }));
  return { ok: true, count: slots.length };
});