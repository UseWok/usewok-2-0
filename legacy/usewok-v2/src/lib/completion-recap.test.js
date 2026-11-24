import { expect, test } from "bun:test";
import { recapGroups } from "./completion-recap";
test("recap counts completed input only and never pads up to a promised pack quantity", () => {
  expect(recapGroups([{ type: "aeo_article", quantity: 8 }, { type: "seo_article", quantity: 10 }, { type: "directory_submission", quantity: 30 }, { type: "long_term_seo", quantity: 1 }])).toEqual([{ label: "AI / SEO articles", quantity: 18 }, { label: "Directory submissions", quantity: 30 }, { label: "Long-term SEO articles", quantity: 1 }]);
  expect(recapGroups([{ type: "aeo_article", quantity: 2 }])).toEqual([{ label: "AI / SEO articles", quantity: 2 }]);
});
test("recap omits zero and invalid quantities", () => {
  expect(recapGroups([{ type: "aeo_article", quantity: 0 }, { type: "backlink", quantity: -1 }, { type: "seo_article", quantity: 1.5 }])).toEqual([]);
});