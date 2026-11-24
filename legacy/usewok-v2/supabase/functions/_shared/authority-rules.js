export const AUTHORITY_PRICE_CENTS = 4900;
export function authorityNeedsConfirmation(action, saved, confirmed) {
  return action === "purchase" && Boolean(saved) && confirmed !== true;
}
export function paidAuthorityInvoice(invoice) {
  return invoice.status === "paid" && ["subscription_create", "subscription_cycle"].includes(invoice.billing_reason);
}
export function subscriptionBlocksPurchase(sub, now = Date.now() / 1000) {
  const end = sub.items?.data?.[0]?.current_period_end ?? sub.current_period_end;
  return ["active", "trialing", "past_due", "incomplete", "unpaid", "paused"].includes(sub.status) || (sub.status === "canceled" && end > now);
}
export function authorityPurchaseRoute(attempt, saved) {
  return attempt.purchase_route || (attempt.stripe_subscription_id ? 'saved_card' : attempt.stripe_session_id ? 'checkout' : saved ? 'saved_card' : 'checkout');
}
export function authoritySubscriptionMatches(sub, userId, workspaceId, customerId) {
  const customer = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;
  return sub.metadata?.userId === userId && sub.metadata?.parentOrderId === workspaceId && customer === customerId;
}