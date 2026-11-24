// Shared AI-credit metering for Growth AI (the only feature that spends AI credits; Brand Studio uses article quota).
// Charge rule lives in the database (ai_credit_charge): base = max(0.05, round(billed_cost_usd / 0.01, 2)); images × 1.2; every other action = 0.15 + 3 × round(cost / 0.01, 2) (rounded to 2 decimals).
// per successful call (base kept server-side in ai_credit_ledger.base_credits), capped at the remaining balance. The expected charge is reserved before the call.
import { settledInferenceCosts, MeteredInferenceError, type InferenceBilling } from "./cheaper-inference.ts";

export const MIN_CHARGE = 0.05;
export type CreditStatus = { unlimited: boolean; balance: number | null; granted: number | null; used?: number; period_end?: string; source: string };
export type Ledger = { ledger_id?: string; credits?: number; charge?: number };
export type CreditMeta = { action: string; model: string; mode?: string | null; effort?: string | null; thread?: string | null };

export function credits(admin: any, uid: string) {
  const status = async (): Promise<CreditStatus> => {
    const { data, error } = await admin.rpc("ai_credit_status", { _uid: uid });
    if (error) throw Object.assign(new Error("Could not read your AI credits."), { code: "server_error" });
    const { wallet_id: _w, ...pub } = data || {};
    return pub as CreditStatus;
  };
  // Charge earlier requests whose provider charge had not settled yet.
  const reconcile = async () => {
    const { data: pending } = await admin.from("ai_credit_ledger").select("id,provider_request_id").eq("user_id", uid).eq("billing_status", "pending").not("provider_request_id", "is", null).limit(50);
    if (!pending?.length) return;
    const costs = await settledInferenceCosts(pending.map((p: any) => p.provider_request_id));
    for (const p of pending) {
      const c = costs.get(String(p.provider_request_id).toLowerCase());
      if (c && c.status !== "pending") await admin.rpc("ai_credit_apply", { _ledger_id: p.id, _status: c.status, _cost_usd: c.costUsd });
    }
  };
  /** Expected charge for an action: the highest of the last 50 settled charges of the same action
   *  (any account, same price list), at least 0.05 — so the reserved amount covers a normal worst case. */
  const expected = async (action: string) => {
    const { data } = await admin.from("ai_credit_ledger").select("cost_usd").eq("action", action).in("billing_status", ["settled", "cached"]).not("cost_usd", "is", null).order("settled_at", { ascending: false }).limit(50);
    const top = Math.max(0, ...(data || []).map((r: any) => Number(r.cost_usd) || 0));
    // Same rule as ai_credit_charge: images ×1.2, every other action 0.15 + 3 × raw credits. The hold never blocks a positive balance (one grace call).
    const raw = Math.round(top / 0.01 * 100) / 100;
    if (action === "image") return Math.round(Math.max(MIN_CHARGE, raw) * 1.2 * 100) / 100;
    return Math.round((0.15 + 3 * raw) * 100) / 100;
  };
  /** Hard stop before any model call: reserves the expected charge under a wallet lock (concurrent requests
   *  cannot spend the same balance). Returns a release function, or throws insufficient_credits. */
  const ensure = async (action: string): Promise<() => Promise<void>> => {
    await reconcile();
    const need = await expected(action);
    const { data, error } = await admin.rpc("ai_credit_hold", { _uid: uid, _action: action, _amount: need });
    if (error) throw Object.assign(new Error("Could not read your AI credits."), { code: "server_error" });
    if (!data?.ok) throw Object.assign(new Error("You have no AI credits left for this request."), { code: "insufficient_credits", status: 402, credits: data?.credits || await status(), needed: need });
    const hold = data.hold_id as string | null;
    return async () => { if (hold) await admin.rpc("ai_credit_release", { _hold: hold }); };
  };
  const record = async (billing: InferenceBilling, meta: CreditMeta): Promise<Ledger> => {
    const { data, error } = await admin.rpc("ai_credit_record", { _uid: uid, _action: meta.action, _mode: meta.mode ?? null, _effort: meta.effort ?? null, _model: meta.model, _thread: meta.thread ?? null, _request_id: billing.requestId ? billing.requestId.toLowerCase() : null, _status: billing.status, _cost_usd: billing.costUsd });
    if (error) console.error("ai credit record", error.message);
    return (data || {}) as Ledger;
  };
  // Run one metered provider call: always records its real charge, even when the call fails.
  // A call the provider reports as failed and unbilled is retried once: it cost nothing.
  async function metered<T extends { billing: InferenceBilling }>(meta: CreditMeta, run: () => Promise<T>): Promise<T & { ledger: Ledger }> {
    for (let attempt = 0; ; attempt++) {
      try { const out = await run(); return { ...out, ledger: await record(out.billing, meta) }; }
      catch (e) {
        if (!(e instanceof MeteredInferenceError)) throw e;
        await record(e.billing, meta);
        const unbilled = e.billing.status === "failed" && !(Number(e.billing.costUsd) > 0);
        if (attempt === 0 && unbilled && e.code !== "rate_limited" && e.code !== "payment_required") { console.warn("ai retry after unbilled failure", meta.action, e.message); continue; }
        throw e;
      }
    }
  }
  return { status, reconcile, ensure, record, metered };
}
