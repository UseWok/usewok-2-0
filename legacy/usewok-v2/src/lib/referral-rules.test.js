import { expect, test } from "bun:test";
import { referralCodeBase, referralPayoutEligible, REFERRAL_PAYOUT_MINIMUM_CENTS } from "./referral-rules.js";

test("referral minimum is $50 and rejects amounts below $50", () => {
  expect(REFERRAL_PAYOUT_MINIMUM_CENTS).toBe(5000);
  expect(referralPayoutEligible(4999)).toBe(false);
  expect(referralPayoutEligible(5000)).toBe(true);
  expect(referralPayoutEligible(10000)).toBe(true);
});

test("personal referral links use the account name", () => {
  expect(referralCodeBase("Antoine Valton")).toBe("antoine-valton");
  expect(referralCodeBase("Élodie Dupré")).toBe("elodie-dupre");
});

test("personal links strip URL control characters and respect the length limit", () => {
  expect(referralCodeBase("  Alice ?via=other  ")).toBe("alice-via-other");
  expect(referralCodeBase("A".repeat(80))).toHaveLength(40);
  expect(referralCodeBase("")).toBe("member");
});