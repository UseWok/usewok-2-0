import { expect, test } from "bun:test";
import { PRICING_SELECTION_KEY, VISIBILITY_EXTRAS, readPricingSelection, savePricingSelection, visibilityQuote } from "./visibility-pricing.js";

test("Growth alone is $89 with no discount", () => {
  expect(visibilityQuote([])).toMatchObject({ total: 89, discount: 0 });
});
test("Growth with $29 backlinks is $118 with no discount", () => {
  expect(visibilityQuote(["authority"])).toMatchObject({ total: 118, discount: 0 });
});
test("Growth with $49 YouTube is $138 with no discount", () => {
  expect(visibilityQuote(["youtube"])).toMatchObject({ total: 138, discount: 0 });
});
test("both extras apply $20 off exactly once for a $147 total", () => {
  expect(visibilityQuote(["authority", "youtube", "authority"])).toMatchObject({ originalTotal: 167, discount: 20, total: 147 });
});
test("social posts are not sold as a third extra", () => {
  expect(VISIBILITY_EXTRAS.map((extra) => extra.id)).toEqual(["authority", "youtube"]);
  expect(visibilityQuote(["social"])).toMatchObject({ total: 89, chosen: [] });
});
test("a fresh visitor has no preselected extras", () => {
  expect(readPricingSelection({ getItem: () => null })).toEqual([]);
});
test("landing choices survive into onboarding, without unknown or duplicate extras", () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) };
  savePricingSelection(storage, ["youtube", "authority", "social", "authority"]);
  expect(values.has(PRICING_SELECTION_KEY)).toBe(true);
  expect(readPricingSelection(storage)).toEqual(["authority", "youtube"]);
});