import { createFileRoute } from "@tanstack/react-router";

// Browsers ask for /favicon.ico on their own; answer with the real icon instead of a full 404 page.
export const Route = createFileRoute("/favicon.ico")({
  server: {
    handlers: {
      GET: () => new Response(null, { status: 301, headers: { location: "/favicon-usewok.png?v=1", "cache-control": "public, max-age=86400" } }),
    },
  },
});