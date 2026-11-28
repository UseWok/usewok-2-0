import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { supportCaller } from "@/lib/support.server";

const noStore = { "cache-control": "private, no-store" };
const Deliverable = z.object({
  kind: z.enum(["article", "social", "directory", "mention"]),
  title: z.string().max(300).default(""),
  url: z.string().url().max(2000).nullable().optional(),
  platform: z.string().max(80).nullable().optional(),
  resource_id: z.string().uuid().nullable().optional(),
  status: z.enum(["scheduled", "published"]).default("published"),
  scheduled_for: z.string().datetime().optional(),
});
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("pack"), user: z.string().uuid(), pack: z.enum(["auto", "free", "starter", "pro", "business"]) }),
  z.object({ action: z.literal("add"), user: z.string().uuid(), item: Deliverable }),
  z.object({ action: z.literal("update"), id: z.string().uuid(), item: Deliverable.partial() }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
]);

export const Route = createFileRoute("/api/admin/customers")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { listCustomers } = await import("@/lib/server/customers.server");
        const { data: dirs } = await supabaseAdmin.from("delivery_resources").select("id,name,logo_url").eq("resource_type", "directory").eq("active", true).order("priority", { ascending: false });
        return Response.json({ ...(await listCustomers(supabaseAdmin)), directories: dirs ?? [] }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const { supabaseAdmin: a } = await import("@/integrations/supabase/client.server");
        const d = parsed.data;
        let error: unknown = null;
        if (d.action === "pack") {
          ({ error } = await a.from("profiles").update({ pack_override: d.pack === "auto" ? null : d.pack }).eq("id", d.user));
        } else if (d.action === "add") {
          const { data: p } = await a.from("profiles").select("workspace_id").eq("id", d.user).maybeSingle();
          if (!p?.workspace_id) return Response.json({ error: "no_workspace" }, { status: 400, headers: noStore });
          const at = d.item.scheduled_for ?? new Date().toISOString();
          ({ error } = await a.from("workspace_deliverables").insert({
            user_id: d.user, workspace_id: p.workspace_id, kind: d.item.kind, title: d.item.title,
            url: d.item.url ?? null, platform: d.item.platform ?? null, resource_id: d.item.resource_id ?? null,
            status: d.item.status, scheduled_for: at, published_at: d.item.status === "published" ? at : null,
          }));
        } else if (d.action === "update") {
          const patch = { ...Object.fromEntries(Object.entries(d.item).filter(([, v]) => v !== undefined)) as { status?: string; title?: string; url?: string | null }, updated_at: new Date().toISOString(), ...(d.item.status === "published" ? { published_at: new Date().toISOString() } : {}) };
          ({ error } = await a.from("workspace_deliverables").update(patch).eq("id", d.id));
        } else {
          ({ error } = await a.from("workspace_deliverables").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", d.id));
        }
        if (error) return Response.json({ error: "save_failed" }, { status: 500, headers: noStore });
        return Response.json({ ok: true }, { headers: noStore });
      },
    },
  },
});
