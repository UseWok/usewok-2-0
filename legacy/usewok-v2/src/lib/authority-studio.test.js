import { test, expect } from "bun:test";
import { CUSTOMIZER_GROUPS, customizerComplete, customizerSummary } from "./authority-studio";
import { firstPublished } from "./first-publish";
import { AUTHORITY_CAMPAIGN } from "./authority-campaign";

test("visual title has no leading quantity", () => {
  expect(AUTHORITY_CAMPAIGN.items.find((i) => i.type === "campaign_visual").title).toBe("High-Quality Campaign Visual");
});
test("customizer has four visual groups with real options and no score", () => {
  expect(CUSTOMIZER_GROUPS.map((g) => g.key)).toEqual(["video", "guide", "tone", "audience"]);
  for (const g of CUSTOMIZER_GROUPS) expect(g.options.length).toBeGreaterThanOrEqual(4);
  expect(customizerComplete({})).toBe(false);
  expect(customizerComplete({ video: "a", guide: "b", tone: "c", audience: "d" })).toBe(true);
  expect(customizerSummary({ video: "a", audience: "d" }).map((x) => x.key)).toEqual(["video", "audience"]);
});
test("celebrations require a real published link", () => {
  const rows = [
    { type: "editorial_article", category: "editorial", status: "planned", public_url: "https://a.com" },
    { type: "linkedin_post", category: "social", status: "published", public_url: null },
    { type: "youtube_video", status: "live", public_url: "https://youtube.com/watch?v=1" },
  ];
  expect(firstPublished(rows).map((x) => x.kind)).toEqual(["youtube"]);
});
