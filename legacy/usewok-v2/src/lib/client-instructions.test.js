import { test, expect } from "bun:test";
import { INSTRUCTION_FIELDS, instructionDefaults, instructionDraftKey, readInstructionDraft, validateInstructions } from "./client-instructions.js";

test("collects the company specifics from the premium brief, including the YouTube video brief", () => {
  expect(INSTRUCTION_FIELDS.map((f) => f.key)).toEqual(["company_name", "website_url", "markets", "audience", "features", "advantages", "competitors", "keywords", "topics", "avoid", "additional", "youtube_brief"]);
});
test("optional specifics can be skipped and submitted later", () => {
  const result = validateInstructions({ company_name: "UseWok", website_url: "usewok.com" }, true);
  expect(result.error).toBeUndefined();
  expect(result.data.website_url).toBe("https://usewok.com/");
  expect(result.data.topics).toBe("");
});
test("incomplete drafts remain valid but cannot be submitted as complete", () => {
  expect(validateInstructions({ company_name: "" }).error).toBeUndefined();
  expect(validateInstructions({ company_name: "" }, true).field).toBe("company_name");
});
test("official website never accepts script URLs", () => {
  expect(validateInstructions({ company_name: "UseWok", website_url: "javascript:alert(1)" }, true).field).toBe("website_url");
});
test("closing or reloading restores the same user's campaign draft", () => {
  const data = instructionDefaults(null);
  data.additional = "Keep these production instructions";
  const values = new Map([[instructionDraftKey("customer-a", "campaign-a"), JSON.stringify({ data, revision: 2 })]]);
  const storage = { getItem: (k) => values.get(k) };
  expect(readInstructionDraft(storage, "customer-a", "campaign-a").data.additional).toBe("Keep these production instructions");
});
test("one customer's draft never crosses into another customer or campaign", () => {
  const values = new Map([[instructionDraftKey("customer-a", "campaign-a"), JSON.stringify({ data: instructionDefaults(null) })]]);
  const storage = { getItem: (k) => values.get(k) };
  expect(readInstructionDraft(storage, "customer-b", "campaign-a")).toBeNull();
  expect(readInstructionDraft(storage, "customer-a", "campaign-b")).toBeNull();
});