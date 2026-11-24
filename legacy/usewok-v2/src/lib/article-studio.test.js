import { describe, expect, test } from "bun:test";
import { canPublish, imagesLackAlt, invalidLinks, readinessChecks, DESTINATIONS, SOCIAL_CHANNELS } from "./article-studio";

describe("imagesLackAlt", () => {
  test("counts images without alt text", () => {
    expect(imagesLackAlt("![chart](https://x.com/a.png) and ![](https://x.com/b.png)")).toBe(1);
    expect(imagesLackAlt("no images")).toBe(0);
  });
});

describe("invalidLinks", () => {
  test("flags malformed links and ignores anchors, paths and images", () => {
    expect(invalidLinks("[bad](notaurl) [ok](https://x.com) [path](/docs) [#](#top) ![img](notaurl)")).toBe(1);
  });
});

describe("readinessChecks", () => {
  const good = { content: "x".repeat(300) + " ![chart](https://x.com/a.png) [src](https://x.com)", status: "approved", version: 2, approved_version: 2, claims_reviewed: true };
  test("all checks pass for a complete approved article with a destination", () => {
    const checks = readinessChecks(good, { destinations: ["usewok_blog"] });
    expect(checks.every((c) => c.ok)).toBe(true);
    expect(canPublish(checks)).toBe(true);
  });
  test("missing approval is guidance only and never blocks", () => {
    const checks = readinessChecks({ ...good, status: "needs_review", approved_version: null }, { destinations: ["usewok_blog"] });
    expect(checks.find((c) => c.id === "approval").ok).toBe(false);
    expect(canPublish(checks)).toBe(true);
  });
  test("approval of an older version does not count for edited content", () => {
    const checks = readinessChecks({ ...good, status: "needs_review", version: 3, approved_version: 2 }, { destinations: ["usewok_blog"] });
    expect(checks.find((c) => c.id === "approval").ok).toBe(false);
  });
  test("unreviewed claims recommend but never block", () => {
    const checks = readinessChecks({ ...good, claims_reviewed: false }, { destinations: ["usewok_blog"] });
    expect(checks.find((c) => c.id === "claims").ok).toBe(false);
    expect(canPublish(checks)).toBe(true);
  });
  test("no destination blocks publishing", () => {
    expect(canPublish(readinessChecks(good, { destinations: [] }))).toBe(false);
  });
});

describe("destinations", () => {
  test("only UseWok Blog is connected; other platforms stay disabled", () => {
    expect(DESTINATIONS.find((d) => d.id === "usewok_blog").connected).toBe(true);
    for (const d of DESTINATIONS.filter((d) => d.id !== "usewok_blog")) expect(d.connected).toBe(false);
  });
  test("customer social selector exposes only X and LinkedIn", () => {
    expect(SOCIAL_CHANNELS.map((c) => c.id)).toEqual(["x", "linkedin"]);
  });
});
