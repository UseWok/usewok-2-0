import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { addMessage, cleanFiles, listThreads, supportCaller } from "@/lib/support.server";

// Admin inbox: every support conversation, replies and read state. Admins only (user_roles).
const noStore = { "cache-control": "private, no-store" };
const Body = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("reply"),
    thread: z.string().uuid(),
    body: z.string().max(5000).default(""),
    files: z.array(z.unknown()).max(4).optional(),
    identity: z.enum(["founder", "team"]).default("team"),
  }),
  z.object({ action: z.literal("read"), thread: z.string().uuid() }),
]);

export const Route = createFileRoute("/api/admin/support")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        return Response.json({ threads: await listThreads({}, 200) }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c?.admin) return Response.json({ error: "forbidden" }, { status: c ? 403 : 401, headers: noStore });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        if (parsed.data.action === "read") {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.from("support_threads").update({ admin_unread: false, admin_read_at: new Date().toISOString() }).eq("id", parsed.data.thread);
          if (error) throw error;
        } else {
          const body = parsed.data.body.trim();
          const files = cleanFiles(parsed.data.files);
          if (!body && !files.length) return Response.json({ error: "empty" }, { status: 400, headers: noStore });
          const id = await addMessage({ threadId: parsed.data.thread, caller: c, sender: "admin", body, files, identity: parsed.data.identity });
          if (!id) return Response.json({ error: "not_found" }, { status: 404, headers: noStore });
        }
        return Response.json({ threads: await listThreads({}, 200) }, { headers: noStore });
      },
    },
  },
});
