import { expect, test } from "bun:test";
import { AUTHORITY_CAMPAIGN } from "./authority-campaign";

test("Authority remains $49 per monthly campaign", () => {
  expect(AUTHORITY_CAMPAIGN.price).toBe(49);
});
for (const [type, quantity] of Object.entries({ youtube_video: 1, editorial_article: 1, buyer_placement: 1, campaign_visual: 1, youtube_short: 3, linkedin_post: 2, monthly_report: 1 })) {
  test(`monthly Authority includes ${quantity} ${type}`, () => {
    expect(AUTHORITY_CAMPAIGN.items.find((item) => item.type === type)?.quantity).toBe(quantity);
  });
}
test("social distribution includes one X post in addition to two LinkedIn posts", () => {
  const social = AUTHORITY_CAMPAIGN.items.find((item) => item.type === "linkedin_post");
  expect(social?.additionalType).toBe("x_post");
  expect(social?.additionalQuantity).toBe(1);
});