import { test, expect } from "vitest";
import { usesAiOverview } from "@/lib/ai-overview-rollout";

const now = Date.parse("2026-11-06T00:00:00Z");
test("current clients keep the previous Overview until their pack is finished", () => {
  expect(usesAiOverview({ purchased_at: "2026-10-20T00:00:00Z", ends_at: "2026-11-20T00:00:00Z", fulfillment_status: "active" }, false, now)).toBe(false);
});
test("finished packs and new purchases get the AI visibility Overview", () => {
  expect(usesAiOverview({ purchased_at: "2026-10-20T00:00:00Z", fulfillment_status: "completed" }, false, now)).toBe(true);
  expect(usesAiOverview({ purchased_at: "2026-10-20T00:00:00Z", ends_at: "2026-11-01T00:00:00Z" }, false, now)).toBe(true);
  expect(usesAiOverview({ purchased_at: "2026-11-05T17:00:00Z" }, false, now)).toBe(true);
});
test("demo accounts always see the AI visibility Overview", () => {
  expect(usesAiOverview({ purchased_at: "2026-10-20T00:00:00Z", ends_at: "2026-11-20T00:00:00Z" }, true, now)).toBe(true);
});
