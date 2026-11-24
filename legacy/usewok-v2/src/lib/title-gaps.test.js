import { expect, test } from "bun:test";
import { uncitedQuestions, keepGapTitles } from "../../supabase/functions/_shared/title-gaps.js";

const rows = [
  { prompt: "Q1", topic: "a", engine: "gpt", brand_named: false, competitors: ["X"] },
  { prompt: "Q1", topic: "a", engine: "gemini", brand_named: true, competitors: [] },
  { prompt: "Q2", topic: "b", engine: "gpt", brand_named: false, competitors: ["Y"] },
  { prompt: "Q2", topic: "b", engine: "gemini", brand_named: false, competitors: ["Y", "Z"] },
];
test("a question cited by any engine is not a gap", () => {
  expect(uncitedQuestions(rows).map((g) => g.prompt)).toEqual(["Q2"]);
});
test("never cited anywhere: every question is open", () => {
  expect(uncitedQuestions(rows.map((r) => ({ ...r, brand_named: false }))).length).toBe(2);
});
test("competitors named in the gap answers are kept", () => {
  expect(uncitedQuestions(rows)[0].competitors).toEqual(["Y", "Z"]);
});
test("titles without a real gap are dropped, max two per question", () => {
  const kept = keepGapTitles([{ title: "a", gap: 0 }, { title: "b", gap: 0 }, { title: "c", gap: 0 }, { title: "d", gap: 5 }, { title: "e" }], [{ prompt: "Q2" }]);
  expect(kept.map((k) => k.title)).toEqual(["a", "b"]);
});
