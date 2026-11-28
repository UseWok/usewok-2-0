import { describe, expect, it } from "vitest";
import { cleanBody, isLive, permanentImage, slugify } from "@/lib/editorial.server";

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

describe("article images stay reachable", () => {
  const PERMANENT = "/media/89508ed0-6a4c-46ae-9752-2fb9dcd7d29b.png";
  const EXPIRED = "https://lovable.dev/cdn-cgi/image/width=1200,X-Goog-Expires=3599/cover.png";

  it("drops an expiring external cover for the stored permanent copy", () => {
    expect(permanentImage({ cover: EXPIRED, thumb: PERMANENT })).toBe(PERMANENT);
  });
  it("keeps a permanent cover even when the thumb is older", () => {
    expect(permanentImage({ cover: PERMANENT, thumb: "/uw-blog-media/old-path" })).toBe(PERMANENT);
  });
  it("uses the permanent thumb when no cover was chosen", () => {
    expect(permanentImage({ cover: "", thumb: PERMANENT })).toBe(PERMANENT);
  });
  it("keeps the stored value when no permanent copy exists, so the page shows its own fallback", () => {
    expect(permanentImage({ cover: "/uw-blog-media/monodesk-invoicing", thumb: "/uw-blog-media/monodesk-invoicing" }))
      .toBe("/uw-blog-media/monodesk-invoicing");
    expect(permanentImage({ cover: "", thumb: "" })).toBe("");
  });
});
