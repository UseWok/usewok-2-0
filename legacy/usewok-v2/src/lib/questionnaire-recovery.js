import { seedPublication } from './onboarding-publication.js';
const ANSWERS_KEY = "usewok.onboarding.answers";
const inflight = new Map();

export function questionnairePayload(userId, raw) {
  if (!userId) return null;
  let answers;
  try { answers = typeof raw === "string" ? JSON.parse(raw) : raw; } catch { return null; }
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return null;
  answers = seedPublication(answers);
  const website = typeof answers.url === "string" ? answers.url.trim() : "";
  let host;
  try { const url = new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`); if (!["http:", "https:"].includes(url.protocol)) return null; host = url.hostname; } catch { return null; }
  if (!host.includes(".") || /\s/.test(website)) return null;
  return {
    user_id: userId, answers, brand_url: website,
    brand_name: typeof answers.brandName === "string" ? answers.brandName.trim() || host.replace(/^www\./, "") : host.replace(/^www\./, ""),
    objective: answers.priority || answers.goal || answers.objective || null,
    channels: Array.isArray(answers.channels) ? answers.channels.map(String) : [],
    audience: answers.audience || null, target_market: answers.market || answers.targetMarket || null,
    current_step: 3, phase: "results",
  };
}

/** Bind pre-signup answers to the verified account once, without replacing an existing company. */
export async function recoverQuestionnaire(client, userId, storage) {
  let raw;
  try { raw = storage.getItem(ANSWERS_KEY); } catch { return false; }
  const payload = questionnairePayload(userId, raw);
  if (!payload) return false;
  if (inflight.has(userId)) return inflight.get(userId);
  const run = (async () => {
    const { data: existing, error: readError } = await client.from("onboarding_sessions").select("brand_url,brand_name,answers").eq("user_id", userId).maybeSingle();
    if (readError) throw readError;
    if (existing?.brand_url || existing?.answers?.url) return false;
    const write = existing
      ? client.from("onboarding_sessions").update({ ...payload, answers: { ...payload.answers, ...(existing.answers || {}), url: payload.answers.url, brandName: existing.brand_name || payload.brand_name }, brand_name: existing.brand_name || payload.brand_name }).eq("user_id", userId).is("brand_url", null)
      : client.from("onboarding_sessions").upsert(payload, { onConflict: "user_id", ignoreDuplicates: true });
    const { error } = await write;
    if (error) throw error;
    if (typeof window !== "undefined") window.dispatchEvent(new Event("usewok:onboarding-updated"));
    return true;
  })().finally(() => inflight.delete(userId));
  inflight.set(userId, run);
  return run;
}