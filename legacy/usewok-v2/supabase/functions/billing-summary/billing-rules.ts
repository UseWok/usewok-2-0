export function subscriptionAccess(sub: { status: string; current_period_end?: number | null }, nowSeconds: number): boolean {
  const end = sub.current_period_end;
  if (sub.status === "canceled") return typeof end === "number" && end > nowSeconds;
  return ["active", "trialing", "past_due"].includes(sub.status) && (end == null || end > nowSeconds);
}
export function invoiceEmailEligible(invoice: { status: string | null; customer: unknown }, customerId: string): boolean {
  const customer = typeof invoice.customer === "string" ? invoice.customer : (invoice.customer as { id?: string } | null)?.id;
  return invoice.status === "paid" && customer === customerId;
}
export function billingWorkspaceMatches(order: {id:string;parent_order_id?:string|null}, workspaceId?:string) {
  return !workspaceId || order.id===workspaceId || order.parent_order_id===workspaceId;
}