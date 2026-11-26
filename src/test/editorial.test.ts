import { describe, expect, it } from "vitest";
import { cleanBody, isLive, slugify } from "@/lib/editorial.server";

describe("editorial rules", () => {
  it("keeps nofollow and new-tab links exactly as chosen", () => {
    const out = cleanBody('<p><a href="https://x.com" rel="nofollow" target="_blank">x</a></p>', false);
    expect(out).toContain('rel="nofollow noopener noreferrer"');
    expect(out).toContain('target="_blank"');
  });
  it("marks external links sponsored in sponsored articles", () => {
    expect(cleanBody('<a href="https://x.com">x</a>', true)).toContain('rel="sponsored"');
    expect(cleanBody('<a href="https://usewok.com/a">x</a>', true)).not.toContain("sponsored");
  });
  it("strips scripts and event handlers", () => {
    const out = cleanBody('<h2 onclick="x()">T</h2><script>alert(1)</script>', false);
    expect(out).toBe("<h2>T</h2>");
  });
  it("publishes scheduled articles only once their date has passed", () => {
    expect(isLive({ status: "scheduled", published_at: "2000-01-01T00:00:00Z" })).toBe(true);
    expect(isLive({ status: "scheduled", published_at: "2999-01-01T00:00:00Z" })).toBe(false);
    expect(isLive({ status: "draft", published_at: null })).toBe(false);
  });
  it("builds clean slugs", () => expect(slugify("Été : Guide SEO 2026!")).toBe("ete-guide-seo-2026"));
});
