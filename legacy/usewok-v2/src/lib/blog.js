import { supabase } from "@/integrations/supabase/client";
import { withoutEmbeds } from "../../supabase/functions/_shared/article-embeds.js";
import { publishedBlogQuery, visibleBlogPosts } from "./blog-publication.js";
import { rankRelated } from "./related-articles.js";

const LIST_FIELDS =
  "id,publication_id,slug,title,excerpt,intro,category,tags,content,cover_image_url,cover_image_alt,cover_image_width,cover_image_height,author,featured,robots,meta_title,meta_description,published_at,updated_at,content_updated_at,publications(subdomain,active)";

export const SITE_ORIGIN = "https://usewok.com";

/** Server-rendered feeds (sitemap + RSS) for published articles only. */
export const FEED_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/feeds`;
export const FEED_URL = `${FEED_BASE}/rss.xml`;
export const SITEMAP_URL = `${FEED_BASE}/sitemap.xml`;

export function siteOrigin() { return SITE_ORIGIN; }

/** "kiki" on kiki.usewok.com; null on usewok.com, www and preview hosts. */
export function publicationSubdomain() {
  if (typeof window === "undefined") return null;
  const m = window.location.hostname.toLowerCase().match(/^([a-z0-9-]+)\.usewok\.com$/);
  return m && !["www", "docs"].includes(m[1]) ? m[1] : null;
}

/** Public article navigation stays on the main site; retired publications are not listed. */
export function postPath(slug) { return `/blog/${slug}`; }
export function postHref(post) { return postPath(post?.slug); }
export function blogHomePath() { return "/blog"; }
export function mainSiteHref(path = "/") { return path; }

export async function fetchPublication(subdomain) {
  const { data, error } = await supabase
    .from("publications")
    .select("id,name,subdomain,description")
    .eq("subdomain", subdomain)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

export async function fetchPosts(publicationId = null) {
  let q = publishedBlogQuery(supabase
    .from("blog_posts")
    .select(LIST_FIELDS));
  if (publicationId) q = q.eq("publication_id", publicationId);
  else q = q.is("publication_id", null);
  const { data, error } = await q.order("published_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Where a merged or renamed article now lives (null when the address never existed). */
export async function fetchRedirect(slug) {
  if (typeof window === "undefined" || !slug) return null;
  const sub = publicationSubdomain();
  const from_host = sub ? `${sub}.usewok.com` : "usewok.com";
  const from_path = sub ? `/${slug}` : `/blog/${slug}`;
  const { data } = await supabase.from("blog_redirects").select("to_url").eq("from_host", from_host).eq("from_path", from_path).maybeSingle();
  if (!data?.to_url) return null;
  const target = new URL(data.to_url);
  // Preview and staging hosts stay on their own host for usewok.com articles.
  if (target.hostname === "usewok.com" && !/(^|\.)usewok\.com$/i.test(window.location.hostname)) return target.pathname;
  return data.to_url;
}

export async function fetchPost(slug) {
  const { data, error } = await publishedBlogQuery(supabase
    .from("blog_posts")
    .select("*,publications(subdomain,active)")
    .eq("slug", slug)
    .is("publication_id", null))
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

/**
 * Editorially related articles: same category first, then shared tags.
 * Never keyword-stuffed automatic links — only real published UseWok articles.
 */
export async function fetchRelatedPosts(post, limit = 3) {
  if (!post) return [];
  try {
    const { data } = await publishedBlogQuery(supabase
      .from("blog_posts")
      .select(LIST_FIELDS))
      .order("published_at", { ascending: false })
      .limit(500);
    const ranked = rankRelated(post, visibleBlogPosts(data || []), limit);
    if (ranked.length) return ranked;
  } catch { /* fall back to category/tag lookup below */ }
  const rows = [];
  const seen = new Set([post.id]);

  const push = (list) => {
    visibleBlogPosts(list || []).forEach((row) => {
      if (seen.has(row.id) || rows.length >= limit) return;
      seen.add(row.id);
      rows.push(row);
    });
  };

  if (post.category) {
    const { data } = await publishedBlogQuery(supabase
      .from("blog_posts")
      .select(LIST_FIELDS))
      .eq("category", post.category)
      .neq("id", post.id)
      .order("published_at", { ascending: false })
      .limit(limit);
    push(data);
  }

  if (rows.length < limit && post.tags?.length) {
    const { data } = await publishedBlogQuery(supabase
      .from("blog_posts")
      .select(LIST_FIELDS))
      .overlaps("tags", post.tags)
      .neq("id", post.id)
      .order("published_at", { ascending: false })
      .limit(limit);
    push(data);
  }

  return rows;
}

export function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function isoDate(value) {
  if (!value) return undefined;
  try {
    return new Date(value).toISOString();
  } catch {
    return undefined;
  }
}

const IMG_RE = /<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>|!\[[^\]]*\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/i;

/** First image src in the article body (HTML <img> or Markdown image). */
export function firstImageFromBodyHtml(body) {
  if (!body) return null;
  const m = withoutEmbeds(body).match(IMG_RE);
  return (m && (m[1] || m[2])) || null;
}

export function coverImageUrl(post) {
  return post?.cover_image_url || firstImageFromBodyHtml(post?.content) || null;
}

/** Removes the body image already shown as cover so it never appears twice. */
export function stripCoverFromBody(body, cover) {
  if (!body || !cover) return body || "";
  const esc = cover.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const html = new RegExp(`(?:<figure\\b[^>]*>\\s*)?<img\\b[^>]*\\bsrc\\s*=\\s*["']${esc}["'][^>]*>(?:\\s*<figcaption[\\s\\S]*?</figcaption>)?(?:\\s*</figure>)?`, "i");
  const md = new RegExp(`!\\[[^\\]]*\\]\\(\\s*<?${esc}>?(?:\\s+"[^"]*")?\\s*\\)`, "i");
  return body.replace(html, "").replace(md, "");
}
