// Orders bought before this moment keep the previous Overview until their pack is finished.
export const AI_OVERVIEW_CUTOVER = "2026-11-05T16:00:00Z";
export function usesAiOverview(order, demo = false, now = Date.now()) {
  if (demo || !order) return true;
  if (order.fulfillment_status === "completed") return true;
  if (order.ends_at && Date.parse(order.ends_at) < now) return true;
  const bought = Date.parse(order.purchased_at || "");
  return !Number.isFinite(bought) || bought >= Date.parse(AI_OVERVIEW_CUTOVER);
}
