import { expect, test } from "bun:test";
import { invoiceEmailEligible, subscriptionAccess, billingWorkspaceMatches } from "../../supabase/functions/billing-summary/billing-rules.ts";
test("cancelled subscription keeps access through its paid period, not afterward", () => {
  expect(subscriptionAccess({ status: "canceled", current_period_end: 200 }, 100)).toBe(true);
  expect(subscriptionAccess({ status: "canceled", current_period_end: 200 }, 200)).toBe(false);
});
test('workspace billing includes its renewal cycle but never another client workspace',()=>{
  expect(billingWorkspaceMatches({id:'growth'},'growth')).toBe(true);
  expect(billingWorkspaceMatches({id:'cycle',parent_order_id:'growth'},'growth')).toBe(true);
  expect(billingWorkspaceMatches({id:'other',parent_order_id:'different'},'growth')).toBe(false);
});
test("a payment retry keeps current paid access but an unpaid subscription does not", () => {
  expect(subscriptionAccess({ status: "past_due", current_period_end: 200 }, 100)).toBe(true);
  expect(subscriptionAccess({ status: "unpaid", current_period_end: 200 }, 100)).toBe(false);
});
test("invoice email requires a paid invoice belonging to the owned Stripe customer", () => {
  expect(invoiceEmailEligible({ status: "paid", customer: "cus_owned" }, "cus_owned")).toBe(true);
  expect(invoiceEmailEligible({ status: "open", customer: "cus_owned" }, "cus_owned")).toBe(false);
  expect(invoiceEmailEligible({ status: "paid", customer: "cus_other" }, "cus_owned")).toBe(false);
});