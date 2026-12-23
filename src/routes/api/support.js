import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, profileFor, readJson, unauthorized } from "@/lib/account.server";
import { shapeMessages, threadsDb, userMessage } from "@/lib/support-thread.server";

// The support messenger: conversations with the UseWok team, for signed-in accounts and for visitors
// (a visitor is identified by a random key kept on their device, stored here only as a hash).
const GUEST_RE = /^[a-f0-9]{32}$/;
const CLAIM_WINDOW_MS = 30 * 60 * 1000;
const GUEST_THREADS_MAX = 3;
const THREAD_MESSAGES_MAX = 300;

async function guestId(key) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`usewok-support:${key}`));
  return "guest:" + [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

async function caller(request, context) {
  const user = await currentUser(context);
  if (user) return { user, uid: user.id };
  const key = request.headers.get("x-tt-guest") || "";
  return GUEST_RE.test(key) ? { user: null, uid: await guestId(key) } : null;
}

function shape(t) {
  return { id: t.id, messages: shapeMessages(t.messages), updated_at: t.updated_date, admin_read_at: t.admin_read_at || null, user_read_at: t.user_read_at || null };
}

async function threadsOf(context, uid) {
  const list = await threadsDb(context).filter({ user_id: uid }, "-updated_date", 30);
  return list.map(shape);
}

// A conversation started before signing up follows the visitor into the account they just created.
// Signing in to an existing account leaves it on the device instead.
async function claim(context, user, key) {
  if (!GUEST_RE.test(key || "")) return false;
  if (!(Date.now() - Date.parse(user.created_date) < CLAIM_WINDOW_MS)) return false;
  const db = threadsDb(context);
  const list = await db.filter({ user_id: await guestId(key) }, "-updated_date", 10);
  if (!list.length) return false;
  const profile = await profileFor(context, user);
  const name = profile.name || user.full_name || "";
  await db.bulkUpdate(list.map((t) => ({ id: t.id, user_id: user.id, email: user.email, name })));
  return true;
}

export const Route = createFileRoute("/api/support")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const who = await caller(request, context);
        if (!who) return unauthorized();
        return Response.json({ threads: await threadsOf(context, who.uid) }, { headers: { "cache-control": "no-store" } });
      },
      POST: async ({ request, context }) => {
        const who = await caller(request, context);
        if (!who) return unauthorized();
        const body = await readJson(request, 20000);
        if (!body) return badRequest();

        if (body.action === "claim") {
          if (!who.user) return unauthorized();
          const claimed = await claim(context, who.user, body.guest);
          return Response.json({ claimed, threads: await threadsOf(context, who.uid) });
        }

        // the team's replies were seen on one device: every other device of the account stops showing them as new
        if (body.action === "seen") {
          if (typeof body.thread !== "string" || !body.thread) return badRequest();
          const db = threadsDb(context);
          const [found] = await db.filter({ id: body.thread, user_id: who.uid }, "-created_date", 1);
          if (found) await db.update(found.id, { user_read_at: new Date().toISOString() });
          return Response.json({ threads: await threadsOf(context, who.uid) });
        }

        const text = typeof body.body === "string" ? body.body.trim().slice(0, 4000) : "";
        const files = Array.isArray(body.files) ? body.files.slice(0, 5).map((f) => ({ n: String(f?.n || "file").slice(0, 120) })) : [];
        if (!text && !files.length) return badRequest();
        const db = threadsDb(context);
        const author = who.user ? who.user.full_name || who.user.email : "Visitor";
        const message = userMessage(author, text, files);
        let thread = null;
        if (typeof body.thread === "string" && body.thread) {
          const [found] = await db.filter({ id: body.thread, user_id: who.uid }, "-created_date", 1);
          if (found) {
            if ((found.messages || []).length >= THREAD_MESSAGES_MAX) return badRequest("This conversation is full. Please start a new one.");
            thread = await db.update(found.id, { messages: [...(found.messages || []), message], status: "open" });
          }
        }
        if (!thread) {
          if (who.user) {
            const profile = await profileFor(context, who.user);
            thread = await db.create({ user_id: who.uid, email: who.user.email, name: profile.name || who.user.full_name || "", status: "open", messages: [message] });
          } else {
            const existing = await db.filter({ user_id: who.uid }, "-created_date", GUEST_THREADS_MAX);
            if (existing.length >= GUEST_THREADS_MAX) return Response.json({ error: "Too many conversations." }, { status: 429 });
            thread = await db.create({ user_id: who.uid, email: "", name: "Visitor", status: "open", messages: [message] });
          }
        }
        return Response.json({ thread: thread.id, threads: await threadsOf(context, who.uid) });
      },
    },
  },
});