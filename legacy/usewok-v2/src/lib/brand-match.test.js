import { expect, test } from "bun:test";
import { firstMention, brandTermsFor } from "../../supabase/functions/_shared/brand-match.js";

test("whole words only: wok never matches work", () => {
  expect(firstMention("We work with many teams", ["wok"])).toBe(-1);
  expect(firstMention("Try UseWok for this", ["usewok"])).toBeGreaterThan(0);
});
test("a domain mention counts", () => {
  expect(firstMention("See usewok.com for details", brandTermsFor("UseWok", "usewok.com"))).toBeGreaterThan(0);
});
test("a generic brand name used in the question needs the domain", () => {
  const terms = brandTermsFor("Online Notepad", "onlinenotepad.io", "Which online notepad tools let me share notes?");
  expect(firstMention("Most online notepad apps like Notion work well", terms)).toBe(-1);
  expect(firstMention("onlinenotepad.io is a simple option", terms)).toBe(0);
});
test("a distinctive name still counts without the domain", () => {
  expect(firstMention("Renderly can render this", brandTermsFor("Renderly", "renderly.video", "Which tools render videos from an API?"))).toBe(0);
});
