// Growth AI client memory: a compact, deterministic summary of the client's REAL recorded data,
// rebuilt from the database on every message (always in sync, no extra AI call, no stored copy
// that could go stale). Reads go through the caller's own session, so RLS keeps it private.
// Deterministic ordering keeps the text byte-identical between messages while the data is
// unchanged, which lets the provider reuse its prompt cache for this prefix.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

type Row = Record<string, any>;
const ENGINE_LABELS: Record<string, string> = { chatgpt: "ChatGPT", openai: "ChatGPT", gemini: "Gemini", claude: "Claude", perplexity: "Perplexity", copilot: "Copilot", grok: "Grok", google: "Google AI", mistral: "Mistral", deepseek: "DeepSeek" };
const clip = (v: unknown, n = 160) => { const s = String(v ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
const text = (v: unknown, n = 160): string => Array.isArray(v) ? clip(v.filter(Boolean).join(", "), n) : v && typeof v === "object" ? "" : clip(v, n);
const day = (iso?: string | null) => (iso ? String(iso).slice(0, 10) : "");
const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : null);

/** Pure formatter (unit-tested): turns recorded rows into the memory block. Never invents a value. */
export function formatMemory(input: { brand?: Row | null; order?: Row | null; product?: Row | null; scans?: Row[]; responses?: Row[]; items?: Row[] }): string {
  const b = input.brand || {};
  const lines: string[] = [];
  const add = (label: string, v: unknown, n = 160) => { const t = text(v, n); if (t) lines.push(`- ${label}: ${t}`); };
  add("Startup", b.name, 80);
  add("Website", b.website, 120);
  add("Description", b.description, 240);
  add("Positioning", b.positioning, 200);
  add("Key features", b.features, 200);
  add("Advantages", b.advantages, 200);
  add("Audience", b.audience, 120);
  add("Target market", b.market, 120);
  add("Stage", b.stage, 60);
  add("Main objective", b.objective, 160);
  add("Channels", b.channels, 120);
  add("Tracked competitor", b.competitor, 120);
  add("Keywords", b.keywords, 160);
  add("Topics to avoid", b.avoid, 160);

  const o = input.order;
  if (o) {
    const status = o.fulfillment_completed_at ? `completed ${day(o.fulfillment_completed_at)}` : o.automation_prepared_at ? "work in progress" : "work not started yet";
    lines.push(`- UseWok pack: ${clip(input.product?.name || "paid pack", 60)}, purchased ${day(o.purchased_at) || "date unknown"}, ${status}`);
    const live = (input.items || []).filter((i) => i.status !== "cancelled");
    if (live.length) {
      const by = new Map<string, Map<string, number>>();
      for (const i of live) {
        const s = i.resource_snapshot || {};
        const kind = String(s.feature_type || s.resource_type || s.type || "deliverable");
        const st = String(i.display_stage || i.status || "scheduled");
        if (!by.has(kind)) by.set(kind, new Map());
        by.get(kind)!.set(st, (by.get(kind)!.get(st) || 0) + 1);
      }
      const parts = [...by.keys()].sort().map((k) => `${k} ${[...by.get(k)!.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([s, n]) => `${n} ${s}`).join(", ")}`);
      lines.push(`- Pack deliveries recorded: ${parts.join("; ")}`);
    }
  } else {
    lines.push("- UseWok pack: none (free account)");
  }

  const scans = [...(input.scans || [])].sort((a, b) => String(a.measured_at).localeCompare(String(b.measured_at)));
  const last = scans[scans.length - 1];
  if (last) {
    const prev = scans.length > 1 ? scans[scans.length - 2] : null;
    const delta = prev && Number.isFinite(prev.score) ? last.score - prev.score : null;
    lines.push(`- AI visibility score: ${last.score}% on ${day(last.measured_at)}${delta == null ? "" : ` (${delta >= 0 ? "+" : ""}${delta} pts vs ${day(prev!.measured_at)})`}; ${last.mentions ?? "?"} mentions over ${last.prompts ?? "?"} prompts`);
    const comps = (Array.isArray(last.competitors) ? last.competitors : []).filter((c: Row) => c?.name).slice(0, 3);
    if (comps.length) lines.push(`- Competitor scores (same measurement): ${comps.map((c: Row) => `${clip(c.name, 40)} ${c.score}%`).join(", ")}`);
  } else {
    lines.push("- AI visibility score: no measurement recorded yet");
  }

  // Answers from the latest measurement window only (within 36 h of the newest answer).
  const all = input.responses || [];
  const newest = all.reduce((m, r) => (String(r.measured_at) > m ? String(r.measured_at) : m), "");
  const cut = newest ? new Date(new Date(newest).getTime() - 36 * 3600e3).toISOString() : "";
  const resp = all.filter((r) => String(r.measured_at) >= cut);
  if (resp.length) {
    const engines = [...new Set(resp.map((r) => String(r.engine)))].sort();
    const rates = engines.map((e) => { const l = resp.filter((r) => r.engine === e); const n = l.filter((r) => r.brand_named === true).length; return `${ENGINE_LABELS[e.toLowerCase()] || clip(e, 20)} ${pct(n, l.length)}% (${n}/${l.length})`; });
    lines.push(`- Mention rate by engine (${day(newest)}): ${rates.join(", ")}`);
    const ranked = resp.filter((r) => r.brand_named === true && Number.isFinite(r.position) && r.position > 0);
    if (ranked.length) lines.push(`- Average position when named: #${(ranked.reduce((s, r) => s + r.position, 0) / ranked.length).toFixed(1)} over ${ranked.length} ranked answers`);
    const label = (e: string) => ENGINE_LABELS[e.toLowerCase()] || clip(e, 20);
    const byPrompt = new Map<string, { named: number; total: number; missing: string[] }>();
    for (const r of resp) { const k = clip(r.prompt, 140); const g = byPrompt.get(k) || { named: 0, total: 0, missing: [] }; g.total++; if (r.brand_named === true) g.named++; else g.missing.push(label(String(r.engine))); byPrompt.set(k, g); }
    const sorted = [...byPrompt.entries()].sort(([a], [b]) => a.localeCompare(b));
    const missed = sorted.filter(([, g]) => g.named === 0).slice(0, 5).map(([p]) => p);
    const partial = sorted.filter(([, g]) => g.named > 0 && g.named < g.total).slice(0, 5).map(([p, g]) => `${p} (not named by ${[...new Set(g.missing)].sort().join(", ")})`);
    const won = sorted.filter(([, g]) => g.named === g.total).slice(0, 3).map(([p, g]) => `${p} (${g.named}/${g.total})`);
    lines.push(`- Prompts where no engine names the brand: ${missed.length ? missed.join(" | ") : "none in the latest measurement"}`);
    if (partial.length) lines.push(`- Prompts where some engines do not name the brand: ${partial.join(" | ")}`);
    if (won.length) lines.push(`- Prompts where every engine names the brand: ${won.join(" | ")}`);
  }
  return lines.join("\n");
}

/** Reads the client's current records (RLS-scoped to the caller) and formats the memory block. */
export async function buildClientMemory(sb: SupabaseClient, uid: string, orderId: string | null, brandHint?: string): Promise<{ memory: string; orderId: string | null; owner: string; brandTerms: string[] }> {
  let order: Row | null = null;
  if (orderId) {
    const { data } = await sb.from("orders").select("id,organization_id,customer_id,product_id,purchased_at,automation_prepared_at,fulfillment_completed_at,metadata").eq("id", orderId).maybeSingle();
    order = data || null;
  }
  const owner = order?.customer_id || uid;
  const [org, onboarding, product, scans, responses, items] = await Promise.all([
    order?.organization_id
      ? sb.from("organizations").select("name,domain,website_url,audience_type,target_market,selected_social_networks,questionnaire_answers").eq("id", order.organization_id).maybeSingle()
      : order ? sb.from("organizations").select("name,domain,website_url,audience_type,target_market,selected_social_networks,questionnaire_answers").eq("customer_owner_id", owner).eq("active", true).limit(1).maybeSingle() : Promise.resolve({ data: null }),
    order?.organization_id ? Promise.resolve({ data: null }) : sb.from("onboarding_sessions").select("brand_url,brand_name,objective,channels,audience,target_market,answers").eq("user_id", owner).order("updated_at", { ascending: false }).limit(1).maybeSingle(),
    order?.product_id ? sb.from("products").select("name").eq("id", order.product_id).maybeSingle() : Promise.resolve({ data: null }),
    order ? sb.from("ai_visibility_scans").select("measured_at,score,prompts,mentions,competitors").eq("order_id", order.id).order("measured_at", { ascending: false }).limit(2) : Promise.resolve({ data: [] }),
    order ? sb.from("ai_visibility_responses").select("measured_at,prompt,engine,brand_named,position").eq("order_id", order.id).order("measured_at", { ascending: false }).limit(300) : Promise.resolve({ data: [] }),
    order ? sb.from("order_delivery_items").select("status,display_stage,resource_snapshot").eq("order_id", order.id).eq("customer_visible", true).limit(1000) : Promise.resolve({ data: [] }),
  ]);
  const o = (org as any).data || {};
  const s = (onboarding as any).data || {};
  const a = { ...(o.questionnaire_answers && typeof o.questionnaire_answers === "object" ? o.questionnaire_answers : {}), ...(s.answers && typeof s.answers === "object" ? s.answers : {}) };
  const brand = {
    name: s.brand_name || o.name || a.brandName || a.company_name || brandHint || "",
    website: s.brand_url || o.website_url || a.url || a.website_url || o.domain || order?.metadata?.website || "",
    description: a.description || a.campaign_brief, positioning: a.positioning, features: a.features, advantages: a.advantages,
    audience: s.audience || o.audience_type || a.audience, market: s.target_market || o.target_market || a.targetMarket || a.market || a.markets,
    stage: a.stage, objective: s.objective || a.priority || a.objective, channels: (s.channels?.length ? s.channels : o.selected_social_networks) || a.channels,
    competitor: a.competitor || a.competitors, keywords: a.keywords, avoid: a.avoid,
  };
  const host = String(brand.website || "").replace(/^https?:\/\//i, "").replace(/^www\./i, "").split("/")[0];
  const brandTerms = [brand.name, String(brand.name || "").replace(/\s+/g, ""), host, host.split(".")[0]].filter(Boolean) as string[];
  return { memory: formatMemory({ brand, order, product: (product as any).data, scans: (scans as any).data || [], responses: (responses as any).data || [], items: (items as any).data || [] }), orderId: order?.id || null, owner, brandTerms };
}
