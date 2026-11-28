import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { addMessage, cleanFiles, listThreads, supportCaller } from "@/lib/support.server";
import { sameOriginSupport, visitorIdentity } from "@/lib/support-visitor";

// The signed-in customer's own support conversations (bottom-right messenger).
const noStore = { "cache-control": "private, no-store" };
const Body = z.object({ thread: z.string().uuid().nullable().optional(), body: z.string().max(5000), files: z.array(z.unknown()).max(4).optional() });

async function caller(request: Request) {
  if (request.headers.has('authorization')) return { caller: await supportCaller(request), cookie: null };
  const visitor = await visitorIdentity(request);
  return { caller: { id: visitor.id, email: '', name: 'Visitor', admin: false }, cookie: visitor.cookie };
}
function headers(cookie: string | null) { return cookie ? { ...noStore, 'set-cookie': cookie } : noStore; }

export const Route = createFileRoute("/api/support")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { caller: c, cookie } = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        return Response.json({ threads: await listThreads({ userId: c.id }) }, { headers: headers(cookie) });
      },
      POST: async ({ request }) => {
        if (!sameOriginSupport(request)) return Response.json({ error: 'forbidden' }, { status: 403, headers: noStore });
        const { caller: c, cookie } = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        const raw = await request.text();
        if (raw.length > 1_650_000) return Response.json({ error: 'too_large' }, { status: 413, headers: noStore });
        let input: unknown; try { input = JSON.parse(raw); } catch { input = null; }
        const parsed = Body.safeParse(input);
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const body = parsed.data.body.trim(), files = cleanFiles(parsed.data.files);
        if (!body && !files.length) return Response.json({ error: "empty" }, { status: 400, headers: noStore });
        if (!request.headers.has('authorization')) {
          const existing = await listThreads({ userId: c.id }, 50);
          const recent = existing.flatMap(t => t.messages).filter(m => m.sender === 'user' && Date.parse(m.created_at) > Date.now() - 3_600_000);
          if (recent.length >= 30 || (!parsed.data.thread && existing.length >= 10)) return Response.json({ error: 'rate_limited' }, { status: 429, headers: headers(cookie) });
        }
        const id = await addMessage({ threadId: parsed.data.thread ?? null, caller: c, sender: "user", body, files });
        if (!id) return Response.json({ error: "not_found" }, { status: 404, headers: noStore });
        return Response.json({ thread: id, threads: await listThreads({ userId: c.id }) }, { headers: headers(cookie) });
      },
    },
  },
});
