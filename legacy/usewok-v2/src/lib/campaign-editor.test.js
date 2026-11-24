import { expect, test } from "bun:test";
import { competitorEntry } from "./campaign-editor.js";

test("a competitor without a URL is refused", () => {
  expect(competitorEntry("notion")).toBeNull();
  expect(competitorEntry("")).toBeNull();
});

test("a valid URL stores hostname without www and its favicon", () => {
  expect(competitorEntry("https://www.notion.so/pricing")).toEqual({ url: "https://www.notion.so/pricing", name: "notion.so", logo: "https://www.google.com/s2/favicons?domain=www.notion.so&sz=64" });
});
