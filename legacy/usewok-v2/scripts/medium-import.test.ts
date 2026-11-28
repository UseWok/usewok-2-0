// Regression tests for the Medium import copy (read.usewok.com, RSS, static copies).
// Run: deno test --allow-read --allow-env --allow-net=registry.npmjs.org scripts/medium-import.test.ts
import { unified } from "npm:unified@11";
import remarkParse from "npm:remark-parse@11";
import remarkGfm from "npm:remark-gfm@4";
import remarkRehype from "npm:remark-rehype@11";
import rehypeRaw from "npm:rehype-raw@7";
import rehypeStringify from "npm:rehype-stringify@10";
import { importHtml, renderArticle, tableReport } from "../supabase/functions/_shared/article-document.ts";

const MD = { unified, remarkParse, remarkGfm, remarkRehype, rehypeRaw, rehypeStringify };
const medium = (content: string) => importHtml(renderArticle({ slug: "t", title: "Test", intro: "Intro text.", content }, MD), { headings: "semantic" });
function assert(cond: unknown, msg: string) { if (!cond) throw new Error(msg); }
function noBlanks(html: string) {
  assert(!/<table/i.test(html), "a <table> reached the import copy");
  assert(!/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/i.test(html), "empty paragraph left");
  assert(!/<\/h[34]>\s*(?:<br|<p>\s*<\/p>|\s)/i.test(html), "something empty after a heading");
  assert(!/>\s+</.test(html), "whitespace between blocks");
  assert(!/<br\s*\/?>\s*<br/i.test(html), "repeated <br>");
}

Deno.test("simple table becomes comparison cards", () => {
  const html = medium("## Tools\n\n| AI Tool | Price | Advantages |\n|---|---|---|\n| Tool A | Free | Easy to use |\n| Tool B | $19/month | Automation |\n| Tool C | $39/month | Analytics |\n\nAfter.");
  noBlanks(html);
  assert(html.includes("<p><strong>Tool A</strong></p><ul><li>Price: Free</li><li>Advantages: Easy to use</li></ul>"), "Tool A card");
  assert(html.includes("<li>Price: $19/month</li>") && html.includes("<li>Advantages: Analytics</li>"), "values kept");
  assert(html.indexOf("Tool A") < html.indexOf("Tool B") && html.indexOf("Tool B") < html.indexOf("Tool C"), "row order kept");
});

Deno.test("multiple tables in one article", () => {
  const html = medium("| A | B | C |\n|---|---|---|\n| x1 | 10% | 3 kg |\n\nMiddle.\n\n| K | V | W |\n|---|---|---|\n| y1 | 42 | 7.5 ms |");
  noBlanks(html);
  assert(html.includes("<li>B: 10%</li>") && html.includes("<li>C: 3 kg</li>") && html.includes("<li>W: 7.5 ms</li>"), "units and percentages kept");
});

Deno.test("prices and links inside cells survive", () => {
  const html = medium("| Plan | Price | Link |\n|---|---|---|\n| Pro | €29.99/mo | [Pricing](https://example.com/p) |");
  noBlanks(html);
  assert(/<li>Link: <a href="https:\/\/example.com\/p"[^>]*>Pricing<\/a><\/li>/.test(html), "link kept");
  assert(html.includes("€29.99/mo"), "price kept");
});

Deno.test("headings are directly followed by content, hierarchy kept", () => {
  const html = medium("## One\n\n\n\nText one.\n\n### Sub\n<p>&nbsp;</p>\n<p><br></p>\n\nText sub.\n\n## Two\n<br><br>\nText two.");
  noBlanks(html);
  assert(html.includes("<h3>One</h3><p>Text one.</p>"), "h2 → h3 then text");
  assert(html.includes("<h4>Sub</h4><p>Text sub.</p>"), "h3 → h4 then text");
});

Deno.test("long article: lists, quotes, images, 2-column comparison, complex table flagged", () => {
  const content = "## Intro\n\nPara.\n\n- a\n- b\n\n> Quote line one\n>\n> line two\n\n![Alt](https://img.example/x.png)\n\n| Term | Meaning |\n|---|---|\n| Kp | 0 to 9 |\n\n<table><tr><th colspan=\"2\">Merged</th></tr><tr><td>1</td><td>2</td></tr></table>";
  const html = medium(content);
  noBlanks(html);
  assert(html.includes("<ul><li>a</li><li>b</li></ul>"), "list kept");
  assert(/<blockquote>Quote line one<br>line two<\/blockquote>/.test(html), "quote kept");
  assert(html.includes('src="https://img.example/x.png"'), "image kept");
  assert(html.includes("<p><strong>Kp:</strong> 0 to 9</p>"), "2-column row compact");
  const report = tableReport(renderArticle({ slug: "t", title: "T", content }, MD));
  assert(report.tables === 2 && report.complex === 1, "complex table detected");
});

// ---- Heading spacing (semantic | compact | inline) ----
import { normalizeMediumHeadingSpacing } from "../supabase/functions/_shared/article-document.ts";
const SAMPLE = "## Best AI Tools\n\n<p>&nbsp;</p>\n<p>\u200b</p>\n<div></div><br><br>\n\nHere are the most useful [tools](https://x.example).\n\n| AI Tool | Price | Advantages |\n|---|---|---|\n| Tool A | Free | Easy |\n\n### Pricing\n\n| Tool | Cost | Note |\n|---|---|---|\n| B | $1 | ok |\n\n### FAQ\n\n- one\n- two";
const asMode = (headings: "semantic" | "compact" | "inline") =>
  importHtml(renderArticle({ slug: "t", title: "Title", content: SAMPLE }, MD), { headings, title: true });

Deno.test("semantic: headings kept, spacers removed, title untouched", () => {
  const html = asMode("semantic");
  noBlanks(html);
  assert(html.startsWith("<h3>Title</h3>"), "title kept as heading");
  assert(html.includes('<h3>Best AI Tools</h3><p>Here are the most useful <a href="https://x.example/"'), "heading directly followed by text");
  assert(!/\u200b|<div/.test(html), "invisible/empty blocks removed");
});

Deno.test("compact: body headings become bold paragraphs, cards unchanged", () => {
  const html = asMode("compact");
  noBlanks(html);
  assert(html.startsWith("<h3>Title</h3>"), "title never converted");
  assert(!/<h[34]>(?!Title)/.test(html), "no body heading left");
  assert(html.includes("<p><strong>Best AI Tools</strong></p><p>Here are"), "compact heading");
  assert(html.includes("<p><strong>Tool A</strong></p><ul><li>Price: Free</li><li>Advantages: Easy</li></ul>"), "card unchanged");
});

Deno.test("inline: heading joins first paragraph, never a card or list", () => {
  const html = asMode("inline");
  noBlanks(html);
  assert(html.includes("<p><strong>Best AI Tools</strong><br>Here are the most useful"), "inline merge");
  assert(html.includes("<p><strong>Pricing</strong></p><p><strong>B</strong></p><ul>"), "card not merged");
  assert(html.includes("<p><strong>FAQ</strong></p><ul><li>one</li>"), "list not merged");
});

Deno.test("cleaner is idempotent and keeps all text", () => {
  for (const m of ["semantic", "compact", "inline"] as const) {
    const once = asMode(m);
    const twice = normalizeMediumHeadingSpacing(once, { headings: m, title: true }); if (twice !== once) console.log(once + "\n" + twice); assert(twice === once, `${m} not idempotent`);
    for (const t of ["Best AI Tools", "most useful", "Tool A", "Free", "Pricing", "$1", "FAQ", "two"]) assert(once.includes(t), `${m} lost ${t}`);
  }
});

Deno.test("default is compact and intro sits under the title as a subtitle", () => {
  const html = importHtml(renderArticle({ slug: "t", title: "Title", intro: "<strong>Short</strong> intro.", content: SAMPLE }, MD), { title: true });
  assert(html.startsWith("<h3>Title</h3><h4>Short intro.</h4>"), "intro subtitle");
  assert(html.includes("<p><strong>Best AI Tools</strong></p>"), "compact by default");
});
