import { test, expect } from "bun:test";
import { ESSENTIAL_QUESTIONS, persistPersonalization, readVariation, previewSpec, personalizationProgress, campaignFormats, makePrimaryImagery } from "./campaign-personalization";

const storage = () => { const entries = new Map(); return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) }; };
test("locked personalization never changes the launched campaign", async () => {
  let liveWrites = 0;
  const local = storage();
  const data = { campaign: { ambiance: "bold" } };
  expect(await persistPersonalization({ locked: true, storage: local, userId: "owner", orderId: "order", data, patch: data, saveLive: () => { liveWrites++; return true; } })).toBe(true);
  expect(liveWrites).toBe(0);
  expect(readVariation(local, "owner", "order")).toEqual(data);
});
test("variations stay separate for each account and website", async () => {
  const local = storage();
  await persistPersonalization({ locked: true, storage: local, userId: "one", orderId: "site-a", data: { campaign: { tone: "Calm" } } });
  expect(readVariation(local, "two", "site-a")).toBeNull();
  expect(readVariation(local, "one", "site-b")).toBeNull();
});
test("editable choices save through the existing owned brief operation", async () => {
  let received;
  const patch = { campaign: { imagery: ["diagrams"] } };
  expect(await persistPersonalization({ locked: false, userId: "owner", orderId: "order", patch, saveLive: async (value) => { received = value; return true; } })).toBe(true);
  expect(received).toEqual(patch);
});
test("the fictional preview changes with image, voice, depth, angles and focus choices", () => {
  const choice = { ambiance: "premium", imagery: ["diagrams", "typographic"], tone: "Calm", length: "In-depth · 2,500 words", angles: ["Comparisons"], cta: "Clear demo invite", priority: "Communities" };
  expect(previewSpec(choice)).toEqual({ ambiance: "premium", imagery: ["diagrams", "typographic"], voice: "calm", depth: 3, angles: ["Comparisons"], cta: "Clear demo invite", priority: "Communities" });
  expect(previewSpec({}).depth).toBe(2);
  expect(previewSpec({ length: "Short · 800 words" }).depth).toBe(1);
});
test("personalization counts choices rather than production progress", () => {
  expect(personalizationProgress({ imagery: [], angles: [] }).percent).toBe(0);
  expect(personalizationProgress({ ambiance: "minimal", goal: "More demos" }).count).toBe(2);
  expect(personalizationProgress({ imagery: ["photo"], cadence_articles: 2, priority: "Social" }).count).toBe(0);
  expect(personalizationProgress({}).total).toBe(4);
});
test("Campaign contains at most four questions", () => { expect(ESSENTIAL_QUESTIONS.length).toBe(4); });
test("each Campaign question contains at most three visual choices", () => { for (const q of ESSENTIAL_QUESTIONS) expect(q.options.length).toBe(3); });
test("Growth does not include video or homepage customization", () => expect(campaignFormats("growth")).toEqual(["article", "social"]));
test("All-in adds video but not homepage customization", () => expect(campaignFormats("allin")).toEqual(["article", "social", "video"]));
test("Bundle adds video and homepage customization", () => expect(campaignFormats("bundle")).toEqual(["article", "social", "video", "homepage"]));
test("choosing a primary image preserves the other selected image directions", () => {
  expect(makePrimaryImagery(["photo", "diagrams", "screenshots"], "diagrams")).toEqual(["diagrams", "photo", "screenshots"]);
  expect(makePrimaryImagery(["photo"], "diagrams")).toEqual(["photo"]);
});