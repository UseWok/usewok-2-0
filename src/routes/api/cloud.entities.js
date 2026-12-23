import { createFileRoute } from "@tanstack/react-router";

// Record access for the few screens that read or write records straight from the browser (admin guides and notes,
// the session watcher). The caller's own rights apply: records are admin-only unless their kind says otherwise.
const OPS = new Set(["list", "filter", "get", "count", "create", "update", "delete"]);

export const Route = createFileRoute("/api/cloud/entities")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const text = await request.text();
        let input;
        try { input = text.length <= 400000 ? JSON.parse(text) : null; } catch { input = null; }
        const { entity, op, args } = input || {};
        if (typeof entity !== "string" || !/^[A-Z][A-Za-z]{1,40}$/.test(entity) || entity === "User" || !OPS.has(op) || !Array.isArray(args) || args.length > 4) {
          return Response.json({ error: "Invalid request." }, { status: 400 });
        }
        try {
          const result = await context.getBase44().entities[entity][op](...args);
          return Response.json({ result }, { headers: { "cache-control": "no-store" } });
        } catch (error) {
          const status = Number(error?.status) || 500;
          return Response.json({ error: status >= 500 ? "Something went wrong." : error.message }, { status });
        }
      },
    },
  },
});
