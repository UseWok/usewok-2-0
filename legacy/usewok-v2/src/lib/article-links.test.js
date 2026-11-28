import { expect, test } from "bun:test";
import { articleLinkMode, articleLinkRel, qualifyArticleHtml, publicArticleIssues } from "../../supabase/functions/_shared/article-links.js";

test("paid client articles cannot downgrade sponsored links", () => {
  expect(articleLinkMode({ publication_id: "client" })).toBe("sponsored");
  expect(articleLinkMode({ publication_id: "client", link_mode: "dofollow" })).toBe("sponsored");
  expect(articleLinkMode({ link_mode: "dofollow", sponsored_domains: ["client.com"] })).toBe("sponsored");
});
test("UseWok editorial articles and read copies keep their ordinary links", () => {
  expect(articleLinkMode({ title: "UseWok", link_mode: "dofollow" })).toBe("dofollow");
  expect(articleLinkMode({ publication_id: "reader", publications: { subdomain: "read" } })).toBe("dofollow");
});
test("client outbound links become sponsored without nofollow", () => {
  expect(articleLinkRel("https://client.com/a", "sponsored")).toBe("sponsored noopener noreferrer");
});
test("UseWok and internal article links are never sponsored", () => {
  for (const href of ["/blog/a", "https://usewok.com/blog/a", "https://nanofile.usewok.com/a", "#a"]) {
    expect(articleLinkRel(href, "sponsored")).toBe("noopener noreferrer");
  }
});
test("editorial sources remain ordinary on domain-scoped client articles", () => {
  expect(articleLinkRel("https://docs.client.com/a", "sponsored", undefined, ["client.com"])).toBe("sponsored noopener noreferrer");
  expect(articleLinkRel("https://google.com/a", "sponsored", undefined, ["client.com"])).toBe("noopener noreferrer");
  expect(articleLinkRel("https://client.com.attacker.test", "sponsored", undefined, ["client.com"])).toBe("noopener noreferrer");
});
test("public introduction keeps href and replaces unnecessary nofollow", () => {
  const result = qualifyArticleHtml('<a href="https://client.com" rel="nofollow">Client</a>', "sponsored");
  expect(result).toContain('href="https://client.com"');
  expect(result).toContain('rel="sponsored noopener noreferrer"');
  expect(result).not.toContain("nofollow");
});
test("future publications identify empty bodies and unsafe executable markup", () => {
  expect(publicArticleIssues({ title: "Article", slug: "article", content: "" })).toContain("empty_article_body");
  expect(publicArticleIssues({ title: "Article", slug: "article", content: '<script>alert(1)</script>' })).toContain("unsafe_article_markup");
  expect(publicArticleIssues({ title: "Article", slug: "article", content: "[Client](https://client.com)" })).toEqual([]);
  expect(publicArticleIssues({ title: "Article", slug: "article", content: '<script type="application/ld+json">{"@type":"Article"}</script>Text' })).toEqual([]);
});