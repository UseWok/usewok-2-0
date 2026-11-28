// AI credits: 1 credit = 0.01 USD of the provider's billed cost (charged server-side, ai_credit_apply).
export const MIN_CHARGE = 0.05;
const round2 = v => Math.round(Number((v * 100).toFixed(6))) / 100;

/** What one successful request is charged: raw = cost / 0.01, then max(0.05, round(raw, 2)).
 *  A failed or unbilled request (ok = false) is never charged. */
export function chargeForCost(costUsd, ok = true) {
  if (!ok) return 0;
  const c = Number(costUsd);
  const raw = Number.isFinite(c) && c > 0 ? c / 0.01 : 0;
  return Math.max(MIN_CHARGE, round2(raw));
}
/** Whether a request may start: the balance must cover at least the minimum charge (or the expected one). */
export function canAfford(balance, expected = MIN_CHARGE) {
  return (Number(balance) || 0) >= Math.max(MIN_CHARGE, Number(expected) || 0);
}
/** Exactly two decimals, never a third digit (0.05, 1.20). */
export function formatCharge(n) {
  return Math.max(0, round2(Number(n) || 0)).toFixed(2);
}
/** Balances/meter: rounded down to at most two decimals so the display never exceeds the real balance. */
export function formatCredits(n) {
  const v = Math.max(0, Math.floor(Number(((Number(n) || 0) * 100).toFixed(6))) / 100);
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
/** Meter figures from a credit status: used = total − balance (never negative). */
export function creditMeter(status) {
  if (!status) return null;
  if (status.unlimited) return { unlimited: true };
  const total = Math.max(0, Number(status.granted) || 0);
  const balance = Math.max(0, Number(status.balance) || 0);
  const used = Math.min(total, Math.max(0, round2(total - balance)));
  return { unlimited: false, total, used, ratio: total ? used / total : 0 };
}

/** Final charge for a request (mirrors the database rule ai_credit_charge): Growth AI images = base × 1.2; every other request = 0.15 + 3 × raw credits (cost / 0.01). */
export const finalCharge = (base, action, raw = base) => {
  if (!(base > 0)) return 0;
  return action === 'image' ? Math.round(base * 1.2 * 100) / 100 : Math.round((0.15 + 3 * raw) * 100) / 100;
};
