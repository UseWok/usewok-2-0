import { placeholderTitle, productionText } from "./article-editorial.js";
const ORIGIN = "https://usewok.com";

/** A stored choice wins; legacy client publications default to commercial. */
export function articleLinkMode(post) {
  if (post?.sponsored_domains?.length) return "sponsored";
  if (post?.publication_id && post?.publications?.subdomain !== "read") return "sponsored";
  if (["dofollow", "sponsored"].includes(post?.link_mode)) return post.link_mode;
  return post?.publication_id && post?.publications?.subdomain !== "read" ? "sponsored" : "dofollow";
}

/** rel is not robots: normal hrefs remain usable and internal links stay ordinary. */
export function articleLinkRel(href, mode = "dofollow", base = ORIGIN, domains = []) {
  let url;
  try { url = new URL(String(href || ""), base); } catch { return undefined; }
  if (!["http:", "https:"].includes(url.protocol)) return undefined;
  const internal = url.hostname === "usewok.com" || url.hostname.endsWith(".usewok.com") || url.origin === new URL(base).origin;
  const client = !domains?.length || domains.some(domain => {
    const host = String(domain).trim().toLowerCase().replace(/^www\./, "");
    return url.hostname === host || url.hostname.endsWith(`.${host}`);
  });
  return mode === "sponsored" && !internal && client ? "sponsored noopener noreferrer" : "noopener noreferrer";
}

/** Public intro qualification, after the existing HTML sanitizer. Never used by imports. */
export function qualifyArticleHtml(html, mode = "dofollow", base = ORIGIN, domains = []) {
  return String(html || "").replace(/<a\b[^>]*>/gi, tag => {
    const href = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!href) return tag;
    const rel = articleLinkRel(href[1] ?? href[2] ?? href[3], mode, base, domains);
    const clean = tag.replace(/\s+rel\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    return rel ? clean.replace(/>$/, ` rel="${rel}">`) : clean;
  });
}

export function publicArticleIssues(post) {
  const issues = [];
  const body = String(post?.content || "");
  if (!String(post?.title || "").trim()) issues.push("missing_title");
  if (placeholderTitle(post?.title)) issues.push("placeholder_title");
  if (!body.trim()) issues.push("empty_article_body");
  if (productionText(`${post?.title || ""}\n${post?.intro || ""}\n${post?.excerpt || ""}\n${body}`)) issues.push("internal_production_text");
  const markup = body
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, "")
    .replace(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
  if (/<(?:script|form|input)\b|\b(?:href|src)\s*=\s*["']?\s*javascript:/i.test(markup)) issues.push("unsafe_article_markup");
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(post?.slug || "")) issues.push("invalid_public_slug");
  // Editorial quality requires human evidence; this check never promises ranking.
  return issues;
}