import { describe, expect, test } from "bun:test";
import { DEFAULT_OVERVIEW_PREFS, normalizeOverviewPrefs, accentValue, ACCENTS } from "./overview-prefs";

describe("normalizeOverviewPrefs", () => {
  test("defaults: graphite accent and line chart", () => {
    expect(normalizeOverviewPrefs(null)).toEqual(DEFAULT_OVERVIEW_PREFS);
    expect(normalizeOverviewPrefs({})).toEqual(DEFAULT_OVERVIEW_PREFS);
  });
  test("unknown accents fall back to graphite", () => {
    expect(normalizeOverviewPrefs({ accent: "neon-pink" }).accent).toBe("graphite");
  });
  test("valid preferences are preserved", () => {
    expect(normalizeOverviewPrefs({ accent: "sage", style: "bars" })).toEqual({ accent: "sage", style: "bars" });
  });
  test("every accent has a real color value", () => {
    for (const a of ACCENTS) expect(accentValue(a.id)).toBeTruthy();
  });
});
