// Runs an agent on the exact connection and model chosen in the administration. A profile without a connection keeps
// using the app's built-in provider. A failing connection fails plainly: another model is never used in its place.
import { api as cheaperApi, checkModel, illustrate, infer, listModels } from "@/lib/cheaper.server";
import { imageSlot } from "@/lib/operation-slots";
import { safeUrl } from "@/lib/integrations-verify.server";
import { PROVIDER } from "@/lib/ai-providers";
import { openKey } from "@/lib/ai-keys.server";

const REASON = { 400: "The request was refused. Check the model.", 401: "Invalid API key.", 402: "The account has no credit left.", 403: "This key has no access to the model.", 404: "Model or address not found.", 429: "Rate limit or budget reached." };

async function call(conn, path, body) {
  const key = await openKey(conn.secret), p = PROVIDER[conn.provider];
  if (conn.provider === "cheaper") return cheaperApi(path, body, key);
  const base = conn.provider === "custom" ? safeUrl(conn.base_url).href.replace(/\/$/, "") : p.base;
  const headers = { authorization: `Bearer ${key}`, "content-type": "application/json" };
  if (conn.provider === "anthropic") Object.assign(headers, { "x-api-key": key, "anthropic-version": "2023-06-01" });
  const r = await fetch(`${base}/${path}`, { method: body ? "POST" : "GET", headers, body: body && JSON.stringify(body), redirect: "manual", signal: AbortSignal.timeout(body ? 150000 : 15000) });
  const data = await r.json().catch(() => null);
  if (!r.ok || !data || data.error) {
    const said = String((Array.isArray(data) ? data[0] : data)?.error?.message || "").replaceAll(key, "[key]").replace(/\b[\w-]*\*{3,}[\w-]*/g, "[key]").slice(0, 180);
    throw new Error(`${conn.label} (${r.status}): ${[REASON[r.status], said].filter(Boolean).join(" ") || "Request failed."}`);
  }
  return data;
}

/** Models a key can use; also the proof that the key works. */
export async function connectionModels(conn) {
  const { data } = await call(conn, conn.provider === "anthropic" ? "models?limit=200" : "models");
  return (data || []).map((m) => String(m.id || "").replace(/^models\//, "")).filter((id) => id && !/embed|whisper|tts|moderation|transcri|rerank/i.test(id)).sort().slice(0, 900);
}

async function connectionOf(E, profile) {
  if (!profile.connection_id) return null;
  const [conn] = await E.AiConnection.filter({ id: profile.connection_id }, "-created_date", 1);
  if (!conn) throw new Error("The API connection of this agent was removed. Choose another one.");
  if (!conn.enabled) throw new Error(`${conn.label} is paused.`);
  return conn;
}

/** The connection exists and offers the chosen model. */
export async function checkFor(E, profile) {
  const conn = await connectionOf(E, profile);
  if (!conn) return checkModel(profile, await listModels());
  if (!(conn.models || []).includes(profile.model)) throw new Error(`${conn.label} does not offer ${profile.model}.`);
  return { id: profile.model };
}

export async function inferFor(E, profile, system, prompt, maxTokens = 12288) {
  if (!profile.enabled) throw new Error(`${profile.slot} is paused.`);
  const conn = await connectionOf(E, profile);
  if (!conn) return infer(profile, system, prompt, await listModels(), maxTokens);
  const limit = Math.min(maxTokens, 8000);
  const out = await call(conn, "chat/completions", {
    model: profile.model, stream: false,
    ...(conn.provider === "openai" ? { max_completion_tokens: maxTokens } : { max_tokens: limit }),
    ...(profile.effort && profile.effort !== "default" ? { reasoning_effort: profile.effort } : {}),
    messages: [...(system ? [{ role: "system", content: system }] : []), { role: "user", content: prompt }],
  });
  const c = out.choices?.[0], text = c?.message?.content;
  if (c?.finish_reason === "length" || typeof text !== "string" || !text.trim()) throw new Error("The model returned an incomplete answer.");
  return { text: text.trim(), reported: out.model || "" };
}

export async function illustrateFor(E, profile, prompt) {
  if (!imageSlot(profile.slot)) throw new Error("Not an image event.");
  const conn = await connectionOf(E, profile);
  if (!conn) return illustrate(profile, prompt);
  const out = await call(conn, "images/generations", { model: profile.model, prompt, n: 1 });
  const image = out.data?.[0];
  if (image?.url) return { src: safeUrl(image.url).href, reported: out.model || "" };
  const b = image?.b64_json, mime = b?.startsWith("iVBOR") ? "png" : b?.startsWith("/9j/") ? "jpeg" : b?.startsWith("UklGR") ? "webp" : "";
  if (!mime || b.length > 12000000) throw new Error("No supported image returned.");
  return { src: `data:image/${mime};base64,${b}`, reported: out.model || "" };
}

/** The Bright Data key saved in the administration, or null to keep the app's own. */
export async function searchKey(E) {
  const [conn] = await E.AiConnection.filter({ provider: "brightdata", enabled: true }, "-updated_date", 1);
  return conn ? openKey(conn.secret) : null;
}