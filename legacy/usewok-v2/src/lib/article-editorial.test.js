import { expect, test } from "bun:test";
import { separateProductionFields, duplicateTopics } from "../../supabase/functions/_shared/article-editorial.js";
import { publicArticleIssues } from "../../supabase/functions/_shared/article-links.js";
for (const title of ["Sans titre", "Article 17", "Slot 12"]) {
  test(`publication rejects ${title}`, () => {
    expect(publicArticleIssues({ title, slug: "test", content: "Real article content." })).toContain("placeholder_title");
  });
}
test("production instructions in public prose are blocked", () => {
  expect(publicArticleIssues({ title: "Real guide", slug: "guide", content: "**SEO title:** Hidden instruction" })).toContain("internal_production_text");
  expect(publicArticleIssues({ title: "Real guide", slug: "guide", content: "A guide to SEO title improvements." })).toEqual([]);
});
test("labelled metadata is separated without changing factual prose or links", () => {
  const separated = separateProductionFields({ content: '# Article 12/18 — Real guide\n\n> 🔎 **SEO title:** Search guide\n**Meta description:** An accurate description.\n**Slug:** guide\n\n## Direct answer\n[Evidence](https://example.org) remains.' });
  expect(separated.metadata).toEqual({ meta_title: "Search guide", meta_description: "An accurate description." });
  expect(separated.content).toBe('# Real guide\n\n\n## Direct answer\n[Evidence](https://example.org) remains.');
  expect(separated.instructions).toContain("SEO title");
});
test("already covered topics are signalled only in the same publication", () => {
  const post = { id: "a", publication_id: null, title: "Guide to SaaS product visibility" };
  expect(duplicateTopics(post, [{ ...post, id: "b" }, { ...post, id: "a" }, { ...post, id: "c", publication_id: "client" }]).map(row => row.id)).toEqual(["b"]);
});
test("internal introductions are archived separately, never used as public excerpts", () => {
  const separated = separateProductionFields({ content: "## Real article\nEvidence remains.", intro: "Internal SEO/GEO metadata — do not copy into the published article.\nSEO title: Test", excerpt: "Ordinary summary" });
  expect(separated.intro).toBeNull();
  expect(separated.excerpt).toBe("Ordinary summary");
  expect(separated.instructions).toContain("Internal introduction");
});