import { describe, expect, it } from "vitest";
import { blogCustomCss, blogCustomDefaults, normalizeBlogCustom } from "../../supabase/functions/_shared/blog-custom.js";

describe("blog customisation", () => {
  it("adds nothing when the values equal the look", () => {
    expect(blogCustomCss(blogCustomDefaults("garden"), "garden")).toBe("");
  });
  it("ignores values saved for another look", () => {
    expect(normalizeBlogCustom({ ...blogCustomDefaults("garden"), corners: "none" }, "swiss")).toBeNull();
  });
  it("applies a chosen accent, round corners and centred alignment", () => {
    const css = blogCustomCss({ ...blogCustomDefaults("mailcheap"), light: { page: "#fafafa", text: "#0a0a0a", accent: "#ff0000" }, corners: "none", align: "center" }, "mailcheap");
    expect(css).toContain("--uwb-accent:#ff0000;--uwb-on:#0a0a0a");
    expect(css).toContain("border-radius:0px");
    expect(css).toContain(".uwb-hero__in{text-align:center}");
  });
  it("Auto puts the dark palette behind the reader's dark scheme; older saves without a choice count as Auto", () => {
    const dark = { page: "#111111", text: "#eeeeee", accent: "#eeeeee" };
    expect(blogCustomCss({ ...blogCustomDefaults("mailcheap"), appearance: "auto", dark }, "mailcheap")).toMatch(/^@media \(prefers-color-scheme:dark\)\{:root\{--uwb-bg:#111111/);
    const { appearance, ...older } = blogCustomDefaults("mailcheap");
    expect(blogCustomCss({ ...older, dark }, "mailcheap")).toMatch(/^@media \(prefers-color-scheme:dark\)/);
  });
  it("Light never applies the dark palette; Dark applies it without a media query", () => {
    const dark = { page: "#111111", text: "#eeeeee", accent: "#eeeeee" };
    expect(blogCustomCss({ ...blogCustomDefaults("mailcheap"), appearance: "light", dark }, "mailcheap")).toBe("");
    expect(blogCustomCss({ ...blogCustomDefaults("mailcheap"), appearance: "dark", dark }, "mailcheap")).toMatch(/^:root\{--uwb-bg:#111111/);
  });
});
