import { createFileRoute } from "@tanstack/react-router";

// Competitor logos for the saved workspace page, whose security policy only allows same-origin images.
// Fetches the domain's genuine favicon server-side; never substitutes the UseWok logo (404 → page shows a neutral fallback).
const DOMAIN = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

export const Route = createFileRoute("/api/logo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const domain = (new URL(request.url).searchParams.get("domain") ?? "").trim().toLowerCase().replace(/^www\./, "");
        if (!DOMAIN.test(domain)) return new Response("Bad domain", { status: 400 });
        const sources = [
          `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(domain)}`,
          `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`,
        ];
        for (const src of sources) {
          try {
            const res = await fetch(src, { signal: AbortSignal.timeout(4000), redirect: "follow" });
            const type = res.headers.get("content-type") ?? "";
            if (!res.ok || !/^image\//.test(type)) continue;
            const buf = await res.arrayBuffer();
            // Google answers unknown domains with a tiny generic globe; skip it so the neutral fallback shows.
            if (buf.byteLength < 120 || buf.byteLength > 256 * 1024) continue;
            return new Response(buf, { headers: { "content-type": type, "cache-control": "public, max-age=604800, stale-while-revalidate=2592000", "x-content-type-options": "nosniff" } });
          } catch { /* next source */ }
        }
        return new Response("Not found", { status: 404, headers: { "cache-control": "public, max-age=86400" } });
      },
    },
  },
});
