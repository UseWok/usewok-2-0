import { createClient } from "npm:@supabase/supabase-js@2";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";

// Daily: sends queued affiliate payouts (PayPal method) through PayPal Payouts, then confirms them.
// sender_batch_id = payout id, so PayPal refuses a second batch for the same payout (never paid twice).
const GATEWAY = "https://connector-gateway.lovable.dev/paypal";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const DONE_BAD = ["FAILED", "RETURNED", "BLOCKED", "REFUNDED", "REVERSED", "DENIED"];

async function paypal(path: string, init: RequestInit = {}) {
  const res = await fetch(GATEWAY + path, { ...init, headers: { Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`, "X-Connection-Api-Key": Deno.env.get("PAYPAL_API_KEY")!, "Content-Type": "application/json", Accept: "application/json" } });
  const text = await res.text();
  if (!res.ok) throw new Error(`PayPal ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text || "{}");
}

async function fail(id: string, msg: string) {
  await db.from("referral_payouts").update({ note: msg.slice(0, 480) }).eq("id", id);
  await db.rpc("notify_staff", { _type: "referral_payout", _title: "PayPal payout not sent", _body: msg.slice(0, 300), _ws: null, _url: "/admin/affiliates" });
}

Deno.serve(async (req) => {
  const authFailure = authenticateCronRequest(req);
  if (authFailure) return authFailure;
  if (!Deno.env.get("PAYPAL_API_KEY") || !Deno.env.get("LOVABLE_API_KEY")) return Response.json({ ok: false, reason: "paypal_not_connected" });

  const { data: rows } = await db.from("referral_payouts").select("id, amount_cents, detail_snapshot, paypal_batch_id, note")
    .eq("status", "requested").eq("method", "paypal").limit(50);
  let sent = 0, confirmed = 0, failed = 0;
  for (const p of rows || []) {
    if (p.note?.startsWith("PayPal")) continue; // earlier failure waits for the admin (Put back / Mark as sent)
    try {
      if (!p.paypal_batch_id) {
        const email = (p.detail_snapshot as { email?: string } | null)?.email;
        if (!email) throw new Error("PayPal: no PayPal email on this payout");
        const out = await paypal("/v1/payments/payouts", { method: "POST", body: JSON.stringify({
          sender_batch_header: { sender_batch_id: p.id, email_subject: "Your UseWok affiliate payout", email_message: "Thanks for referring customers to UseWok." },
          items: [{ recipient_type: "EMAIL", receiver: email, amount: { value: (p.amount_cents / 100).toFixed(2), currency: "USD" }, sender_item_id: p.id, note: "UseWok affiliate payout" }],
        }) });
        await db.from("referral_payouts").update({ paypal_batch_id: out.batch_header?.payout_batch_id }).eq("id", p.id);
        sent++;
        continue; // confirmed on the next run, once PayPal has processed it
      }
      const batch = await paypal(`/v1/payments/payouts/${p.paypal_batch_id}`);
      const item = batch.items?.[0];
      const state = item?.transaction_status || batch.batch_header?.batch_status;
      if (state === "SUCCESS") {
        await db.rpc("system_mark_referral_payout_sent", { _payout_id: p.id, _reference: `PayPal ${item?.transaction_id || p.paypal_batch_id}` });
        confirmed++;
      } else if (DONE_BAD.includes(state)) {
        await fail(p.id, `PayPal ${state}${item?.errors?.message ? `: ${item.errors.message}` : ""}`);
        failed++;
      } // PENDING / UNCLAIMED / ONHOLD: check again tomorrow
    } catch (e) {
      await fail(p.id, String((e as Error).message || e));
      failed++;
    }
  }
  return Response.json({ ok: true, sent, confirmed, failed });
});
