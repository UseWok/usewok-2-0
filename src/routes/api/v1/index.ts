import { createFileRoute } from "@tanstack/react-router";
import { QUICKSTART } from "@/lib/admin-api-docs";

export const Route = createFileRoute("/api/v1/")({
  server: { handlers: { GET: async () => new Response(QUICKSTART, { headers: { "content-type": "text/markdown; charset=utf-8", "access-control-allow-origin": "*" } }) } },
});
