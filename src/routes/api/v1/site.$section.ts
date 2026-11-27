import { createFileRoute } from "@tanstack/react-router";

// /api/v1/site/{notifications|whats-new|promotions|plans}: GET list, POST create/update ({id?}), DELETE ?id=
export const Route = createFileRoute("/api/v1/site/$section")({
  server: {
    handlers: {
      OPTIONS: async () => { const { CORS } = await import("@/lib/server/admin-api.server"); return new Response(null, { status: 204, headers: CORS }); },
      GET: async ({ request, params }) => run(request, params.section, "GET"),
      POST: async ({ request, params }) => run(request, params.section, "POST"),
      PATCH: async ({ request, params }) => run(request, params.section, "POST"),
      DELETE: async ({ request, params }) => run(request, params.section, "DELETE"),
    },
  },
});

async function run(request: Request, section: string, method: string) {
  const api = await import("@/lib/server/admin-api.server");
  const c = await api.authorize(request); if (c instanceof Response) return c;
  const d = await import("@/lib/server/admin-draft.server");
  const key = section === "plans" ? "plans" : d.SECTIONS[section];
  let res: Response;
  try {
    if (!key) res = api.fail(404, "not_found", "Unknown section. Use notifications, whats-new, promotions or plans.");
    else if (method === "GET") { const { payload } = await d.readDraft(); res = api.ok(key === "plans" ? payload["plans"]?.value : payload[key]); }
    else if (method === "DELETE") {
      const id = new URL(request.url).searchParams.get("id");
      if (!id || key === "plans") res = api.fail(400, "invalid", "Query parameter 'id' is required.");
      else { await d.mutate("delete", key, { id }); res = api.ok({ deleted: id }); }
    } else {
      const { text, json } = await api.readJson(request);
      if (!json) res = api.fail(400, "invalid", "JSON object body required.");
      else res = await api.idempotent(request, text, async () => {
        if (key === "plans") { const n = await d.mutate("plans", null, json); return api.ok(n["plans"].value); }
        const n = await d.mutate("save", key, json);
        const id = (json["id"] as string) || n[key][n[key].length - 1]?.id;
        return api.ok(n[key].find((r: { id: string }) => r.id === id), json["id"] ? 200 : 201);
      });
    }
  } catch (e) { res = api.fail(400, "invalid", e instanceof Error ? e.message : "Request failed."); }
  await api.audit(c, request, res.status, section);
  return res;
}
