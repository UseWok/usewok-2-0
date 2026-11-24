// DataFast is delivered as the Starter month itself. There is no cash claim or
// refund path. This guard only recognises one historical, exact partial refund
// so campaign automation can keep running for that single verified case; every
// other refund blocks it.
export function approvedAddonRefunds(refunds, orderId, allowedCents) {
  return Array.isArray(refunds) && refunds.length === 1 && refunds.every(r => r.metadata?.addon === "datafast" && r.metadata?.order_id === orderId && r.amount === allowedCents && r.status === "succeeded");
}
