import { normalizeEmbeds, withoutEmbeds } from "./article-embeds.js";
import { articleLinkMode, articleLinkRel, qualifyArticleHtml } from "./article-links.js";
// Dependency-free renderer that turns a blog_posts row into complete, static
// article HTML (title, intro, cover, body with images, links, emphasis, tables).
// Shared by the build-time prerender (vite.config.js) and the RSS feed, so any
// importer (Medium, Substack, Hashnode, RSS automations) receives the real
// article instead of the SPA shell. Markdown libraries are injected because the
// Deno runtime and Node build resolve packages differently.

export type ArticleRow = {
  slug: string;
  title: string;
  meta_title?: string | null;
  meta_description?: string | null;
  content_updated_at?: string | null;
  excerpt?: string | null;
  intro?: string | null;
  content?: string | null;
  cover_image_url?: string | null;
  cover_image_alt?: string | null;
  author?: string | null;
  category?: string | null;
  canonical_url?: string | null;
  robots?: string | null;
  publication_id?: string | null;
  link_mode?: string | null;
  sponsored_domains?: string[] | null;
  published_at?: string | null;
  updated_at?: string | null;
  publications?: { subdomain?: string | null; active?: boolean | null } | null;
};

export type MarkdownDeps = {
  // deno-lint-ignore no-explicit-any
  unified: any; remarkParse: any; remarkGfm: any; remarkRehype: any; rehypeRaw: any; rehypeStringify: any;
};

const SITE_ORIGIN = "https://usewok.com";

export function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function articleUrl(post: ArticleRow) {
  const sub = post.publications?.active ? post.publications.subdomain : null;
  if (sub) return `https://${sub}.usewok.com/${post.slug}`;
  const canonical = post.canonical_url || `${SITE_ORIGIN}/blog/${post.slug}`;
  return canonical.replace(/^https?:\/\/[^/]*\.lovable\.app(?=\/|$)/i, SITE_ORIGIN);
}

// ---- Same table repair the site uses (src/lib/fix-markdown-tables.js) ----
const SEP_CELL = /^:?-{1,}:?$/;
const GRID_LINE = /^\s*[+|\-=:─━┼┌┐└┘├┤┬┴╋═╪╞╡\s]+\s*$/;
function cellsOf(line: string) {
  let s = line.replace(/[│┃║]/g, "|").trim();
  if (!s.includes("|") && s.includes("\t")) s = s.split("\t").join("|");
  s = s.replace(/^\|/, "").replace(/\|$/, "");
  return s.split(/(?<!\\)\|/).map((c) => c.trim());
}
function isRow(line: string) {
  const s = line.replace(/[│┃║]/g, "|").trim();
  if (!s) return false;
  const pipes = (s.match(/(?<!\\)\|/g) || []).length;
  if (pipes >= 2 || (pipes === 1 && (s.startsWith("|") || s.endsWith("|")) && s.length > 2)) return true;
  return (s.match(/\t/g) || []).length >= 1 && s.split("\t").filter(Boolean).length >= 2;
}
function renderRows(rows: string[][]) {
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => [...r, ...Array(cols - r.length).fill("")];
  const line = (r: string[]) => `| ${pad(r).join(" | ")} |`;
  return [line(rows[0]), `| ${Array(cols).fill("---").join(" | ")} |`, ...rows.slice(1).map(line)].join("\n");
}
export function fixMarkdownTables(input: unknown) {
  let text = String(input ?? "");
  if (!text.includes("\n") && text.includes("\\n")) text = text.replace(/\\n/g, "\n");
  text = text.replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const out: string[] = [];
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    if (fence || !(isRow(l) || (GRID_LINE.test(l) && /[+┼─]/.test(l) && isRow(lines[i + 1] || "")))) {
      out.push(l);
      continue;
    }
    const block: string[] = [];
    let j = i;
    while (j < lines.length) {
      const cur = lines[j];
      if (isRow(cur) || (GRID_LINE.test(cur) && cur.trim())) { block.push(cur); j++; continue; }
      if (!cur.trim() && isRow(lines[j + 1] || "") && block.length) { j++; continue; }
      break;
    }
    const rows = block
      .filter((b) => !(GRID_LINE.test(b) && !/[A-Za-z0-9]/.test(b)))
      .map(cellsOf)
      .filter((r) => !r.every((c) => SEP_CELL.test(c) || c === ""));
    if (rows.length < 2) { out.push(...block); i = j - 1; continue; }
    if (out.length && out[out.length - 1].trim()) out.push("");
    out.push(renderRows(rows), "");
    i = j - 1;
  }
  return out.join("\n");
}

// ---- Cover helpers (mirror src/lib/blog.js) ----
const IMG_RE = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>|!\[[^\]]*\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/i;
export function coverOf(post: ArticleRow) {
  if (post.cover_image_url) return post.cover_image_url;
  const m = withoutEmbeds(post.content || "").match(IMG_RE);
  return (m && (m[1] || m[2])) || null;
}
function stripCover(body: string, cover: string | null) {
  if (!body || !cover) return body || "";
  const esc = cover.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const html = new RegExp(`(?:<figure\\b[^>]*>\\s*)?<img\\b[^>]*\\bsrc\\s*=\\s*["']${esc}["'][^>]*>(?:\\s*<figcaption[\\s\\S]*?</figcaption>)?(?:\\s*</figure>)?`, "i");
  const md = new RegExp(`!\\[[^\\]]*\\]\\(\\s*<?${esc}>?(?:\\s+"[^"]*")?\\s*\\)`, "i");
  return body.replace(html, "").replace(md, "");
}

// ---- Intro: same small subset as the site (p, strong, em, a) ----
function safeHref(value: string | null | undefined) {
  const href = String(value || "").trim();
  return /^(https?:|mailto:|\/|#)/i.test(href) ? href : null;
}
export function introHtml(value: unknown) {
  const input = String(value || "").trim();
  if (!input) return "";
  const html = input.replace(/<\/?([a-zA-Z0-9]+)\b([^>]*)>/g, (tag, rawName: string, attrs: string) => {
    const name = rawName.toLowerCase();
    const closing = tag.startsWith("</");
    if (name === "b") return closing ? "</strong>" : "<strong>";
    if (name === "i") return closing ? "</em>" : "<em>";
    if (name === "p" || name === "strong" || name === "em") return closing ? `</${name}>` : `<${name}>`;
    if (name === "br") return "<br>";
    if (name === "a") {
      if (closing) return "</a>";
      const href = safeHref(attrs.match(/href\s*=\s*["']([^"']*)["']/i)?.[1]);
      return href ? `<a href="${escapeHtml(href)}">` : "<a>";
    }
    return "";
  });
  return /<p\b/i.test(html) ? html : `<p>${html}</p>`;
}

// ---- Body: unified pipeline identical to the site's ArticleBody ----
// deno-lint-ignore no-explicit-any
type HNode = any;
function absolute(url: string, base: string) {
  try { return new URL(url, base).toString(); } catch { return url; }
}
function polishTree(base: string, post?: ArticleRow) {
  return () => (tree: HNode) => {
    const walk = (node: HNode) => {
      if (!node.children) return;
      node.children = node.children.flatMap((child: HNode) => {
        if (child.type !== "element") return [child];
        const tag = child.tagName;
        if (post && ["meta", "link", "title", "head"].includes(tag)) return [];
        if (["script", "style", "noscript", "form", "button", "input"].includes(tag)) return [];
        const props = child.properties || {};
        for (const key of Object.keys(props)) if (/^on/i.test(key)) delete props[key];
        if (tag === "h1") child.tagName = "h2";
        if (tag === "a") {
          const href = String(props.href || "");
          if (/^\s*javascript:/i.test(href)) delete props.href;
          else if (href) props.href = absolute(href, base);
          if (/^https?:/i.test(String(props.href || ""))) props.rel = post
            ? articleLinkRel(props.href, articleLinkMode(post), base, post.sponsored_domains || [])?.split(" ")
            : ["noopener", "noreferrer"];
        }
        if (tag === "img" && props.src && !String(props.src).startsWith("data:")) props.src = absolute(String(props.src), base);
        walk(child);
        // Loose list items (<li><p>…</p></li>) import with stray blank lines; keep them tight.
        if (tag === "li") {
          const elements = child.children.filter((c: HNode) => c.type === "element");
          const onlyText = child.children.every((c: HNode) => c.type === "element" || !String(c.value || "").trim());
          if (elements.length === 1 && elements[0].tagName === "p" && onlyText) child.children = elements[0].children;
        }
        // Standalone images become figures with their caption, as on the site.
        if (tag === "p" && child.children?.length === 1 && child.children[0].tagName === "img") {
          const img = child.children[0];
          const caption = img.properties?.title;
          return [{
            type: "element", tagName: "figure", properties: {},
            children: [img, ...(caption ? [{ type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: String(caption) }] }] : [])],
          }];
        }
        return [child];
      });
    };
    walk(tree);
  };
}

export function renderArticleBody(post: ArticleRow, deps: MarkdownDeps, { publicLinks = false } = {}) {
  const url = articleUrl(post);
  const body = stripCover(normalizeEmbeds(String(post.content || "")), coverOf(post));
  const file = deps.unified()
    .use(deps.remarkParse)
    .use(deps.remarkGfm)
    .use(deps.remarkRehype, { allowDangerousHtml: true })
    .use(deps.rehypeRaw)
    .use(polishTree(url, publicLinks ? post : undefined))
    .use(deps.rehypeStringify)
    .processSync(fixMarkdownTables(body));
  // In-article visuals (marked "uw-visual-N"): reserved 3:2 box, lazy, no tooltip, so they never shift the page.
  return String(file).replace(/<img\b([^>]*?)\s+title="uw-visual-\d"([^>]*)>/g, '<img$1$2 width="1536" height="1024" loading="lazy" decoding="async" class="uw-visual">');
}

/** The complete article, in reading order: title, intro, cover, body. */
export function renderArticle(post: ArticleRow, deps: MarkdownDeps, { withTitle = true, publicLinks = false, withCover = true } = {}) {
  const cover = coverOf(post);
  const coverUrl = cover && !cover.startsWith("data:") ? absolute(cover, articleUrl(post)) : cover;
  let body = renderArticleBody(post, deps, { publicLinks });
  let intro = introHtml(post.intro || post.excerpt);
  if (!intro) {
    const leading = body.match(/^\s*(<p\b[^>]*>[\s\S]*?<\/p>)/i);
    if (leading && !/<img\b/i.test(leading[1])) {
      intro = leading[1];
      body = body.slice(leading[0].length);
    }
  }
  if (publicLinks) intro = qualifyArticleHtml(intro, articleLinkMode(post), articleUrl(post), post.sponsored_domains || []);
  return [
    withTitle ? `<h1>${escapeHtml(post.title)}</h1>` : "",
    intro,
    coverUrl && withCover ? `<figure><img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(post.cover_image_alt || post.title)}"></figure>` : "",
    body,
  ].filter(Boolean).join("\n");
}

/** Import-only cleanup: remove genuinely empty editor blocks, not normal paragraph spacing. */
export function cleanImportHtml(html: string) {
  return html
    .replace(/<p\b[^>]*>(?:(?:\s|&nbsp;|&#160;|\u00a0)|<br\b[^>]*>|<\/?(?:strong|b|em|i|span)\b[^>]*>)*<\/p>/gi, "")
    .replace(/(<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>)\s*(?:<br\b[^>]*>\s*)+/gi, "$1")
    .replace(/(<p\b[^>]*>)\s*(?:<br\b[^>]*>\s*)+/gi, "$1")
    .replace(/(?:<br\b[^>]*>\s*)+(<\/p>)/gi, "$1")
    // A bold-only question/label and its answer belong to the same text block (no <br>).
    .replace(/<p>\s*(<(?:strong|b)>[\s\S]*?<\/(?:strong|b)>)\s*<\/p>\s*<p>/gi, "<p>$1 ");
}

export function plainText(value: unknown, max = 160) {
  const text = String(value || "").replace(/<[^>]*>/g, " ").replace(/[#*_`>[\]()!|-]+/g, " ").replace(/\s+/g, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

// ---- Tables as comparison cards (Medium and most importers drop <table>) ----
// Each row becomes a card: the first cell as a bold paragraph, then a simple
// <ul> with one "Column: value" item per other cell. Two-column tables stay a
// single "**Term:** value" paragraph. Deterministic, order-preserving, links,
// units and numbers kept verbatim. Only <p>, <strong>, <em>, <ul>, <li>, <a>.
const BLOCK = "p|h[1-6]|ul|ol|li|figure|blockquote|pre|hr|table|div";
function cellHtml(inner: string) {
  return inner
    .replace(/<li\b[^>]*>/gi, " • ").replace(/<\/?(?:ul|ol|li|div|span|figure|h[1-6])\b[^>]*>/gi, " ")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<\/?p\b[^>]*>/gi, " ").replace(/<br\s*\/?>/gi, " ")
    .replace(/\s+/g, " ").replace(/^\s*•\s*/, "").trim();
}
const cellText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
const stripColon = (html: string) => html.replace(/\s*:\s*$/, "");
/** Tables using rowspan/colspan cannot be flattened row by row without guessing. */
export function isComplexTable(table: string) {
  return /<t[hd]\b[^>]*\b(?:rowspan|colspan)\s*=\s*["']?(?:[2-9]|\d{2,})/i.test(table);
}
export function tableAsList(table: string) {
  const caption = cellHtml(table.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i)?.[1] || "");
  const headInThead = /<thead\b/i.test(table);
  const rows = (table.match(/<tr\b[\s\S]*?<\/tr>/gi) || []).map((tr) =>
    [...tr.matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => ({ head: m[1].toLowerCase() === "th", html: cellHtml(m[2]) })));
  const filled = rows.filter((r) => r.some((c) => cellText(c.html)));
  if (!filled.length) return "";
  const hasHead = filled.length > 1 && (headInThead || filled[0].every((c) => c.head));
  const heads = hasHead ? filled[0].map((c) => cellText(c.html)) : [];
  const body = hasHead ? filled.slice(1) : filled;
  const cols = Math.max(...body.map((r) => r.length));
  const out = body.map((r) => {
    const cells = r.filter((c) => cellText(c.html));
    if (!cells.length) return "";
    const [first, ...rest] = r;
    if (!cellText(first.html)) return `<p>${cells.map((c) => c.html).join(" · ")}</p>`;
    const parts = rest.map((c, i) => ({ c, label: heads[i + 1] })).filter(({ c }) => cellText(c.html));
    if (!parts.length) return `<p><strong>${first.html}</strong></p>`;
    if (cols <= 2 && parts.length === 1) return `<p><strong>${stripColon(first.html)}:</strong> ${parts[0].c.html}</p>`;
    const items = parts.map(({ c, label }) => `<li>${label ? `${escapeHtml(label)}: ` : ""}${c.html}</li>`).join("");
    return `<p><strong>${stripColon(first.html)}</strong></p><ul>${items}</ul>`;
  }).filter(Boolean);
  if (!out.length) return "";
  return `${caption ? `<p><em>${caption}</em></p>` : ""}${out.join("")}`;
}
export function tablesAsLists(html: string) {
  return html.replace(/<table\b[\s\S]*?<\/table>/gi, (t) => tableAsList(t));
}
/** Number of tables in the article and how many need a manual check after import. */
export function tableReport(html: string) {
  const tables = html.match(/<table\b[\s\S]*?<\/table>/gi) || [];
  return { tables: tables.length, complex: tables.filter(isComplexTable).length };
}

/** Import copy: tables as lists, no heading anchors, no whitespace between blocks. */
export function importHtml(html: string, opts: { headings?: HeadingMode; title?: boolean } = {}) {
  const flat = cleanImportHtml(tablesAsLists(html)
    // Wrapper elements carry no content; importers turn their whitespace into blank lines.
    .replace(/<\/?(?:article|header|footer|section|main|div|span)\b[^>]*>/gi, ""))
    .replace(/<(h[1-6])\b[^>]*>/gi, "<$1>")
    .replace(/<(h[1-6])>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi, "")
    // Medium only knows two heading levels (h3 title, h4 subtitle); other levels import with extra space.
    .replace(/<(\/?)h([1-6])>/gi, (_, close, level) => `<${close}h${Number(level) <= 2 ? 3 : 4}>`)
    // Headings carry no trailing breaks or spaces.
    .replace(/(?:\s|&nbsp;|<br\s*\/?>)+(<\/h[34]>)/gi, "$1")
    // A quote is one block: inner paragraphs join with a line break, nothing trails after the text.
    .replace(/<blockquote>([\s\S]*?)<\/blockquote>/gi, (_, inner: string) => {
      const text = inner.replace(/<\/p>\s*<p\b[^>]*>/gi, "<br>").replace(/<\/?p\b[^>]*>/gi, "")
        .replace(/^(?:\s|&nbsp;|<br\s*\/?>)+|(?:\s|&nbsp;|<br\s*\/?>)+$/gi, "");
      return text ? `<blockquote>${text}</blockquote>` : "";
    })
    // Soft line breaks inside text render as spaces on the site; importers would turn them into new lines.
    .replace(/([^>\s])\n+(?=[^<\s])/g, "$1 ").replace(/([^>\s])\n+(?=<(?:strong|em|a|code)\b)/g, "$1 ")
    // Whitespace before a block tag never renders on the site but becomes a blank line on import.
    .replace(new RegExp(`>\\s+(?=</?(?:${BLOCK})\\b)`, "gi"), ">")
    .trim();
  return normalizeMediumHeadingSpacing(flat, opts);
}

// ---- Heading spacing for Medium (import copy only, never the site) ----
// semantic: keep <h3>/<h4>, drop every spacer block around them.
// compact:  body headings become <p><strong>…</strong></p> (default).
// inline:   <p><strong>Heading</strong><br>first paragraph…</p>.
// Works on the top-level block sequence (balanced-tag scan, not a global regex),
// deterministic and idempotent. The article title (first block) is never converted.
export type HeadingMode = "semantic" | "compact" | "inline";
export const HEADING_MODES: HeadingMode[] = ["semantic", "compact", "inline"];
const VOID = new Set(["br", "hr", "img", "meta", "link", "input", "source", "wbr"]);
const INVISIBLE = /[\s\u00a0\u200b-\u200d\u2060\ufeff]|&nbsp;|&#160;|&#x200b;|&zwnj;|&zwj;/gi;
function topBlocks(html: string) {
  const out: string[] = [];
  let i = 0;
  while (i < html.length) {
    if (html[i] !== "<") {
      const next = html.indexOf("<", i);
      const end = next === -1 ? html.length : next;
      out.push(html.slice(i, end)); i = end; continue;
    }
    const open = /^<([a-zA-Z][a-zA-Z0-9]*)\b[^>]*?(\/?)>/.exec(html.slice(i));
    if (!open) { const gt = html.indexOf(">", i); const end = gt === -1 ? html.length : gt + 1; out.push(html.slice(i, end)); i = end; continue; }
    const name = open[1].toLowerCase();
    if (VOID.has(name) || open[2]) { out.push(open[0]); i += open[0].length; continue; }
    const re = new RegExp(`<(/?)${name}\\b[^>]*>`, "gi");
    re.lastIndex = i + open[0].length;
    let depth = 1, end = html.length, m: RegExpExecArray | null;
    while ((m = re.exec(html))) { depth += m[1] ? -1 : 1; if (!depth) { end = re.lastIndex; break; } }
    out.push(html.slice(i, end)); i = end;
  }
  return out;
}
const tagOf = (block: string) => /^<([a-zA-Z0-9]+)/.exec(block)?.[1]?.toLowerCase() || "";
const innerOf = (block: string) => block.replace(/^<[^>]+>/, "").replace(/<\/[a-zA-Z0-9]+>$/, "");
/** A block with no text, image, media or rule inside is a spacer. */
function isSpacer(block: string) {
  const tag = tagOf(block);
  if (!tag) return !block.replace(INVISIBLE, "");
  if (tag === "br") return true;
  if (["img", "hr", "figure", "iframe", "video", "ul", "ol", "table", "blockquote", "pre"].includes(tag)) return false;
  if (/<(?:img|iframe|video|hr)\b/i.test(block)) return false;
  return !block.replace(/<[^>]*>/g, "").replace(INVISIBLE, "");
}
const isHeading = (block: string) => /^h[2-6]$/.test(tagOf(block));
function trimEdges(inner: string) {
  return inner.replace(/^(?:\s|&nbsp;|&#160;|[\u200b-\u200d\u2060\ufeff]|<br\s*\/?>)+|(?:\s|&nbsp;|&#160;|[\u200b-\u200d\u2060\ufeff]|<br\s*\/?>)+$/gi, "");
}
export function normalizeMediumHeadingSpacing(html: string, opts: { headings?: HeadingMode; title?: boolean } = {}) {
  const mode: HeadingMode = HEADING_MODES.includes(opts.headings as HeadingMode) ? opts.headings as HeadingMode : "compact";
  const blocks = topBlocks(html).filter((b) => !isSpacer(b));
  const out: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    let b = blocks[i];
    // Title, and the intro subtitle already placed under it, are never converted.
    const isTitle = opts.title && (i === 0 || (i === 1 && tagOf(b) === "h4"));
    // Intro right under the title: Medium's subtitle (small, tight, no gap).
    if (opts.title && i === 1 && tagOf(b) === "p" && !/<img\b/i.test(b) && isHeading(blocks[0])
      && !/^<strong>[\s\S]*<\/strong>(?:$|<br>)/i.test(trimEdges(innerOf(b)))) {
      out.push(`<h4>${trimEdges(innerOf(b)).replace(/<\/?(?:strong|b)\b[^>]*>/gi, "")}</h4>`);
      continue;
    }
    if (isHeading(b)) {
      const text = trimEdges(innerOf(b));
      b = `<${tagOf(b)}>${text}</${tagOf(b)}>`;
      if (!isTitle && mode !== "semantic") {
        const label = `<strong>${text.replace(/<\/?(?:strong|b)\b[^>]*>/gi, "")}</strong>`;
        const next = blocks[i + 1];
        // Never merge into a comparison card (bold-only paragraph) or an image.
        if (mode === "inline" && next && tagOf(next) === "p" && !/<img\b/i.test(next) && !/^<strong>[\s\S]*<\/strong>$/i.test(trimEdges(innerOf(next)))) {
          out.push(`<p>${label}<br>${trimEdges(innerOf(next))}</p>`); i++; continue;
        }
        b = `<p>${label}</p>`;
      }
    }
    out.push(b);
  }
  return out.join("");
}
