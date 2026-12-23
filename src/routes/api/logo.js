import { createFileRoute } from "@tanstack/react-router";

const DOMAIN = /^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const BLANK = Uint8Array.from(atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"), (c) => c.charCodeAt(0));

// Logo of a website, served from this site (no redirect, no third-party image host), so every page policy accepts it.
export const Route = createFileRoute("/api/logo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const domain = String(new URL(request.url).searchParams.get("domain") || "").trim().toLowerCase().replace(/^www\./, "");
        if (!DOMAIN.test(domain)) return new Response("Invalid domain", { status: 400 });
        const headers = { "cache-control": "public, max-age=604800", "access-control-allow-origin": "*", "x-content-type-options": "nosniff" };
        const res = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`).catch(() => null);
        const type = res?.headers.get("content-type") || "";
        if (!res?.ok || !type.startsWith("image/")) return new Response(BLANK, { headers: { ...headers, "content-type": "image/gif" } });
        return new Response(res.body, { headers: { ...headers, "content-type": type } });
      },
    },
  },
});