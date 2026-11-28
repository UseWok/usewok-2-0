import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { addMessage, cleanFiles, listThreads, supportCaller } from "@/lib/support.server";

// The signed-in customer's own support conversations (bottom-right messenger).
const noStore = { "cache-control": "private, no-store" };
const Body = z.object({ thread: z.string().uuid().nullable().optional(), body: z.string().max(5000), files: z.array(z.unknown()).max(4).optional() });

export const Route = createFileRoute("/api/support")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        return Response.json({ threads: await listThreads({ userId: c.id }) }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await supportCaller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const body = parsed.data.body.trim(), files = cleanFiles(parsed.data.files);
        if (!body && !files.length) return Response.json({ error: "empty" }, { status: 400, headers: noStore });
        const id = await addMessage({ threadId: parsed.data.thread ?? null, caller: c, sender: "user", body, files });
        if (!id) return Response.json({ error: "not_found" }, { status: 404, headers: noStore });
        return Response.json({ thread: id, threads: await listThreads({ userId: c.id }) }, { headers: noStore });
      },
    },
  },
});
