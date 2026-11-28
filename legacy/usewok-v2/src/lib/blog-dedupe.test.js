import { describe, expect, test } from "bun:test";
import { planDuplicates, planSlugCleanups, stripRandomSuffix, freeSlug, postUrl } from "../../supabase/functions/_shared/blog-dedupe.js";
import { normalizeEmbeds } from "../../supabase/functions/_shared/article-embeds.js";

const post = (id, slug, extra = {}) => ({ id, slug, title: "CardJar on Wear OS", status: "published", published_at: `2026-10-${10 + id}T00:00:00Z`, updated_at: `2026-10-${10 + id}T00:00:00Z`, publications: null, ...extra });

describe("duplicate articles", () => {
  test("without an indexed copy, the newest published version is kept and older ones are removed", () => {
    const [plan] = planDuplicates([post(1, "a-mv2mbg6p"), post(2, "a-mv2rlk8z", { status: "draft" }), post(3, "a-mv6i1ymp")], new Map());
    expect(plan.keeper.id).toBe(3);
    expect(plan.remove.map((p) => p.id).sort()).toEqual([1, 2]);
  });
  test("an already indexed older copy keeps its address and the newer text", () => {
    const old = post(1, "a-mv2mbg6p", { status: "draft" });
    const index = new Map([[postUrl(old), { indexed: false, impressions: 3 }]]);
    const [plan] = planDuplicates([old, post(3, "a-mv6i1ymp")], index);
    expect(plan.keeper.id).toBe(1);
    expect(plan.source.id).toBe(3);
    expect(plan.publish).toBe(true);
    expect(plan.remove.map((p) => p.id)).toEqual([3]);
  });
  test("importer copies on read.usewok.com are never merged", () => {
    expect(planDuplicates([post(1, "a"), post(2, "b", { publications: { subdomain: "read", active: true } })], new Map())).toEqual([]);
  });
});

describe("clean addresses", () => {
  test("random endings are removed", () => {
    expect(stripRandomSuffix("cardjar-on-wear-os-mv6i1ymp")).toBe("cardjar-on-wear-os");
    expect(stripRandomSuffix("best-tools-2026")).toBe("best-tools-2026");
    expect(freeSlug("CardJar on Wear OS", ["cardjar-on-wear-os"])).toBe("cardjar-on-wear-os-2");
  });
  test("only addresses Google checked and does not know are renamed", () => {
    const p = post(1, "cardjar-on-wear-os-mv6i1ymp");
    const url = postUrl(p);
    expect(planSlugCleanups([p], new Map(), [], new Set())).toEqual([]);
    expect(planSlugCleanups([p], new Map([[url, { indexed: true, impressions: 0 }]]), [], new Set([url]))).toEqual([]);
    expect(planSlugCleanups([p], new Map(), [], new Set([url]))[0].to).toBe("cardjar-on-wear-os");
  });
});

describe("article widgets", () => {
  test("a multi-line widget becomes one safe embed block", () => {
    const out = normalizeEmbeds(`Intro\n<!-- Humanly -->\n<a\n  href="https://thehumanlyapp.com/video/x"\n  onclick="steal()"\n  style="display:inline-flex;color:#fff"\n>\n  <img alt="" width="20" src="https://thehumanlyapp.com/i.webp">\n  <span>Watch on Humanly</span>\n</a>\nAfter`);
    expect(out).toContain('<div class="uw-embed"><a href="https://thehumanlyapp.com/video/x" style="display:inline-flex;color:#fff"><img');
    expect(out).not.toContain("onclick");
    expect(out).toContain("\n\nAfter");
  });
});

test("widgets are normalized only once and never become the cover", async () => {
  const { withoutEmbeds } = await import("../../supabase/functions/_shared/article-embeds.js");
  const raw = `<a href="https://x.com/v" style="color:#fff">\n<img src="https://x.com/i.webp">\n<span>Watch</span>\n</a>`;
  const once = normalizeEmbeds(raw);
  expect(normalizeEmbeds(once)).toBe(once);
  expect(withoutEmbeds(raw)).not.toContain("<img");
});
