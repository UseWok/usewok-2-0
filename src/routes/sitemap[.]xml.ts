import { createFileRoute } from "@tanstack/react-router";
import { liveArticles } from "@/lib/editorial.server";

const BASE = "https://usewok.com";
const PAGES = ["/", "/pricing", "/blog", "/mission", "/affiliate", "/contact", "/privacy", "/terms"];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Public pages plus every live article on its own canonical URL; lastmod only from the article's own edit date.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const rows = await liveArticles();
        const urls = PAGES.map((p) => `<url><loc>${BASE}${p}</loc></url>`).concat(
          rows.filter((a) => !a.canonical_url || a.canonical_url.startsWith(BASE + "/blog/"))
            .map((a) => `<url><loc>${BASE}/blog/${esc(a.slug)}</loc><lastmod>${a.updated_at.slice(0, 10)}</lastmod></url>`),
        );
        return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`, {
          headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" },
        });
      },
    },
  },
});
