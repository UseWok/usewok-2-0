import { createFileRoute } from "@tanstack/react-router";
import { accountAccess, accountCaller, PRIVATE_HEADERS } from "@/lib/account-access.server";
import { activePack } from "@/lib/server/credits.server";

// The signed-in workspace's real deliveries (articles, social posts, directories, mentions).
// Directory platform names and URLs are never sent: customers only see "Directory" and its logo.
export const Route = createFileRoute("/api/deliverables")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: PRIVATE_HEADERS });
        const access = await accountAccess(c);
        if (access.redirect) return Response.json({ error: "restricted" }, { status: 403, headers: PRIVATE_HEADERS });
        const ws = c.profile.workspace_id;
        if (!ws) return Response.json({ error: "no_workspace" }, { status: 409, headers: PRIVATE_HEADERS });
        const { publicDeliverable } = await import("@/lib/server/customers.server");
        const { data } = await c.admin.from("workspace_deliverables").select("*").eq("workspace_id", ws).neq("status", "cancelled").order("scheduled_for").limit(2000);
        const resIds = [...new Set((data ?? []).map((d: any) => d.resource_id).filter(Boolean))];
        const { data: res } = resIds.length ? await c.admin.from("delivery_resources").select("id,logo_url").in("id", resIds) : { data: [] as any[] };
        const logo = new Map((res ?? []).map((r: any) => [r.id, r.logo_url]));
        const items = (data ?? []).map((d: any) => publicDeliverable(d, (logo.get(d.resource_id) as string) ?? null));
        return Response.json({ pack: await activePack(c.admin, c.user.id), items }, { headers: PRIVATE_HEADERS });
      },
    },
  },
});
