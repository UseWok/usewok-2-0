import { createFileRoute } from "@tanstack/react-router";
import { OPENAPI } from "@/lib/admin-api-docs";

export const Route = createFileRoute("/api/v1/openapi.json")({
  server: { handlers: { GET: async () => Response.json(OPENAPI, { headers: { "access-control-allow-origin": "*" } }) } },
});
