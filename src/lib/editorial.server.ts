// Blog & Advertise articles stored in Lovable Cloud. Only server code touches the table.
import sanitizeHtml from "sanitize-html";
import { numberArticleHeadings } from '@/lib/article-outline';

export type Article = {
  id: string; slug: string; edition: "blog" | "advertise"; scope: string; title: string; excerpt: string; body: string;
  category: string; author: string; cover: string; thumb: string; status: "draft" | "published" | "scheduled";
  published_at: string | null; seo_title: string; meta_description: string; canonical_url: string; og_image: string;
  sponsored: boolean; sort_order: number; created_at: string; updated_at: string;
};

const LINK_REL = new Set(["nofollow", "sponsored", "ugc", "noopener", "noreferrer"]);

// Allow-list of the formatting the editor produces; scripts, styles and event handlers never survive.
export function cleanBody(html: string, sponsored: boolean): string {
  return blogTables(sanitizeHtml(html, {
    allowedTags: ["h2", "h3", "h4", "h5", "h6", "p", "br", "strong", "b", "em", "i", "u", "s", "a", "ul", "ol", "li", "blockquote", "code", "pre", "hr",
      "table", "thead", "tbody", "tr", "th", "td", "img", "figure", "figcaption"],
    allowedAttributes: { a: ["href", "target", "rel", "title"], img: ["src", "alt", "width", "height", "loading"], th: ["colspan", "rowspan"], td: ["colspan", "rowspan"], "*": ["id"] },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: {
      a: (tag, attribs) => {
        const rel = new Set((attribs["rel"] || "").split(/\s+/).filter((r) => LINK_REL.has(r)));
        const external = /^https?:\/\//i.test(attribs["href"] || "") && !/^https?:\/\/(www\.)?usewok\.com/i.test(attribs["href"] || "");
        if (sponsored && external && !rel.has("nofollow") && !rel.has("ugc")) rel.add("sponsored");
        if (attribs["target"] === "_blank") { rel.add("noopener"); rel.add("noreferrer"); }
        const out: Record<string, string> = { href: attribs["href"] || "" };
        if (attribs["target"] === "_blank") out["target"] = "_blank";
        if (rel.size) out["rel"] = [...rel].join(" ");
        if (attribs["title"]) out["title"] = attribs["title"];
        return { tagName: "a", attribs: out };
      },
    },
  }));
}

/** Gives editor tables the blog's own table design: rounded card, header row, bold first column, row hover. */
export function blogTables(html: string): string {
  return html.replace(/<table>([\s\S]*?)<\/table>/g, (_m, inner: string) => {
    let rows = [...inner.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => r[1]!.replace(/<(t[hd])([^>]*)>\s*<p>([\s\S]*?)<\/p>\s*<\/\1>/g, '<$1$2>$3</$1>'));
    if (!rows.length) return '';
    const cell = /<(t[hd])([^>]*)>([\s\S]*?)<\/\1>/g;
    const cols = Math.max(...rows.map((r) => (r.match(/<t[hd][\s>]/g) || []).length));
    const head = rows[0]!.includes('<th') ? rows.shift()! : null;
    const thead = head ? '<thead><tr>' + head.replace(cell, (_x, _t, a, c) => `<th scope="col"${a}>${c}</th>`) + '</tr></thead>' : '';
    const tbody = '<tbody>' + rows.map((r) => {
      let i = 0;
      return '<tr>' + r.replace(cell, (_x, _t, a, c) => (i++ === 0 ? `<th scope="row"${a}>${c}</th>` : `<td${a}>${c}</td>`)) + '</tr>';
    }).join('') + '</tbody>';
    return `<div data-table="wrap" data-table-cols="${cols}"><div data-table="scroll" tabindex="0"><table data-table="table">${thead}${tbody}</table></div></div>`;
  });
}

export function slugify(s: string): string {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 200) || "article";
}

export function isLive(a: Pick<Article, "status" | "published_at">, now = Date.now()): boolean {
  if (a.status === "published") return true;
  return a.status === "scheduled" && !!a.published_at && Date.parse(a.published_at) <= now;
}

// Only a same-origin /media/ copy is permanent: links from another site (signed CDN URLs, old paths) expire
// or disappear, and the saved page then paints its dark fallback block instead of the article image.
const PERMANENT = /^\/media\/[A-Za-z0-9._-]+$/;

/** Prefers the permanent copy of an article image; keeps the stored value when nothing permanent exists. */
export function permanentImage(a: Pick<Article, "cover" | "thumb">): string {
  const cover = (a.cover ?? "").trim();
  const thumb = (a.thumb ?? "").trim();
  if (PERMANENT.test(cover)) return cover;
  if (PERMANENT.test(thumb)) return thumb;
  return cover || thumb;
}

async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}

export async function listArticles(): Promise<Article[]> {
  const { data, error } = await (await admin()).from("editorial_articles").select("*").order("sort_order").order("published_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Article[];
}

let cache: { at: number; rows: Article[] } | null = null;
export async function liveArticles(): Promise<Article[]> {
  if (cache && Date.now() - cache.at < 30_000) return cache.rows.filter((a) => isLive(a));
  const rows = await listArticles();
  cache = { at: Date.now(), rows };
  return rows.filter((a) => isLive(a));
}
export function clearArticleCache() { cache = null; }

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Puts the live articles into the saved page's own data block (same shape the page script already reads).
export async function editorialTransform(path: string): Promise<{ version: string; apply: (html: string) => string }> {
  const rows = await liveArticles();
  const version = rows.reduce((m, a) => (a.updated_at > m ? a.updated_at : m), "") + rows.length;
  const data = rows.map((a) => ({
    slug: a.slug, title: a.title, scope: a.scope, category: a.category, excerpt: a.excerpt, author: a.author,
    published_at: a.published_at, edition: a.edition, cover: permanentImage(a), thumb: permanentImage(a), sponsored: a.sponsored,
    body: (a.sponsored ? '<p class="uw-sponsored-note"><em>Sponsored — this article is a paid partnership.</em></p>' : "") + numberArticleHeadings(a.body),
    seo_title: a.seo_title || a.title,
  }));
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const slug = (path.match(/^\/blog\/([a-z0-9][a-z0-9-]{0,220})$/) || [])[1];
  const one = slug ? rows.find((a) => a.slug === slug) : undefined;
  return {
    version: String(Math.abs([...version].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7))),
    apply(html) {
      // Keep every hierarchical section in the TOC, not a six-item sample; heading numbers come from the rendered body.
      html = html.replace("let headings=main.length>=2?main:all;", "let headings=all;")
        .replace("body.querySelectorAll('h2,h3')", "body.querySelectorAll('h2,h3,h4,h5,h6')")
        .replace("if(headings.length>6){const old=headings;headings=Array.from({length:6},(_,i)=>old[Math.round(i*(old.length-1)/5)]);}", "")
        .replace("title.textContent=p.title;document.title=p.title+' — UseWok';", "title.textContent=p.title;document.title=p.seo_title||p.title;")
        .replace("document.querySelectorAll('meta[property^=\"og:\"],meta[name^=\"twitter:\"],meta[name=\"description\"],link[rel=\"canonical\"],script[type=\"application/ld+json\"]').forEach(x=>x.remove());", "/* Server metadata is authoritative; never remove it after hydration. */");
      html = html.replace(/(<script type="application\/json" id="uw-editorial-data">)[\s\S]*?(<\/script>)/, (_m, a, b) => a + json + b);
      if (one) {
        const title = one.seo_title || one.title;
        const desc = one.meta_description || one.excerpt || sanitizeHtml(one.body.replace(/<\/(?:h[2-6]|p|li)>/gi, '$& '), { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim().slice(0, 180);
        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
        html = html.replace(/<meta\b[^>]*(?:property|name)=["'](?:og:[^"']+|twitter:[^"']+|description)["'][^>]*>/gi, '').replace(/<link\b[^>]*rel=["']?canonical["']?[^>]*>/gi, '');
        const canonical = (one.canonical_url || "https://usewok.com/blog/" + one.slug).replace(/\/+$/, '');
        const image = one.og_image || permanentImage(one);
        const absoluteImage = image.startsWith('/media/') || image.startsWith('/uw-blog-media/') ? 'https://usewok.com' + image : /^https:\/\//.test(image) ? image : '';
        const tags = `<meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}">` +
          (absoluteImage ? `<meta property="og:image" content="${esc(absoluteImage)}"><meta name="twitter:image" content="${esc(absoluteImage)}">` : "") +
          `<link rel="canonical" href="${esc(canonical)}">`;
        html = html.replace(/<\/title>/i, "</title>" + tags);
      }
      return html;
    },
  };
}

const safeUrl = (s: string) => (!s || /^https:\/\//.test(s) || s.startsWith("/") ? s : "");

/** Single write path for articles (admin editor and external API). Returns the saved row or an error with HTTP status. */
export async function saveArticle(a: import("./editorial-schema").ArticleInputT): Promise<{ article: Article } | { error: string; status: number }> {
  if (a.status === "scheduled" && !a.published_at) return { error: "published_at is required when status is scheduled.", status: 400 };
  const row = {
    ...a,
    slug: slugify(a.slug || a.title),
    scope: a.scope || "main",
    body: cleanBody(a.body, a.sponsored),
    cover: safeUrl(a.cover), thumb: safeUrl(a.thumb), og_image: safeUrl(a.og_image), canonical_url: safeUrl(a.canonical_url),
    published_at: a.status === "published" && !a.published_at ? new Date().toISOString() : a.published_at,
    updated_at: new Date().toISOString(),
  };
  const { id, ...fields } = row;
  const db = await admin();
  const { data, error } = id
    ? await db.from("editorial_articles").update(fields).eq("id", id).select("*").single()
    : await db.from("editorial_articles").insert(fields).select("*").single();
  if (error) return error.code === "23505" ? { error: "slug_taken", status: 409 } : { error: error.message, status: error.code === "PGRST116" ? 404 : 500 };
  clearArticleCache();
  return { article: data as Article };
}
