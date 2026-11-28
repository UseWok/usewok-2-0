import { createFileRoute } from "@tanstack/react-router";
import { accountCaller, requireWorkspaceOperation } from '@/lib/account-access.server';

// Each account's own UseWok AI discussions, kept in the cloud. The caller is identified by its bearer token only.
const MAX_BYTES = 1_500_000;
const noStore = { "cache-control": "private, no-store" };

async function caller(request: Request) {
  const c = await accountCaller(request);
  return c ? { id: c.user.id, admin: c.admin } : null;
}

export const Route = createFileRoute("/api/ai-chats")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await requireWorkspaceOperation(request); if (denied) return denied;
        const c = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        const { data } = await c.admin.from("ai_chats").select("chats").eq("user_id", c.id).maybeSingle();
        return Response.json({ chats: Array.isArray(data?.chats) ? data.chats : [] }, { headers: noStore });
      },
      PUT: async ({ request }) => {
        const denied = await requireWorkspaceOperation(request); if (denied) return denied;
        const c = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        const raw = await request.text();
        if (raw.length > MAX_BYTES) return Response.json({ error: "too_large" }, { status: 413, headers: noStore });
        let chats: unknown;
        try { chats = (JSON.parse(raw) as { chats?: unknown }).chats; } catch { chats = null; }
        if (!Array.isArray(chats) || chats.length > 60) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const { error } = await c.admin.from("ai_chats").upsert({ user_id: c.id, chats: chats as never, updated_at: new Date().toISOString() });
        if (error) { console.error(error.message); return Response.json({ error: "failed" }, { status: 500, headers: noStore }); }
        return Response.json({ ok: true }, { headers: noStore });
      },
    },
  },
});
