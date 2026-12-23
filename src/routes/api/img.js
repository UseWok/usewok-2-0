import { createFileRoute } from "@tanstack/react-router";

// Cover pictures of the demo contents, served from this site so the page policy never blocks them.
// Only Unsplash photo ids are accepted: this is not an open proxy.
const ID = /^photo-[\w-]{6,80}$/;

export const Route = createFileRoute("/api/img")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const p = new URL(request.url).searchParams;
        const id = String(p.get("id") || "");
        const w = Math.min(1600, Math.max(64, parseInt(p.get("w") || "800", 10) || 800));
        if (!ID.test(id)) return new Response("Invalid image", { status: 400 });
        const res = await fetch(`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`).catch(() => null);
        const type = res?.headers.get("content-type") || "";
        if (!res?.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
        return new Response(res.body, {
          headers: { "content-type": type, "cache-control": "public, max-age=2592000, immutable", "access-control-allow-origin": "*", "x-content-type-options": "nosniff" },
        });
      },
    },
  },
});