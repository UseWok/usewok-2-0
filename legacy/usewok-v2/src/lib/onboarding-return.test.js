import { expect, test } from "bun:test";
import { restorePurchasePhase } from "./onboarding-return";
test("returning from Stripe to a saved purchase history entry restores pricing", () => {
  expect(restorePurchasePhase("results", "recommendation")).toBe("recommendation");
  expect(restorePurchasePhase("pricing", null)).toBe("recommendation");
});
test("Back to the real results entry does not reopen pricing", () => {
  expect(restorePurchasePhase("results", "results")).toBe("results");
});