import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { addMessage, listThreads, supportCaller } from "@/lib/support.server";

// Admin inbox: every support conversation, replies and read state. Admins only (user_roles).
const noStore = { "cache-control": "private, no-store" };
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("reply"), thread: z.string().uuid(), body: z.string().trim().min(1).max(5000) }),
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
          await supabaseAdmin.from("support_threads").update({ admin_unread: false }).eq("id", parsed.data.thread);
        } else {
          const id = await addMessage({ threadId: parsed.data.thread, caller: c, sender: "admin", body: parsed.data.body, files: [] });
          if (!id) return Response.json({ error: "not_found" }, { status: 404, headers: noStore });
        }
        return Response.json({ threads: await listThreads({}, 200) }, { headers: noStore });
      },
    },
  },
});
