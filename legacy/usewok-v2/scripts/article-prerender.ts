// Build-time static copies of every published article.
// The SPA's index.html only contains the homepage fallback, so importers that
// do not run JavaScript (Medium "Import a story", link previews, some crawlers)
// saw generic homepage text and images. After `vite build`, this writes
// dist/blog/<slug>.html (and dist/<slug>.html for publication subdomains) from
// the built index.html with the real article inside #root. The app still boots
// normally on top of it. `bunx tsx scripts/article-prerender.ts --cache`
// refreshes the committed fallback used when the build has no database access.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import { rankRelated } from "../src/lib/related-articles.js";
import { cleanSeoHead, noindex } from '../src/lib/seo-policy.js';
import { publicArticleIssues } from '../supabase/functions/_shared/article-links.js';
import {
  articleUrl, coverOf, escapeHtml, plainText, renderArticle, type ArticleRow,
} from "../supabase/functions/_shared/article-document.ts";
import { stripDeferredBadges } from '../src/lib/deferred-badges.js';
import { publicationSitemaps } from './publication-sitemaps.ts';
import { listedBlogPosts } from '../src/lib/blog-publication.js';
import { fetchSeoText } from './seo-fetch.ts';

const DEPS = { unified, remarkParse, remarkGfm, remarkRehype, rehypeRaw, rehypeStringify };
const CACHE = resolve("scripts/article-prerender-cache.json");
const RESERVED = new Set(["index", "404", "assets", "blog", "app", "admin", "pricing", "login", "register", "brand", "brands", "founders"]);
const FIELDS = "id,publication_id,link_mode,sponsored_domains,tags,slug,title,excerpt,intro,content,cover_image_url,cover_image_alt,author,category,meta_title,meta_description,canonical_url,robots,published_at,updated_at,content_updated_at,featured,publications(subdomain,active)";

function envFile(name: string) {
  try {
    return readFileSync(resolve(".env"), "utf8").match(new RegExp(`^${name}=["']?([^"'\\n]+)`, "m"))?.[1];
  } catch {
    return undefined;
  }
}
const IMPORT_ISOLATED = process.env.USEWOK_IMPORT === '1';
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || envFile("VITE_SUPABASE_URL") || "";
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || envFile("VITE_SUPABASE_PUBLISHABLE_KEY") || "";
const LIVE_ARTICLE_HOST = "insnzavveznkcwyzluvg.supabase.co";

export async function fetchPublishedArticles(): Promise<ArticleRow[] | null> {
  const url = `${SUPABASE_URL}/rest/v1/blog_posts?select=${FIELDS}&status=eq.published` +
    `&published_at=not.is.null&published_at=lte.${new Date().toISOString()}&order=published_at.desc&limit=2000`;
  try {
    const { response: res, body } = await fetchSeoText(url, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }, { label: 'Published article source' });
    if (!res.ok) return null;
    return JSON.parse(body) as ArticleRow[];
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Published article source unavailable');
    return null;
  }
}

type Redirect = { from_host: string; from_path: string; to_url: string };
async function fetchRedirects(): Promise<Redirect[]> {
  const { response, body } = await fetchSeoText(`${SUPABASE_URL}/rest/v1/blog_redirects?select=from_host,from_path,to_url&limit=5000`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  }, { label: 'Article redirect identities source' });
  if (!response.ok) throw new Error(`Article redirect identities unavailable (HTTP ${response.status})`);
  return JSON.parse(body) as Redirect[];
}

/** Static forwarding fallback only; this is HTTP 200, not a server 301/308. */
function redirectPage(to: string) {
  const href = escapeHtml(to);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved</title>` +
    `<link rel="canonical" href="${href}"><meta name="robots" content="noindex, follow">` +
    `<meta http-equiv="refresh" content="0; url=${href}">` +
    `<script>location.replace(${JSON.stringify(to).replace(/</g, "\\u003c")})</script></head>` +
    `<body><p>This article moved to <a href="${href}">${href}</a>.</p></body></html>`;
}

const STATIC_CSS = `[data-uw-prerender]{max-width:720px;margin:0 auto;padding:48px 20px;font:17px/1.75 system-ui,sans-serif;color:#24231F}
[data-uw-prerender] img{max-width:100%;height:auto}[data-uw-prerender] figure{margin:28px 0}
[data-uw-prerender] table{border-collapse:collapse;width:100%}[data-uw-prerender] th,[data-uw-prerender] td{border:1px solid #E7E3DC;padding:10px 14px;text-align:left;vertical-align:top}
.uw-js [data-uw-prerender]{display:none}`;
const STATIC_FOOTER = `<footer><nav aria-label="Site"><a href="https://usewok.com/">UseWok</a> · <a href="https://usewok.com/blog">Blog</a> · <a href="https://usewok.com/directory">SaaS Directory</a> · <a href="https://usewok.com/docs">Docs</a> · <a href="https://usewok.com/sitemap.xml">Sitemap</a></nav></footer>`;

function pageFor(template: string, post: ArticleRow, all: ArticleRow[] = []) {
  const url = articleUrl(post);
  const cover = coverOf(post);
  const image = cover && /^https?:/i.test(cover) ? cover : null;
  const description = post.meta_description || plainText(post.intro || post.excerpt || post.content, 160);
  const seoTitle = post.meta_title || post.title;
  const ld = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description,
    mainEntityOfPage: url, url, image: image || undefined,
    datePublished: post.published_at || undefined, dateModified: post.content_updated_at || post.published_at || undefined,
    author: post.author ? { "@type": "Person", name: post.author } : undefined,
  };
  const head = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${escapeHtml(seoTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : "",
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${escapeHtml(seoTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    image ? `<meta name="twitter:image" content="${escapeHtml(image)}" />` : "",
    post.published_at ? `<meta property="article:published_time" content="${escapeHtml(post.published_at)}" />` : "",
    `<script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://usewok.com/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://usewok.com/blog" },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    }).replace(/</g, "\\u003c")}</script>`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
    `<script>document.documentElement.classList.add("uw-js")</script>`,
    `<style>${STATIC_CSS}</style>`,
  ].filter(Boolean).join("\n    ");

  // Search pages keep the site's semantic headings; Medium's import-only
  // conversion belongs exclusively to the importer feed, never crawl pages.
  const body = renderArticle(post, DEPS, { publicLinks: true });
  // Crawl paths without JavaScript: breadcrumb, topic-related articles, blog index.
  const related = rankRelated(post as never, all as never[], 5) as ArticleRow[];
  const crumbs = `<nav aria-label="Breadcrumb"><a href="https://usewok.com/">Home</a> / <a href="https://usewok.com/blog">Blog</a></nav>`;
  const links = related.length
    ? `<aside aria-label="Related articles"><h2>Related articles</h2><ul>${related.map((r) =>
        `<li><a href="${escapeHtml(articleUrl(r))}">${escapeHtml(r.title)}</a></li>`).join("")}</ul><p><a href="https://usewok.com/blog">All articles</a></p></aside>`
    : `<p><a href="https://usewok.com/blog">All articles</a></p>`;
  const article = `<article data-uw-prerender>\n${crumbs}\n${body}\n${links}\n${STATIC_FOOTER}\n</article>`;
  return cleanSeoHead(template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seoTitle)}</title>`)
    .replace(/<meta\b[^>]*>/gi, (tag) =>
      /(property|name)\s*=\s*["'](og:[^"']*|twitter:[^"']*|description|article:[^"']*)["']/i.test(tag) ? "" : tag)
    .replace(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi, "")
    .replace(/<\/head>/i, `    ${head}\n  </head>`)
    .replace(/<noscript>\s*<main class="no-js-home">[\s\S]*?<\/main>\s*<\/noscript>/i, "")
    // Hidden homepage figures would be imported as article images.
    .replace(/<div\s+id="deferred-seo-figures"[\s\S]*?<\/div>/i, "")
    .replace(/<div id="root">\s*<\/div>/i, () => `<div id="root">${article}</div>`), url, post.robots);
}

function write(outDir: string, rel: string, html: string | Buffer) {
  const file = resolve(outDir, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

/** Static /blog matches the featured-only listing; all published articles retain individual pages and sitemap discovery. */
function blogIndexFor(template: string, posts: ArticleRow[]) {
  const url = "https://usewok.com/blog";
  const title = "Blog — UseWok";
  const description = "Notes on AI search visibility, public presence and how SaaS products get found.";
  const items = posts.map((p) => {
    const summary = plainText(p.intro || p.excerpt || p.content, 180);
    return `<li><a href="${escapeHtml(articleUrl(p))}">${escapeHtml(p.title)}</a>${summary ? `<p>${escapeHtml(summary)}</p>` : ""}</li>`;
  }).join("\n");
  const head = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<script>document.documentElement.classList.add("uw-js")</script>`,
    `<style>${STATIC_CSS}</style>`,
  ].join("\n    ");
  const body = `<article data-uw-prerender>\n<h1>UseWok Blog</h1>\n<p>${escapeHtml(description)}</p>\n<ul>\n${items}\n</ul>\n${STATIC_FOOTER}\n</article>`;
  return cleanSeoHead(template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta\b[^>]*>/gi, (tag) =>
      /(property|name)\s*=\s*["'](og:[^"']*|twitter:[^"']*|description)["']/i.test(tag) ? "" : tag)
    .replace(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi, "")
    .replace(/<\/head>/i, `    ${head}\n  </head>`)
    .replace(/<noscript>\s*<main class="no-js-home">[\s\S]*?<\/main>\s*<\/noscript>/i, "")
    .replace(/<div\s+id="deferred-seo-figures"[\s\S]*?<\/div>/i, "")
    .replace(/<div id="root">\s*<\/div>/i, () => `<div id="root">${body}</div>`), url);
}

export async function prerenderArticles(outDir: string) {
  if (IMPORT_ISOLATED || !SUPABASE_URL || !SUPABASE_KEY || SUPABASE_URL.includes(LIVE_ARTICLE_HOST)) {
    console.log("[article-prerender] no isolated article backend configured; live fetch skipped");
    return 0;
  }
  const templatePath = resolve(outDir, "index.html");
  if (!existsSync(templatePath)) return 0;
  const template = stripDeferredBadges(readFileSync(templatePath, "utf8"));
  const posts = await fetchPublishedArticles();
  if (!posts) throw new Error('Current articles unavailable; refusing stale commercial link qualifications');
  const invalid = posts.filter(post => post.publications?.subdomain !== 'read' && !noindex(post.robots) && publicArticleIssues(post).length);
  if (invalid.length) throw new Error(`Published articles require editorial review: ${invalid.map(post => post.slug).join(', ')}`);
  let count = 0;
  const listed: ArticleRow[] = [];
  for (const post of posts) {
    if (!post?.slug || !/^[a-z0-9][a-z0-9-]*$/i.test(post.slug) || RESERVED.has(post.slug.toLowerCase())) continue;
    try {
      const html = pageFor(template, post, posts);
      const problems = publicArticleIssues(post);
      if (problems.length && post.publications?.subdomain !== 'read') console.warn(`[article-prerender] ${post.slug} requires editorial review: ${problems.join(', ')}`);
      // Hosting does not map /blog/slug → slug.html, so also write slug/index.html
      // for the extensionless URL importers actually request.
      write(outDir, `blog/${post.slug}.html`, html);
      write(outDir, `blog/${post.slug}/index.html`, html);
      if (post.publications?.active && post.publications.subdomain) {
        write(outDir, `${post.slug}.html`, html);
        write(outDir, `${post.slug}/index.html`, html);
      }
      if (post.publications?.subdomain !== "read" && !noindex(post.robots)) listed.push(post);
      count++;
    } catch (error) { throw new Error(`Article rendering failed for ${post.slug}: ${(error as Error).message}`); }
  }
  const live = new Set(posts.map((p) => p?.slug));
  const retired: Array<{host:string;path:string}> = [];
  for (const table of ['blog_retired_urls','blog_search_exclusions']) {
    const { response, body } = await fetchSeoText(`${SUPABASE_URL}/rest/v1/rpc/unavailable_blog_url_identities?_source=${table}`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }, { label: `Article ${table} source` });
    if (!response.ok) throw new Error('Excluded article identities unavailable');
    retired.push(...JSON.parse(body));
  }
  for (const row of retired) {
    if (row.host !== 'usewok.com' && !/^[a-z0-9-]+\.usewok\.com$/.test(row.host)) continue;
    if (!/^\/(?:blog\/)?[a-z0-9-]+$/.test(row.path)) continue;
    // A republished article owns its URL; never overwrite it with the retired noindex page.
    if (row.host === 'usewok.com' && listed.some(p => `/blog/${p.slug}` === row.path)) continue;
    const html = cleanSeoHead(template.replace(/<noscript>\s*<main class="no-js-home">[\s\S]*?<\/main>\s*<\/noscript>/i,'').replace(/<div\s+id="deferred-seo-figures"[\s\S]*?<\/div>/i,'').replace(/<title>[\s\S]*?<\/title>/i,'<title>Article unavailable — UseWok</title>'), `https://${row.host}${row.path}`, 'noindex,follow');
    write(outDir, `${row.path.slice(1)}/index.html`, html);
    write(outDir, `${row.path.slice(1)}.html`, html);
  }
  for (const r of await fetchRedirects()) {
    const slug = r.from_path.split("/").filter(Boolean).pop() || "";
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug) || live.has(slug) || retired.some(row => row.host === r.from_host && row.path === r.from_path) || RESERVED.has(slug.toLowerCase())) continue;
    const isBlog = r.from_host === "usewok.com" && r.from_path === `/blog/${slug}`;
    const isPublication = r.from_host !== "usewok.com" && r.from_path === `/${slug}`;
    if (!isBlog && !isPublication) continue;
    const html = redirectPage(r.to_url);
    const prefix = isBlog ? "blog/" : "";
    write(outDir, `${prefix}${slug}.html`, html);
    write(outDir, `${prefix}${slug}/index.html`, html);
  }
  // Featured first, then every other public article so crawlers discover all URLs from /blog.
  const featured = listedBlogPosts(listed);
  const featuredIds = new Set(featured.map((p: ArticleRow) => p.id));
  const index = blogIndexFor(template, [...featured, ...listed.filter((p) => !featuredIds.has(p.id))]);
  write(outDir, "blog/index.html", index);
  write(outDir, "blog.html", index);
  const publications=await publicationSitemaps(posts);
  for(const map of publications.maps)write(outDir,`sitemaps/${map.subdomain}.xml`,map.xml);
  for(const host of publications.blocked)console.warn(`[publication-sitemap] ${host.subdomain}: deferred, direct hosting must be corrected (${host.issues.length} issues)`);
  return count;
}

/** Vite plugin: runs once after the production bundle is written. */
export function articlePrerenderPlugin() {
  let outDir = "dist";
  return {
    name: "usewok-article-prerender",
    apply: "build" as const,
    configResolved(config: { root: string; build: { outDir: string } }) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const count = await prerenderArticles(outDir);
      console.log(`[article-prerender] ${count} static article pages written`);
    },
  };
}

if (process.argv.includes("--cache")) {
  fetchPublishedArticles().then((posts) => {
    if (!posts) throw new Error("Could not load published articles");
    writeFileSync(CACHE, JSON.stringify(posts));
    console.log(`cached ${posts.length} articles`);
  });
}
