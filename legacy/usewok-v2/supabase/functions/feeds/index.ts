// Public feeds: XML sitemap + RSS for published UseWok articles.
// Drafts and scheduled (future-dated) articles are never included.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { unified } from "npm:unified@11";
import remarkParse from "npm:remark-parse@11";
import remarkGfm from "npm:remark-gfm@4";
import remarkRehype from "npm:remark-rehype@11";
import rehypeRaw from "npm:rehype-raw@7";
import rehypeStringify from "npm:rehype-stringify@10";
import { coverOf, renderArticle, importHtml, escapeHtml, plainText, articleUrl, HEADING_MODES, type HeadingMode } from "../_shared/article-document.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { publicArticleIssues } from "../_shared/article-links.js";
const noindex = (value: unknown) => /(?:^|[\s,;:])noindex(?:$|[\s,;])/i.test(String(value || ""));

const MD = { unified, remarkParse, remarkGfm, remarkRehype, rehypeRaw, rehypeStringify };

const SITE_ORIGIN = "https://usewok.com";
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const STATIC_ROUTES: Array<{ path: string; priority: string; changefreq: string }> = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/blog", priority: "0.8", changefreq: "weekly" },
];

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

type Post = {
  slug: string;
  title: string;
  excerpt: string | null;
  intro: string | null;
  category: string | null;
  author: string | null;
  published_at: string;
  updated_at: string | null;
  content_updated_at?: string | null;
  content: string;
  robots?: string | null;
  canonical_url?: string | null;
  publications?: { subdomain?: string; active?: boolean } | null;
};

async function loadPosts(full = false): Promise<Post[]> {
  const { data, error } = await db
    .from("blog_posts")
    .select("slug,title,excerpt,intro,content,cover_image_url,cover_image_alt,canonical_url,robots,category,author,published_at,updated_at,content_updated_at,publications(subdomain,active)")
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(full ? 50 : 1000);
  if (error) throw error;
  return ((data ?? []) as unknown as Post[]).filter(post => !noindex(post.robots) && post.publications?.subdomain !== "read" && publicArticleIssues(post).length === 0);
}

// deno-lint-ignore no-explicit-any
function postUrl(post: any) {
  const sub = post.publications?.active ? post.publications.subdomain : null;
  return sub ? `https://${sub}.usewok.com/${post.slug}` : `${SITE_ORIGIN}/blog/${post.slug}`;
}

function sitemap(posts: Post[], host = "usewok.com") {
  const urls = [
    ...STATIC_ROUTES.filter(() => host === "usewok.com").map(
      (route) =>
        `  <url>\n    <loc>${SITE_ORIGIN}${route.path}</loc>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`,
    ),
    // read.usewok.com holds importer copies (noindex), never search addresses.
    // deno-lint-ignore no-explicit-any
    ...posts.filter(post => new URL(postUrl(post)).hostname === host && (!post.canonical_url || post.canonical_url === postUrl(post))).map((post) => {
      const lastmod = post.content_updated_at || post.published_at;
      return `  <url>\n    <loc>${escapeXml(postUrl(post))}</loc>\n    <lastmod>${new Date(lastmod).toISOString()}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`;
    }),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

// Full article HTML (title excluded) so RSS importers receive the real article.
// deno-lint-ignore no-explicit-any
async function fullContent(post: any) {
  try {
    const html = importHtml(renderArticle(post, MD, { withTitle: false }), { headings: DEFAULT_HEADINGS }).replace(/]]>/g, "]]]]><![CDATA[>");
    const cover = coverOf(post);
    const media = cover && /^https?:/i.test(cover)
      ? `\n      <media:content url="${escapeXml(cover)}" medium="image" />`
      : "";
    return `      <content:encoded><![CDATA[${html}]]></content:encoded>${media}`;
  } catch (error) {
    console.error("Article import rendering failed", post.slug);
    throw error;
  }
}

async function rss(posts: Post[]) {
  const introText = (value: string | null) => value?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || null;
  const contents = await Promise.all(posts.map(fullContent));
  const items = posts
    .map((post, index) => {
      const link = postUrl(post);
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${new Date(post.published_at).toUTCString()}</pubDate>`,
        post.category ? `      <category>${escapeXml(post.category)}</category>` : null,
        post.author ? `      <author>${escapeXml(post.author)}</author>` : null,
        introText(post.intro) || post.excerpt
          ? `      <description>${escapeXml(introText(post.intro) || post.excerpt || "")}</description>`
          : null,
        contents[index],
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:media="http://search.yahoo.com/mrss/">\n  <channel>\n    <title>UseWok Blog</title>\n    <link>${SITE_ORIGIN}/blog</link>\n    <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />\n    <description>Notes on AI search visibility, public presence and how SaaS products get found.</description>\n    <language>en</language>\n    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${items}\n  </channel>\n</rss>\n`;
}

// Live article page for importers (Medium "Import a story", agents). Always
// current: rendered from the database on every request, no site publish needed.
// Heading format of the Medium copy. Internal setting MEDIUM_HEADING_MODE
// (semantic | compact | inline, default compact); a test variant can be forced
// per URL with ?headings=<mode> or a "--h-<mode>" slug suffix (works through
// read.usewok.com without changing its URLs).
const DEFAULT_HEADINGS: HeadingMode = HEADING_MODES.includes(Deno.env.get("MEDIUM_HEADING_MODE") as HeadingMode)
  ? Deno.env.get("MEDIUM_HEADING_MODE") as HeadingMode : "compact";
async function articlePage(slug: string, headings: HeadingMode = DEFAULT_HEADINGS) {
  const { data } = await db
    .from("blog_posts")
    .select("slug,title,excerpt,intro,content,cover_image_url,cover_image_alt,canonical_url,category,author,published_at,updated_at,publications(subdomain,active)")
    .eq("slug", slug)
    .eq("status", "published")
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (!data) return null;
  // deno-lint-ignore no-explicit-any
  const post = data as any;
  const canonical = articleUrl(post);
  const cover = coverOf(post);
  const description = plainText(post.intro || post.excerpt || post.content, 160);
  const body = importHtml(renderArticle(post, MD, { withTitle: true }), { headings, title: true });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(post.title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escapeHtml(post.title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${escapeHtml(canonical)}">
${cover && /^https?:/i.test(cover) ? `<meta property="og:image" content="${escapeHtml(cover)}">` : ""}
${post.published_at ? `<meta property="article:published_time" content="${escapeHtml(post.published_at)}">` : ""}
</head>
<body>
<article>
${body}
</article>
</body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const url = new URL(req.url);
  const articleSlug = url.searchParams.get("article") || url.pathname.match(/\/article\/([a-z0-9-]+)\/?$/i)?.[1];
  if (articleSlug) {
    try {
      const raw = articleSlug.replace(/\.html$/i, "");
      const variant = /--h-(semantic|compact|inline)$/i.exec(raw)?.[1] || url.searchParams.get("headings") || "";
      const mode = HEADING_MODES.includes(variant.toLowerCase() as HeadingMode) ? variant.toLowerCase() as HeadingMode : DEFAULT_HEADINGS;
      const html = await articlePage(raw.replace(/--h-(semantic|compact|inline)$/i, ""), mode);
      if (!html) return new Response("Article not found", { status: 404, headers: corsHeaders });
      return new Response(html, {
        headers: { ...corsHeaders, "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" },
      });
    } catch (error) {
      console.error("Article page failed", articleSlug, (error as Error)?.stack || error);
      return new Response("Article unavailable", { status: 500, headers: corsHeaders });
    }
  }
  const target = url.pathname.split("/").pop() || "";
  const wantsRss =
    url.searchParams.get("format") === "rss" || /^(rss|atom|feed)(\.xml)?$/i.test(target);

  try {
    if (!wantsRss) {
      const host = url.searchParams.get("host") || "usewok.com";
      if (host === "usewok.com") {
        const response = await fetch(`${SITE_ORIGIN}/sitemap.xml`, { redirect: "manual", signal: AbortSignal.timeout(15000) });
        if (!response.ok || !response.headers.get("content-type")?.includes("xml")) return new Response("Published sitemap unavailable", { status: 503, headers: corsHeaders });
        return new Response(await response.text(), { headers: { ...corsHeaders, "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" } });
      }
      const match = /^([a-z0-9-]+)\.usewok\.com$/.exec(host);
      if (!match || ["www","read","docs"].includes(match[1])) return new Response("Unknown publication", { status: 404, headers: corsHeaders });
      const { data: publication, error } = await db.from("publications").select("id").eq("subdomain",match[1]).eq("active",true).eq("domain_verified",true).maybeSingle();
      if (error) throw error;
      if (!publication) return new Response("Publication unavailable", { status: 404, headers: corsHeaders });
      const response = await fetch(`https://${host}/sitemaps/${match[1]}.xml`, { redirect: "manual", signal: AbortSignal.timeout(15000) });
      if (response.status !== 200 || !response.headers.get("content-type")?.includes("xml")) return new Response("Publication sitemap awaits valid direct hosting", { status: 503, headers: corsHeaders });
      return new Response(await response.text(), { headers: { ...corsHeaders, "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" } });
    }
    const posts = await loadPosts(wantsRss);
    const body = wantsRss ? await rss(posts) : sitemap(posts);
    return new Response(body, {
      headers: {
        "content-type": wantsRss ? "application/rss+xml; charset=utf-8" : "application/xml; charset=utf-8",
        "cache-control": "public, max-age=600, s-maxage=600",
        "access-control-allow-origin": "*",
        ...corsHeaders,
      },
    });
  } catch (_error) {
    return new Response("Feed unavailable", { status: 500, headers: corsHeaders });
  }
});
