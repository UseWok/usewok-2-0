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

const cloud = !!(process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]);
type DevMsg = { id: string; thread_id: string; sender: "user"; author: string; body: string; files: ReturnType<typeof cleanFiles>; created_at: string; sender_identity: null; avatar_url: null; kind: null };
type DevThread = { id: string; user_id: string; email: string; name: string; last_sender: "user"; admin_unread: boolean; admin_read_at: null; created_at: string; updated_at: string; messages: DevMsg[] };
const devThreads: DevThread[] = [];
function devList(userId: string) {
  return devThreads.filter((t) => t.user_id === userId).map((t) => ({ ...t, messages: t.messages.map((m) => ({ ...m })) }));
}
function devAdd(userId: string, name: string, threadId: string | null, body: string, files: ReturnType<typeof cleanFiles>) {
  let thread = threadId ? devThreads.find((t) => t.id === threadId && t.user_id === userId) : undefined;
  if (threadId && !thread) return null;
  const now = new Date().toISOString();
  if (!thread) {
    thread = { id: crypto.randomUUID(), user_id: userId, email: "", name, last_sender: "user", admin_unread: true, admin_read_at: null, created_at: now, updated_at: now, messages: [] };
    devThreads.unshift(thread);
  }
  thread.messages.push({ id: crypto.randomUUID(), thread_id: thread.id, sender: "user", author: name, body, files, created_at: now, sender_identity: null, avatar_url: null, kind: null });
  thread.updated_at = now;
  return thread.id;
}

export const Route = createFileRoute("/api/support")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { caller: c, cookie } = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        if (!cloud) return Response.json({ threads: devList(c.id) }, { headers: headers(cookie) });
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
        if (!cloud) {
          const existing = devList(c.id);
          const recent = existing.flatMap(t => t.messages).filter(m => Date.parse(m.created_at) > Date.now() - 3_600_000);
          if (recent.length >= 30 || (!parsed.data.thread && existing.length >= 10)) return Response.json({ error: 'rate_limited' }, { status: 429, headers: headers(cookie) });
          const id = devAdd(c.id, c.name, parsed.data.thread ?? null, body, files);
          if (!id) return Response.json({ error: "not_found" }, { status: 404, headers: noStore });
          return Response.json({ thread: id, threads: devList(c.id) }, { headers: headers(cookie) });
        }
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
