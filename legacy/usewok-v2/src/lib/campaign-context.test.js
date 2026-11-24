import { expect, test } from "bun:test";
import { campaignProductionContext, productionInstructions } from "../../supabase/functions/_shared/campaign-context.js";
test('external agents receive the exclusive Cheaper Inference policy', () => {
  const policy=campaignProductionContext().inference_policy;
  expect(policy.provider).toBe('cheaper_inference'); expect(policy.fallback_allowed).toBe(false);
  expect(policy.applies_to).toEqual(['text','images','analysis','agents']);
});
test("production receives language, image opt-out and avoidance preferences", () => {
  const context = campaignProductionContext({ campaign: { language: "French", images_enabled: "no", visual_avoid: "stock photos", terminology: "Use API, not automation" }, avoid: ["unverified results"] });
  expect(context.preferences.language).toBe("French"); expect(context.preferences.images_enabled).toBe("no"); expect(context.preferences.visual_avoid).toBe("stock photos"); expect(context.brand.avoid).toEqual(["unverified results"]);
});
test("full instructions survive unchanged and acknowledgement is limited to one sentence", () => {
  const instructions = { free_instructions: "First rule.\nSecond rule.\n" + "Exact customer detail. ".repeat(200), competitors: ["A", "B"] };
  const context = campaignProductionContext({ campaign: { terminology: "firenum, lowercase" } }, instructions, { revision: 7 });
  expect(context.instructions).toEqual(instructions);
  expect(context.preferences.terminology).toBe("firenum, lowercase");
  expect(context.acknowledgement_max_sentences).toBe(1);
  expect(context.source.revision).toBe(7);
});
test("unsubmitted edits do not overwrite the submitted production snapshot", () => {
  expect(productionInstructions({ data: { tone: "Draft" }, submitted_data: { tone: "Approved" } })).toEqual({ tone: "Approved" });
});