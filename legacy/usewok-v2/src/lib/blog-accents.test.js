import { describe, expect, test } from "bun:test";
import { blogAccent, blogAccents, blogThemeCss, blogTokens, onAccent } from "../../supabase/functions/_shared/blog-themes.js";
import { blogAppearance, blogCustomCss } from "../../supabase/functions/_shared/blog-custom.js";

describe("hosted blog accent colours", () => {
  test("Poster offers only its own tones: orange first, then ink", () => {
    expect(blogAccents("poster")).toEqual(["#e4572e", "#111111"]);
  });
  test("Sunset offers its warm tones, never its page background", () => {
    expect(blogAccents("sunset")).toEqual(["#e46a3c", "#3a1f1a", "#f08a5d"]);
    expect(blogAccents("sunset")).not.toContain("#fff1ea");
  });
  test("a colour from another look falls back to the look's own accent", () => {
    expect(blogAccent("swiss", "#e4572e")).toBe("#d0021b");
    expect(blogAccent("swiss", "#111111")).toBe("#111111");
  });
  test("the chosen accent fills the public page buttons with readable text", () => {
    const css = blogThemeCss("poster", "#111111");
    expect(css).toContain("--uwb-accent:#111111;--uwb-on:#ffffff");
    expect(css).toMatch(/\.uwb-btn\{[^}]*background:var\(--uwb-accent\);color:var\(--uwb-on\)/);
    expect(onAccent("#fafafa")).toBe("#0a0a0a");
    expect(onAccent("#e8891c")).toBe("#0a0a0a");
  });
});

describe("blog appearance (Auto / Light / Dark)", () => {
  test("every look has its own heading typeface", () => {
    const heads = ["mailcheap", "broadsheet", "garden", "midnight", "poster", "swiss", "typewriter", "sunset"].map(id => blogTokens(id, "light").head);
    expect(new Set(heads).size).toBe(8);
  });
  test("every look has a distinct dark face with light text on a dark page", () => {
    for (const id of ["mailcheap", "broadsheet", "garden", "poster", "swiss", "typewriter", "sunset"]) {
      const light = blogTokens(id, "light"), dark = blogTokens(id, "dark");
      expect(dark.bg).not.toBe(light.bg);
      expect(onAccent(dark.bg)).toBe("#ffffff");
      expect(onAccent(dark.ink)).toBe("#0a0a0a");
      expect(onAccent(light.bg)).toBe("#0a0a0a");
    }
  });
  test("light forces light tokens, dark forces dark tokens, auto adds the reader's dark scheme", () => {
    expect(blogThemeCss("garden", null, "light")).toContain("--uwb-bg:#f1f5ee");
    expect(blogThemeCss("garden", null, "light")).not.toContain("prefers-color-scheme:dark");
    expect(blogThemeCss("garden", null, "dark")).toContain("--uwb-bg:#0f1f17");
    expect(blogThemeCss("garden", null, "auto")).toMatch(/--uwb-bg:#f1f5ee.*@media \(prefers-color-scheme:dark\)\{:root\{[^}]*--uwb-bg:#0f1f17/);
  });
  test("Midnight opens black, but an explicit Light is a real light page (owner, Nov 13)", () => {
    expect(blogAppearance(null, "midnight")).toBe("dark");
    expect(blogTokens("midnight", "dark").bg).toBe("#0a0a0a");
    expect(blogTokens("midnight", "light").bg).toBe("#ffffff");
  });
  test("a blog without a saved choice stays light; the saved choice is read per look", () => {
    expect(blogAppearance(null, "garden")).toBe("light");
    expect(blogAppearance({ theme: "garden", appearance: "dark" }, "garden")).toBe("dark");
    expect(blogAppearance({ theme: "garden", appearance: "dark" }, "sunset")).toBe("light");
  });
  test("an unchanged saved palette adds no colour overrides", () => {
    const custom = { theme: "garden", appearance: "light", light: { page: "#f1f5ee", text: "#1f3b2c", accent: "#3f7a52" } };
    expect(blogCustomCss(custom, "garden")).not.toContain("--uwb-bg");
  });
});
