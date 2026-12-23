import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { adminMessages, adminUnread, shapeMessages, threadsDb } from "@/lib/support-thread.server";

const APP_URL = "https://sociable-pixel-port-flow.base44.app";

// Admin inbox for the messenger: every conversation (accounts and visitors), marking read, replying.
async function allThreads(context) {
  const list = await threadsDb(context).list("-updated_date", 200);
  return list.map((t) => ({
    id: t.id,
    email: t.email || (String(t.user_id).startsWith("guest:") ? "Visitor (not signed in)" : ""),
    name: t.name || "",
    messages: shapeMessages(t.messages),
    admin_unread: adminUnread(t),
    updated_at: t.updated_date,
  }));
}

async function requireAdmin(context) {
  const user = await currentUser(context);
  if (!user) return { error: unauthorized() };
  if (user.role !== "admin") return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  return { user };
}

export const Route = createFileRoute("/api/admin/support")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const { error } = await requireAdmin(context);
        if (error) return error;
        return Response.json({ threads: await allThreads(context) }, { headers: { "cache-control": "no-store" } });
      },
      POST: async ({ request, context }) => {
        const { error } = await requireAdmin(context);
        if (error) return error;
        const body = await readJson(request, 40000);
        if (!body || typeof body.thread !== "string") return badRequest();
        const db = threadsDb(context);
        const thread = await db.get(body.thread).catch((e) => (e?.status === 404 ? null : Promise.reject(e)));
        if (!thread) return Response.json({ error: "Not found" }, { status: 404 });
        const now = new Date().toISOString();
        if (body.action === "read") {
          await db.update(thread.id, { admin_read_at: now });
        } else if (body.action === "reply") {
          const text = typeof body.body === "string" ? body.body.trim().slice(0, 4000) : "";
          const files = Array.isArray(body.files)
            ? body.files.slice(0, 5).map((f) => ({ n: String(f?.n || "file").slice(0, 120), ...(typeof f?.url === "string" && /^https:\/\//.test(f.url) ? { url: f.url.slice(0, 600) } : {}), ...(f?.img ? { img: true } : {}) }))
            : [];
          if (!text && !files.length) return badRequest();
          const added = adminMessages(thread, body.identity, text, files);
          await db.update(thread.id, { messages: [...(thread.messages || []), ...added], admin_read_at: now, status: "open" });
          // Email only the reply to a signed-in account (visitors have no verified address); a failed send never blocks the reply.
          if (text && thread.email && !String(thread.user_id).startsWith("guest:")) {
            const reply = added[added.length - 1];
            const first = (thread.messages || []).find((m) => m.sender === "user" && m.body);
            await context.getBase44().asServiceRole.integrations.Core.SendEmail({
              to: thread.email,
              template_name: "SupportReply",
              category: "transactional",
              variables: {
                first_message: String(first?.body || "Your conversation with UseWok").replace(/\s+/g, " ").trim().slice(0, 120),
                agent_name: reply.author,
                agent_avatar: `${APP_URL}${reply.avatar_url}`,
                reply_text: text,
              },
            }).catch((e) => console.error("Support reply email failed:", e?.message));
          }
        } else {
          return badRequest();
        }
        return Response.json({ threads: await allThreads(context) });
      },
    },
  },
});