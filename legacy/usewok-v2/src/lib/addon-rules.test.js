import { describe, expect, it } from "bun:test";
import { ADDONS_BY_PACK, DATAFAST_BY_PACK, packIncludesAddon } from "./addon-rules";

describe("addon entitlements", () => {
  it("gives All-in the YouTube video only — no DataFast", () => {
    expect(ADDONS_BY_PACK.allin).toEqual(["youtube_video"]);
    expect(DATAFAST_BY_PACK.allin).toBeUndefined();
    expect(packIncludesAddon("allin", "datafast")).toBe(false);
  });

  it("gives Bundle the video, Premium Launch and one DataFast Starter month", () => {
    expect(ADDONS_BY_PACK.bundle).toEqual(["youtube_video", "premium_launch", "datafast"]);
    expect(DATAFAST_BY_PACK.bundle.plan).toBe("Starter");
    expect(DATAFAST_BY_PACK.bundle.valueCents).toBe(900);
  });

  it("gives Growth no addons and no DataFast", () => {
    expect(ADDONS_BY_PACK.growth).toEqual([]);
    expect(DATAFAST_BY_PACK.growth).toBeUndefined();
    expect(packIncludesAddon("growth", "datafast")).toBe(false);
  });
});
