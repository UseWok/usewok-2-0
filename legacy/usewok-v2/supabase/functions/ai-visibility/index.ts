// AI visibility: asks ChatGPT, Gemini and Claude 5 real buyer prompts (15 answers), stores every
// answer, and scores how often the brand is named. Owner-only, at most one run per 7 days.
import { firstMention, brandTermsFor } from "../_shared/brand-match.js";
import { createClient } from "npm:@supabase/supabase-js@2";
import { refreshOpportunities } from "../_shared/opportunity-store.ts";
import { completeInference } from "../_shared/cheaper-inference.ts";
import { generateResponse } from "npm:@lovable.dev/ai-gateway";
import { buildScanIndex, WEB_ENGINES } from "../_shared/visibility-index.js";
import { SCAN_ENGINES } from "../_shared/title-scan.ts";
import { CANDIDATE_ASK, PROMPT_POLICY_V1, PROVIDER_RULE, classifyMessages, junkFact, parseBusinessModel, candidateMessages, forbiddenTerms, judgeMessages, CANARIES, JUDGE_POLICY, canaryVerdict, parseCandidates, parseJudgement, selectPromptSet, scanPrompts, TARGET } from "../_shared/visibility-prompts.js";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
// Owner rule (Nov 13): only ChatGPT, Claude and Gemini, plain answers (Perplexity and the web-search variants removed;
// askChatgptWeb / askGeminiWeb stay below for the later "connected to the internet" step).
const ENGINES = SCAN_ENGINES;
const PERIOD = 7 * 24 * 3600e3;

const clean = (s: unknown) => String(s ?? "").trim();
const host = (u: string) => clean(u).toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];
// Whole-word mentions only (shared rule in _shared/brand-match.js).
const firstAt = (text: string, terms: string[]) => firstMention(text, terms);

// V7.3: fill missing brand_visibility_index_v1 snapshots oldest first from stored answers only
// (zero model calls). Historical competitor identities come from each scan's own record.
async function ensureIndex(admin: any, order_id: string, name: string, domain: string) {
  const { data: todo } = await admin.from("ai_visibility_scans").select("id,measured_at,competitors,method").eq("order_id", order_id).is("visibility_index", null).order("measured_at").limit(12);
  let n = 0;
  for (const s of todo || []) {
    const [{ data: prev }, { data: rows }] = await Promise.all([
      admin.from("ai_visibility_scans").select("visibility_index").eq("order_id", order_id).lt("measured_at", s.measured_at).not("visibility_index", "is", null).order("measured_at", { ascending: false }).limit(1).maybeSingle(),
      admin.from("ai_visibility_responses").select("id,prompt,engine,answer").eq("order_id", order_id).eq("measured_at", s.measured_at).limit(400),
    ]);
    const brands = [{ key: "you", name: name || domain, terms: [name, domain, domain.split(".")[0]], you: true },
      ...((s.competitors || []) as any[]).map((c: any) => clean(c?.name)).filter(Boolean).map((c: string) => ({ key: `c:${c.toLowerCase()}`, name: c, terms: [c, host(c), host(c).split(".")[0]] }))];
    const index = buildScanIndex(rows || [], brands, prev?.visibility_index || null, s.method || "api_no_web_v1");
    const { error } = await admin.from("ai_visibility_scans").update({ visibility_index: index }).eq("id", s.id).is("visibility_index", null);
    if (error) throw error;
    console.log("visibility-index", JSON.stringify({ scan: s.id, policy: index.policy, classifier: index.classifier, you: index.brands[0]?.value, status: index.brands[0]?.status }));
    n++;
  }
  return n;
}

// ChatGPT with live web search through Lovable AI (owner choice). Separate web evidence, never in the /100.
const WEB_MODEL = "openai/gpt-5.4-mini";
async function askChatgptWeb(prompt: string): Promise<string> {
  const r: any = await generateResponse({ model: WEB_MODEL, input: prompt, tools: [{ type: "web_search" }] } as any);
  const parts = (r?.output || []).filter((o: any) => o?.type === "message").flatMap((o: any) => o.content || []);
  const text = String(r?.output_text || parts.map((c: any) => c?.text || "").join("")).trim();
  const urls = [...new Set(parts.flatMap((c: any) => (c?.annotations || []).map((a: any) => a?.url).filter(Boolean)))].slice(0, 12);
  return text + (urls.length && !urls.every((u: any) => text.includes(u)) ? `\n\nSources: ${urls.join(" ")}` : "");
}

const GEMINI_WEB_MODEL = "gemini-3.1-flash-lite";
async function askGeminiWeb(prompt: string): Promise<string> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 60000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_WEB_MODEL}:generateContent`, {
      method: "POST", signal: ctl.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY") || "" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }] }),
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`gemini_web ${r.status}: ${String(j?.error?.message || "").slice(0, 160)}`);
    const c = j?.candidates?.[0];
    const text = (c?.content?.parts || []).map((p: any) => p?.text || "").join("").trim();
    const urls = [...new Set((c?.groundingMetadata?.groundingChunks || []).map((g: any) => g?.web?.title || g?.web?.uri).filter(Boolean))].slice(0, 12);
    return text + (urls.length ? `\n\nSources: ${urls.join(" ")}` : "");
  } finally { clearTimeout(t); }
}

let geminiNative = !!Deno.env.get("GEMINI_API_KEY");

async function ask(engine: string, model: string, prompt: string): Promise<string> {
  // api_no_web_v2: the exact buyer question, no hidden directive (V7.3 §4.1).
  if (engine === "chatgpt_web") return await askChatgptWeb(prompt);
  if (engine === "gemini_web") {
    // No quota: one failed call, then the rest of the run skips Gemini web instead of repeating the error.
    if (!geminiNative) throw new Error("gemini_web: Google quota unavailable");
    try { return await askGeminiWeb(prompt); }
    catch (e) { if (/ 4(29|03):/.test(String((e as any)?.message))) geminiNative = false; throw e; }
  }
  return await completeInference({ model, messages: [{ role: "user", content: prompt }], ...(engine === "claude" ? { max_tokens: 1200 } : {}) });
}

const PROMPT_MODEL = "google/gemini-3.1-flash-lite";
const JUDGE_MODEL = "openai/gpt-5.4-mini";
const SCAN_METHOD = "api_no_web_v2";
const fnv = (t: string) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
const list = (v: unknown) => (Array.isArray(v) ? v : []).map((x: any) => clean(typeof x === "string" ? x : x?.name || x?.label || x?.value)).filter(Boolean);

// V7.3 §4: one locked neutral set per order (fixed cohort). Created once with ≤2 cheap text
// calls (candidates + one bounded regeneration); never regenerated on later scans.
async function ensurePromptSet(admin: any, order_id: string, org: any, b: Record<string, unknown>, baseForbidden: string[]) {
  const { data: have } = await admin.from("ai_visibility_prompt_sets").select("*").eq("order_id", order_id).order("version", { ascending: false }).limit(1).maybeSingle();
  // A set built under an older policy is replaced by a new version (old answers keep their own set).
  // Plans ask 20 questions: a smaller set is rebuilt once at that size (audit.size stops repeated rebuilds).
  const size = Math.max(TARGET, Number(b.size) || TARGET);
  const grow = !!(have && (have.prompts || []).length && size > TARGET && have.prompts.length < size && Number(have.audit?.size || TARGET) < size);
  const upgrade = !!(have && (have.prompts || []).length && (have.policy !== PROMPT_POLICY_V1 || grow) && b.upgrade === true);
  if (have && (have.prompts || []).length && !upgrade) return have;
  const ver = upgrade ? Number(have.version) + 1 : Number(have?.version || 1);
  // Single builder per order: a placeholder row is the lock (stale after 5 min); a failure waits 24 h before retrying.
  const now = Date.now();
  if (have?.audit?.building && now - new Date(have.audit.started_at).getTime() < 5 * 60e3) return { ...have, reason: "building" };
  if (have?.audit?.failed_at && now - new Date(have.audit.failed_at).getTime() < 24 * 3600e3) return { ...have, reason: have.audit.reason || "needs_context_review" };
  const lock = { building: true, started_at: new Date(now).toISOString() };
  if (have && !upgrade) {
    const { data: took } = await admin.from("ai_visibility_prompt_sets").update({ audit: lock }).eq("id", have.id).select("id").maybeSingle();
    if (!took) return { ...have, reason: "building" };
  } else {
    const { error: claimErr } = await admin.from("ai_visibility_prompt_sets").insert({ order_id, version: ver, status: "needs_context_review", prompts: [], audit: lock });
    if (claimErr) return { status: "needs_context_review", prompts: [], reason: "building" };
  }
  const fail = async (reason: string) => { await admin.from("ai_visibility_prompt_sets").update({ audit: { failed_at: new Date().toISOString(), reason, size } }).eq("order_id", order_id).eq("version", ver); return { status: "needs_context_review", prompts: [], reason }; };
  try {
  const { data: camp } = await admin.from("writing_campaigns").select("description,keywords,competitors,audience,audience_segments,positioning,seo_description,tagline,countries,goals,other_info").eq("order_id", order_id).order("created_at", { ascending: true }).limit(1).maybeSingle();
  const forbidden = [...new Set([...baseForbidden, ...forbiddenTerms({}, Array.isArray(camp?.competitors) ? camp.competitors : [])])];
  const qa = (org?.questionnaire_answers || {}) as Record<string, unknown>;
  const facts: [string, unknown][] = [
    ["What it offers", camp?.description || b.description || b.offer],
    ["Positioning", camp?.positioning || b.positioning],
    ["Tagline", camp?.tagline],
    ["Search description", camp?.seo_description],
    ["Category", b.category || b.product_category || qa.category],
    ["Topics / keywords", list(camp?.keywords).join(", ")],
    ["Audience", [camp?.audience, list(camp?.audience_segments).join(", "), qa.audience, b.audience].map(clean).filter(Boolean).join("; ")],
    ["Countries", list(camp?.countries).join(", ")],
    ["Goals", list(camp?.goals).join(", ") || qa.priority],
    ["Channels", list(qa.channels).join(", ")],
    ["Other", camp?.other_info],
  ];
  // The model never sees the brand: names/domains become "the company" before the call.
  const scrub = (t: string) => [...forbidden].sort((x, y) => y.length - x.length).reduce((acc, f) => acc.replace(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "the company"), t);
  // Test or keyboard-mash values (e.g. a placeholder tagline) never reach the generator.
  const base = scrub(facts.map(([k, v]) => [k, clean(v).slice(0, 600)]).filter(([, v]) => v && !junkFact(v)).map(([k, v]) => `${k}: ${v}`).join("\n"));
  if (base.length < 30) return await fail("not_enough_business_facts");
  // What the company IS (software / service / hybrid / marketplace), kept only with quotes found in the facts.
  const model = parseBusinessModel(await completeInference({ model: JUDGE_MODEL, messages: classifyMessages(base), max_tokens: 600 }, 45000).catch(() => ""), base);
  const context = `${base}\nBusiness model: ${model.model}${model.buyer ? ` (buyer: ${model.buyer})` : ""} — ${PROVIDER_RULE[model.model]}`;
  // ≤2 generation + ≤2 judge calls, once per order. Ids are assigned by the app, never trusted from the model.
  const all: any[] = [];
  const judged = new Map<string, any>();
  let pick: any = null;
  let judgeOk = true;
  const audit: Record<string, unknown> = { attempts: 0, business_model: model, size };
  for (let attempt = 0; attempt < 2; attempt++) {
    const ask = attempt === 0 ? Object.fromEntries(Object.entries(CANDIDATE_ASK).map(([k, n]) => [k, size > TARGET ? n * 3 : n])) : Object.fromEntries(Object.entries(pick.shortfall).map(([k, n]) => [k, (n as number) * 4]));
    if (attempt > 0 && !Object.keys(ask).length) {
      // Shortfall only in clusters/size: ask a smaller balanced batch.
      Object.assign(ask, Object.fromEntries(Object.keys(CANDIDATE_ASK).map((k) => [k, 4])));
    }
    const text = await completeInference({ model: PROMPT_MODEL, messages: candidateMessages(context, forbidden, { ask, avoid: pick?.prompts?.map((p: any) => p.prompt) || [], feedback: pick?.rejected || [], model }), max_tokens: size > TARGET ? 16000 : 9000 }, 120000);
    const fresh = parseCandidates(text).map((c, i) => ({ ...c, id: `c${attempt}${String(i + 1).padStart(3, "0")}` }));
    all.push(...fresh);
    audit.attempts = attempt + 1;
    try {
      // Batched (20 + all canaries per call): one call for 80+ items overflowed the output limit and returned unparsable JSON.
      const items = fresh.map((c) => ({ id: c.id, intent: c.intent, text: String(c.text ?? c.prompt ?? "") }));
      const chunks: any[][] = []; for (let i = 0; i < items.length; i += 20) chunks.push(items.slice(i, i + 20));
      const outs = await Promise.all(chunks.map(async (ch) => {
        // One retry when a batch comes back unparsable (observed: 1 of 4 batches empty).
        let v = new Map();
        for (let t = 0; t < 2 && v.size < ch.length / 2; t++) v = parseJudgement(await completeInference({ model: JUDGE_MODEL, messages: judgeMessages(context, [...ch, ...CANARIES].sort((x, y) => fnv(x.id + t).localeCompare(fnv(y.id + t)))), max_tokens: 12000 }, 90000).catch(() => ""));
        return { v, cal: canaryVerdict(v) };
      }));
      // Trusted only if ≥75% of batches were calibrated and no calibrated batch let >1 canary through; uncalibrated batches are discarded.
      const ok = outs.filter((o) => o.cal.trusted);
      const cal = { seen: 0, passed: 0, batches: outs.length, calibrated: ok.length, trusted: outs.length > 0 && ok.length >= Math.ceil(outs.length * 0.75) && !outs.some((o) => o.cal.seen >= 3 && o.cal.passed > 1) };
      for (const o of outs) { cal.seen += o.cal.seen; cal.passed += o.cal.passed; }
      audit.calibration = cal;
      if (!cal.trusted) { judgeOk = false; console.error("visibility-prompts judge failed calibration", JSON.stringify(cal)); }
      for (const o of ok) for (const [k, v] of o.v) if (!CANARIES.some((c) => c.id === k)) judged.set(k, v);
    } catch (e) { judgeOk = false; console.error("visibility-prompts judge", e); }
    pick = selectPromptSet(all, forbidden, judgeOk ? judged : null, 0.6, model, base, size);
    if (pick.status === "ready" && !Object.keys(pick.shortfall).length) break;
  }
  const reasons: Record<string, number> = {};
  for (const r of pick.rejected) reasons[r.reason] = (reasons[r.reason] || 0) + 1;
  Object.assign(audit, { candidates: all.length, judge: judgeOk ? { model: JUDGE_MODEL, policy: JUDGE_POLICY, scores: [...new Set([...judged.values()].map((j: any) => j.score))].sort().slice(0, 20), scored: judged.size, passed: [...judged.values()].filter((j) => j.pass).length, min_score: 75 } : { unavailable: true }, coverage: pick.coverage, shortfall: pick.shortfall, clusters: pick.clusters, reasons, rejected: pick.rejected.slice(0, 60) });
  // Without the judge the set is never "ready": deterministic rules alone cannot check fit.
  const status = judgeOk ? pick.status : "needs_context_review";
  const row = { order_id, version: ver, policy: PROMPT_POLICY_V1, status, prompts: pick.prompts, rejected_count: pick.rejected.length, adapted: pick.adapted, context_hash: fnv(context), model: `${PROMPT_MODEL}+${JUDGE_MODEL}`, audit };
  console.log("visibility-prompts", JSON.stringify({ order_id, status, n: pick.prompts.length, candidates: all.length, reasons, coverage: pick.coverage }));
  if (!pick.prompts.length) return await fail("no_valid_prompt");
  const { data, error } = await admin.from("ai_visibility_prompt_sets").update(row).eq("order_id", order_id).eq("version", ver).select("*").single();
  if (error) throw error;
  return data;
  } catch (e) {
    await fail(e instanceof Error ? e.message.slice(0, 200) : "generation_failed");
    throw e;
  }
}

// Monthly plans: N prompt sessions per 30 days (owner rule), each = the same 20 questions to ChatGPT, Claude and Gemini.
// One-time passes keep the same pace per 30 days for their whole window (90 days = 3× the sessions).
const PLAN_SESSIONS: Record<string, number> = { plan_starter: 10, plan_growth: 20, plan_scale: 50,
  pass_starter_30: 10, pass_growth_30: 20, pass_scale_30: 50, pass_starter_90: 10, pass_growth_90: 20, pass_scale_90: 50 };
const PLAN_QUESTIONS = 20;
const MONTH = 30 * 24 * 3600e3;
const jobToken = async (admin: any) => (await admin.from("internal_job_tokens").select("token").eq("name", "plan-sessions").maybeSingle()).data?.token as string | undefined;

// Owner rule (Nov 13): automatic sessions and one-time scans only for workspaces created from now on; existing clients unchanged.
const PLAN_CUTOFF = "2026-11-13T19:30:00Z";
/** Sessions per 30 days and the one-time activation scan: an admin custom pack (order rules) overrides the plan default. */
/** Marks a paid one-time scan done (or retryable) and emails its report once. */
async function finishScanPack(admin: any, packId: string, order: any, r: { b: unknown; s: number }) {
  const { data: scan } = await admin.from("ai_visibility_scans").select("id,score,prompts,mentions,visibility_index,measured_at").eq("order_id", order.id).order("measured_at", { ascending: false }).limit(1).maybeSingle();
  const fresh = scan && Date.now() - new Date(scan.measured_at).getTime() < 3 * 3600_000 && r.s < 300 && !(r.b as any)?.preparing;
  if (!fresh) { await admin.from("one_time_packs").update({ status: "scanning", error: `Scan not finished (${r.s})`, attempts: 1, updated_at: new Date().toISOString() }).eq("id", packId); return; }
  await admin.from("one_time_packs").update({ status: "done", error: null, updated_at: new Date().toISOString() }).eq("id", packId);
  const { sendOneTimePackEmail } = await import("../_shared/one-time-pack-email.ts");
  await sendOneTimePackEmail(admin, packId, { scan: { score: scan.visibility_index?.score ?? scan.score, prompts: scan.prompts, mentions: scan.mentions } }).catch((e: any) => console.error("scan email", e?.message));
}
async function planShape(admin: any, order: any) {
  const { data: rules } = await admin.from("order_custom_rules").select("feature_type,quantity").eq("order_id", order.id).in("feature_type", ["prompt_session", "one_time_scan"]);
  const rule = (k: string) => (rules || []).find((r: any) => r.feature_type === k);
  const sessions = rule("prompt_session") ? Number(rule("prompt_session").quantity) || 0 : PLAN_SESSIONS[order.products?.code] || 0;
  return { sessions, once: Number(rule("one_time_scan")?.quantity || 0) > 0 };
}
const entitled = (order: any) => order && order.status === "paid" && !order.archived_at && new Date(order.created_at) >= new Date(PLAN_CUTOFF) && (!order.ends_at || new Date(order.ends_at) > new Date());

/** Cron tick: starts every session that is due (first one right away, then evenly spaced) and each one-time scan once. */
async function planTick(admin: any, url: string) {
  const token = await jobToken(admin);
  if (!token) return { error: "plan-sessions token missing" };
  const cols = "id,status,archived_at,created_at,ends_at,products!inner(code)";
  const [plans, custom] = await Promise.all([
    admin.from("orders").select(cols).in("products.code", [...Object.keys(PLAN_SESSIONS), "plan_custom"]).eq("status", "paid").is("archived_at", null).gte("created_at", PLAN_CUTOFF).limit(500),
    admin.from("order_custom_rules").select("order_id").in("feature_type", ["prompt_session", "one_time_scan"]).gt("quantity", 0).limit(500),
  ]);
  if (plans.error) throw plans.error;
  const extra = [...new Set((custom.data || []).map((r: any) => r.order_id))].filter((id) => !(plans.data || []).some((o: any) => o.id === id));
  const more = extra.length ? (await admin.from("orders").select("id,status,archived_at,created_at,ends_at,products(code)").in("id", extra)).data || [] : [];
  const orders = [...(plans.data || []), ...more].filter(entitled);
  const due: string[] = [];
  for (const o of orders) {
    const { sessions, once } = await planShape(admin, o);
    const { data: last } = await admin.from("ai_visibility_scans").select("measured_at").eq("order_id", o.id).order("measured_at", { ascending: false }).limit(1).maybeSingle();
    if (sessions > 0 && (!last || Date.now() - new Date(last.measured_at).getTime() >= (MONTH / sessions) * 0.98)) due.push(o.id);
    else if (once && !last) due.push(o.id);
  }
  const started = due.slice(0, 20);
  (globalThis as any).EdgeRuntime?.waitUntil?.(Promise.allSettled(started.map((order_id) => fetch(`${url}/functions/v1/ai-visibility`, {
    method: "POST", headers: { "Content-Type": "application/json", apikey: Deno.env.get("SUPABASE_ANON_KEY") || "" },
    body: JSON.stringify({ action: "plan_session", order_id, job_token: token }),
  }))));
  return { plans: orders.length, due: due.length, started: started.length };
}

type ScanOpts = { action?: string; upgrade?: boolean; chain?: boolean; isAdmin?: boolean; authHeader?: string; plan?: boolean };

/** One scan for an order. Owner/staff calls keep the weekly limit and 5 questions; plan sessions ask 20. */
async function runScan(admin: any, url: string, order: any, o: ScanOpts): Promise<{ b: unknown; s: number }> {
  const out = (b: unknown, s = 200) => ({ b, s });
  const order_id = order.id;
  const { action, upgrade, chain, authHeader = "" } = o;
  const size = o.plan ? PLAN_QUESTIONS : TARGET;
  const [{ data: org }, { data: brief }, { data: tracked }] = await Promise.all([
    order.organization_id ? admin.from("organizations").select("name,domain,website_url,audience_type,target_market,questionnaire_answers").eq("id", order.organization_id).maybeSingle() : Promise.resolve({ data: null }),
    admin.from("brand_briefs").select("data").eq("order_id", order_id).maybeSingle(),
    admin.from("website_competitors").select("name,domain").eq("order_id", order_id).eq("user_id", order.customer_id).maybeSingle(),
  ]);
  const b = (brief?.data || {}) as Record<string, unknown>;
  const name = clean(org?.name || b.company_name);
  const domain = host(clean(org?.domain || org?.website_url || b.website));
  if (!name && !domain) return out({ error: "brand missing" }, 422);
  // One tracked competitor per website: the saved slot, else the first brief competitor.
  const competitors = [clean(tracked?.domain || tracked?.name || "") || (Array.isArray(b.competitors) ? b.competitors : []).map(clean).find(Boolean) || ""].filter(Boolean);
  const forbidden = forbiddenTerms({ name, domain }, [...competitors, ...list(b.competitors)]);
  if (action === "prompt_set") return out({ prompt_set: await ensurePromptSet(admin, order_id, org, { ...b, upgrade: upgrade === true }, forbidden) });
  const { data: last } = await admin.from("ai_visibility_scans").select("measured_at").eq("order_id", order_id).order("measured_at", { ascending: false }).limit(1).maybeSingle();
  // Staff may run a check now (outside the weekly limit) to verify real data.
  let staffNow = false;
  if (action === "run_now") { staffNow = !!o.isAdmin; if (!staffNow) return out({ error: "forbidden" }, 403); }
  if (!o.plan && !staffNow && last && Date.now() - new Date(last.measured_at).getTime() < PERIOD) {
    // Prepare the locked question set ahead of the next weekly scan, so the scan itself stays within time limits.
    const { count } = await admin.from("ai_visibility_prompt_sets").select("id", { count: "exact", head: true }).eq("order_id", order_id);
    if (!count) (globalThis as any).EdgeRuntime?.waitUntil?.(ensurePromptSet(admin, order_id, org, b, forbidden).catch((e) => console.error("visibility-prompts", e)));
    return out({ skipped: true, indexed: await ensureIndex(admin, order_id, name, domain) });
  }
  // Latest set that has questions (an upgrade being built never blocks scans on the previous set).
  const { data: sets } = await admin.from("ai_visibility_prompt_sets").select("*").eq("order_id", order_id).order("version", { ascending: false }).limit(2);
  const set = (sets || []).find((x: any) => (x.prompts || []).length) || (sets || [])[0] || null;
  if (o.plan && (!set?.prompts?.length || (set.prompts.length < size && Number(set.audit?.size || TARGET) < size))) {
    // Plan: build (or grow once) the 20-question set now; the next tick (≤10 min) asks it, so one call never runs both.
    const ps: any = await ensurePromptSet(admin, order_id, org, { ...b, size, upgrade: !!set?.prompts?.length }, forbidden).catch((e) => { console.error("visibility-prompts", e); return null; });
    if (!set?.prompts?.length || (ps?.prompts || []).length > set.prompts.length) return out({ preparing: true, size: (ps?.prompts || []).length });
  }
  if (!set?.prompts?.length) {
    // Building the question set takes ~1 min: do it in the background, scan on the next visit (time limits).
    // As soon as the questions exist, the first check runs by itself (one chained call, never a loop), so a new
    // workspace gets its score without waiting for the next visit.
    (globalThis as any).EdgeRuntime?.waitUntil?.(ensurePromptSet(admin, order_id, org, b, forbidden).then(async (ps: any) => {
      if (chain === true || !(ps?.prompts || []).length) return;
      await fetch(`${url}/functions/v1/ai-visibility`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: authHeader, apikey: Deno.env.get("SUPABASE_ANON_KEY") || "" }, body: JSON.stringify({ order_id, chain: true }) });
    }).catch((e) => console.error("visibility-prompts", e)));
    return out({ preparing: true });
  }
  const brandTerms = [name, domain, domain.split(".")[0]].filter(Boolean);
  const measured_at = new Date().toISOString();

  const asked = o.plan ? (set.prompts as any[]).slice(0, size) : (scanPrompts(set.prompts) as any[]);
  const jobs = asked.map((p) => ({ prompt: p.prompt, topic: p.topic })).flatMap((p) => ENGINES.map((e) => ({ ...p, ...e })));
  const rows: any[] = [];
  const warnings: string[] = [];
  const step = o.plan ? 30 : 20;
  for (let i = 0; i < jobs.length; i += step) {
    const batch = await Promise.allSettled(jobs.slice(i, i + step).map(async (j) => {
      const answer = await ask(j.engine, j.model, j.prompt);
      if (!answer) return null;
      const low = answer.toLowerCase();
      const brandAt = firstAt(low, brandTermsFor(name, domain, j.prompt));
      const found = competitors.map((c) => ({ c, at: firstAt(low, [c, host(c).split(".")[0]]) })).filter((x) => x.at >= 0);
      const position = brandAt < 0 ? null : 1 + found.filter((x) => x.at < brandAt).length;
      const urls = [...new Set((answer.match(/https?:\/\/[^\s)\]>"']+/g) || []).map((u) => u.replace(/[.,;]+$/, "")))].slice(0, 12);
      return { order_id, measured_at, prompt: j.prompt, topic: j.topic, engine: j.engine, model: j.model, answer: answer.slice(0, 12000), brand_named: brandAt >= 0, position, competitors: found.map((x) => x.c), urls };
    }));
    for(const result of batch){if(result.status==='fulfilled'&&result.value)rows.push(result.value);else if(result.status==='rejected')warnings.push(result.reason instanceof Error?result.reason.message:'Cheaper Inference could not complete this answer.');}
    // Do not continue spending through a failed batch or silently hide a provider denial.
    // Web engines are separate evidence: their failures are reported, never stop the base scan.
    if(batch.some((r,k)=>r.status==='rejected'&&!(WEB_ENGINES as any)[jobs[i+k].engine]))break;
  }
  if (!rows.length) return out({ error: warnings[0] || "Cheaper Inference returned no answers. No alternative provider was used." }, 503);
  const { error: rErr } = await admin.from("ai_visibility_responses").insert(rows);
  if (rErr) throw rErr;
  // The legacy raw rate stays on the three no-web engines, so it remains comparable with history.
  const base = rows.filter((r) => r.engine !== "perplexity" && r.engine !== "chatgpt_web" && r.engine !== "gemini_web");
  if (!base.length) return out({ error: warnings[0] || "No answers from ChatGPT, Gemini or Claude." }, 503);
  const mentions = base.filter((r) => r.brand_named).length;
  const comp = competitors.map((c) => ({ name: c, score: Math.round((100 * base.filter((r) => r.competitors.includes(c)).length) / base.length) }));
  const scan = { order_id, measured_at, score: Math.round((100 * mentions) / base.length), prompts: base.length, mentions, competitors: comp, model: ENGINES.map((e) => e.model).join(","), method: SCAN_METHOD, prompt_set_id: (set as any).id || null };
  const { error } = await admin.from("ai_visibility_scans").insert(scan);
  if (error) throw error;
  await ensureIndex(admin, order_id, name, domain).catch((e) => console.error("visibility-index", e));
  await refreshOpportunities(admin, order_id, order.customer_id, [name, name.replace(/\s+/g, ""), domain, domain.split(".")[0]]).catch((e) => console.error("opportunities", e?.message));
  return out({ scan, prompt_set: { status: set.status, count: set.prompts.length }, warnings:[...new Set(warnings)] });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    geminiNative = !!Deno.env.get("GEMINI_API_KEY"); // re-checked on every request (billing may be enabled later)
    const url = Deno.env.get("SUPABASE_URL")!;
    const body = await req.json().catch(() => ({}));
    const { order_id, action, upgrade, chain } = body || {};
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    // Cron tick (every 10 min): only starts sessions already due, so it needs no caller identity.
    if (action === "plan_tick") return json(await planTick(admin, url));
    if (action === "plan_session") {
      // Started by the tick or by the purchase webhook with the server-only job token; one run per order at a time.
      const token = await jobToken(admin);
      if (!token || typeof body.job_token !== "string" || body.job_token !== token) return json({ error: "forbidden" }, 403);
      if (typeof order_id !== "string" || !/^[0-9a-f-]{36}$/i.test(order_id)) return json({ error: "order_id required" }, 400);
      const { data: order } = await admin.from("orders").select("id,customer_id,organization_id,status,archived_at,created_at,ends_at,products(code)").eq("id", order_id).maybeSingle();
      // A paid $19 one-time scan (one_time_packs row) runs once for any paid workspace, plan or not.
      const packId = typeof body.pack_id === "string" && /^[0-9a-f-]{36}$/i.test(body.pack_id) ? body.pack_id : null;
      const pack = packId ? (await admin.from("one_time_packs").select("id,kind,status,order_id").eq("id", packId).eq("order_id", order_id).eq("kind", "scan_once").maybeSingle()).data : null;
      if (packId && (!pack || !["paid", "scanning"].includes(pack.status) || order?.status !== "paid")) return json({ error: "scan pack not found" }, 404);
      const shape = pack ? { sessions: 0, once: true } : entitled(order) ? await planShape(admin, order) : { sessions: 0, once: false };
      if (!shape.sessions && !shape.once) return json({ error: "not a plan workspace" }, 404);
      const { data: claimed } = await admin.rpc("claim_visibility_session", { _order: order_id });
      if (!claimed) return json({ skipped: "running" });
      const work = runScan(admin, url, order, { plan: true })
        .then(async (r) => {
          console.log("plan-session", JSON.stringify({ order_id, status: r.s, preparing: (r.b as any)?.preparing || false, answers: (r.b as any)?.scan?.prompts ?? 0, pack: pack?.id || null }));
          if (pack) await finishScanPack(admin, pack.id, order, r);
        })
        .catch((e) => console.error("plan-session", order_id, e))
        .finally(() => admin.from("visibility_session_locks").delete().eq("order_id", order_id));
      (globalThis as any).EdgeRuntime?.waitUntil?.(work);
      return json({ accepted: true }, 202);
    }
    const authHeader = req.headers.get("Authorization") || "";
    const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: auth } = await userClient.auth.getUser();
    if (!auth.user) return json({ error: "unauthorized" }, 401);
    if (typeof order_id !== "string" || !/^[0-9a-f-]{36}$/i.test(order_id)) return json({ error: "order_id required" }, 400);
    const { data: order } = await admin.from("orders").select("id,customer_id,organization_id").eq("id", order_id).maybeSingle();
    // Admins may prepare questions or run a check for a client workspace (owner-operated accounts); others only their own.
    const isAdmin = !!(await admin.from("user_roles").select("role").eq("user_id", auth.user.id).eq("role", "admin").maybeSingle()).data;
    if (!order || (order.customer_id !== auth.user.id && !(isAdmin && (action === "run_now" || action === "prompt_set")))) return json({ error: "not found" }, 404);
    const r = await runScan(admin, url, order, { action, upgrade, chain, isAdmin, authHeader });
    return json(r.b, r.s);
  } catch (e) {
    console.error("ai-visibility", e);
    return json({ error: e instanceof Error ? e.message : "Scan failed. No alternative provider was used." }, 500);
  }
});
