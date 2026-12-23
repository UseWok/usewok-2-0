import { createFileRoute } from "@tanstack/react-router";
import { FREE_TOOLS } from "@/lib/free-tools";

const BASE = "https://usewok.com";
const PAGES = ["/", "/pricing", "/tools", ...FREE_TOOLS.map((t) => `/tools/${t.slug}`), "/blog", "/mission", "/affiliate", "/contact", "/privacy", "/terms"];

// Public pages of the site, on their canonical URLs.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = PAGES.map((p) => `<url><loc>${BASE}${p}</loc></url>`);
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
          { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" } },
        );
      },
    },
  },
});