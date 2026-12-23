import { createFileRoute } from "@tanstack/react-router";
import { adminCaller as supportCaller } from "@/cloud/admin-caller.server";

// Admin-only management of the single UseWok API key. The full key is returned once, at generation.
const noStore = { "cache-control": "private, no-store" };
const guard = async (request: Request) => {
  const c = await supportCaller(request);
  return c?.admin ? c : Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
};

export const Route = createFileRoute("/api/admin/api-key")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await guard(request); if (c instanceof Response) return c;
        const m = await import("@/lib/server/admin-api.server");
        return Response.json({ key: await m.currentKey() }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await guard(request); if (c instanceof Response) return c;
        const m = await import("@/lib/server/admin-api.server");
        return Response.json({ key: await m.generateKey(c.id), current: await m.currentKey() }, { headers: noStore });
      },
      DELETE: async ({ request }) => {
        const c = await guard(request); if (c instanceof Response) return c;
        const m = await import("@/lib/server/admin-api.server");
        await m.revokeKeys();
        return Response.json({ ok: true }, { headers: noStore });
      },
    },
  },
});
