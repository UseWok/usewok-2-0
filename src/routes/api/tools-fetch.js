import { createFileRoute } from "@tanstack/react-router";
import { fetchSite } from "@/lib/site-fetch.server";

// Free tools: reads one public page as a browser or an AI crawler would.
export const Route = createFileRoute("/api/tools-fetch")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const q = new URL(request.url).searchParams;
        const url = (q.get("url") || "").slice(0, 2000);
        const ua = (q.get("ua") || "browser").slice(0, 20);
        const result = await fetchSite(url, ua);
        return Response.json(result, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});