import { describe, expect, test } from "bun:test";
import { BLOG_HOSTS, blogSlugFrom, hostSnippet, isOwnDomain } from "./blog-hosting";
import { BLOG_THEME_IDS } from "../../supabase/functions/_shared/blog-themes.js";

const cfg = { origin: "https://example.supabase.co/functions/v1/client-blog", base: "https://acme.com/blog", key: "tok123" };

describe("blog hosting", () => {
  test("the eight looks are exactly the requested gallery", () => {
    expect(BLOG_THEME_IDS).toEqual(["mailcheap", "broadsheet", "garden", "midnight", "poster", "swiss", "typewriter", "sunset"]);
  });
  test("host picker offers Cloudflare Worker, Vercel, Next.js, Netlify and nginx", () => {
    expect(BLOG_HOSTS.map(h => h.label)).toEqual(["Cloudflare Worker", "Vercel", "Next.js", "Netlify", "nginx"]);
  });
  test("only non-usewok addresses count as an own domain", () => {
    expect(isOwnDomain("https://acme.usewok.com")).toBe(false);
    expect(isOwnDomain("https://acme.com/blog")).toBe(true);
  });
  test("address slug comes from the brand name without random suffixes", () => {
    expect(blogSlugFrom("Online Notepad")).toBe("online-notepad");
  });
  test("every recipe forwards to this blog with its key", () => {
    for (const h of BLOG_HOSTS) {
      const code = hostSnippet(h.id, cfg);
      expect(code).toContain("tok123");
      expect(code).toContain("client-blog");
    }
    expect(hostSnippet("cloudflare", cfg)).toContain("const PREFIX = '/blog'");
  });
});
