/** Starts a workspace's AI Visibility prompt session right away (purchase, invitation, admin activation).
 *  ai-visibility decides whether the order is entitled (plan sessions or a one-time scan); otherwise it is a no-op. */
export async function kickPlanSession(db: any, orderId: string, packId?: string) {
  try {
    const token = (await db.from("internal_job_tokens").select("token").eq("name", "plan-sessions").maybeSingle()).data?.token;
    if (!token || !orderId) return;
    const run = fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ai-visibility`, {
      method: "POST", headers: { "Content-Type": "application/json", apikey: Deno.env.get("SUPABASE_ANON_KEY") || "" },
      body: JSON.stringify({ action: "plan_session", order_id: orderId, job_token: token, ...(packId ? { pack_id: packId } : {}) }),
    }).then((r) => r.text()).catch((e) => console.error("plan-session kick", e?.message));
    (globalThis as any).EdgeRuntime?.waitUntil?.(run);
  } catch (e) { console.error("plan-session kick", (e as any)?.message); }
}
