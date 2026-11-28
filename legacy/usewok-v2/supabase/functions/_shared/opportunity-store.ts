// Private per-account opportunities store (account_opportunities, owner-read RLS, service-role writes).
// Refreshed after every visibility scan and on an explicit Growth AI request; never read automatically.
import { buildOpportunities, titlesFor } from "./visibility-opportunities.js";

const GAP: Record<string, string> = { discovery_gap: "not named", competitive_gap: "a competitor is named, not the brand", recommendation_gap: "named but not recommended", placement_gap: "listed lower in a ranked list", accuracy_gap: "advised against or described wrongly" };
const ACTION: Record<string, string> = { create_content: "one useful article on this topic", explain_better: "explain the offer better on this topic", review_placement: "review who ranks above", verify_facts: "check the facts AI repeats", monitor_first: "watch the next check first" };
const ENGINE: Record<string, string> = { chatgpt: "ChatGPT", gemini: "Gemini", claude: "Claude", perplexity: "Perplexity (web)", chatgpt_web: "ChatGPT (web search)", gemini_web: "Gemini (Google Search)" };

/** Recomputes from stored scans/answers (zero model calls) and saves the row. Service-role client only. */
export async function refreshOpportunities(admin: any, orderId: string, userId: string, brandTerms: string[]) {
  const [{ data: scans }, { data: responses }] = await Promise.all([
    admin.from("ai_visibility_scans").select("measured_at,visibility_index").eq("order_id", orderId).not("visibility_index", "is", null).order("measured_at", { ascending: false }).limit(8),
    admin.from("ai_visibility_responses").select("measured_at,prompt,topic,engine,competitors").eq("order_id", orderId).order("measured_at", { ascending: false }).limit(800),
  ]);
  const o: any = buildOpportunities(scans || [], responses || [], brandTerms.filter(Boolean));
  const row = { order_id: orderId, user_id: userId, state: o.state, policy: o.policy || null, window_info: o.window || null, items: (o.items || []).slice(0, 12), updated_at: new Date().toISOString() };
  await admin.from("account_opportunities").upsert(row, { onConflict: "order_id" });
  return row;
}

/** Compact text block for the model (only added when the user asks for recommendations). */
export function opportunitiesText(row: any): string {
  if (!row || row.state === "no_data") return "No opportunity recorded yet: they appear after a completed AI visibility check.";
  if (row.state === "branded_prompts") return "No reliable opportunity yet: the recorded answers came from questions that contained the brand name.";
  const items = (row.items || []).filter((i: any) => i.action !== "monitor_first").slice(0, 8);
  if (!items.length) return `No new article justified yet (${row.window_info?.answers ?? "?"} evaluable answers): AI already recommends the brand where it matters.`;
  return items.map((it: any) => {
    const ideas = titlesFor(it).map((t: any) => t.title);
    return `- Topic: ${it.topic} | what answers show: ${GAP[it.gap] || it.gap} | evidence: ${it.cells} of ${it.eligible} answers (${(it.engines || []).map((e: string) => ENGINE[e] || e).join(", ")}${it.scans > 1 ? `, ${it.scans} checks` : ""}) | confidence: ${String(it.confidence).replace(/_/g, " ")} | next step: ${ACTION[it.action] || it.action}${it.competitors?.length ? ` | competitors named: ${it.competitors.slice(0, 3).join(", ")}` : ""}${ideas.length ? ` | article ideas: ${ideas.join("; ")}` : ""}`;
  }).join("\n");
}
