import { createFileRoute } from "@tanstack/react-router";
import { currentUser, readJson, unauthorized } from "@/lib/account.server";
import { listSessions, revokeSessions, touchSession } from "@/lib/sessions.server";

const NO_STORE = { headers: { "cache-control": "no-store" } };
const revoked = () => Response.json({ error: "revoked" }, { status: 401 });

// Settings → Security: the account's signed-in devices, and signing one or all others out.
export const Route = createFileRoute("/api/account_/sessions")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        if (!(await touchSession(context, user, request))) return revoked();
        if (new URL(request.url).searchParams.get("check") === "1") return new Response(null, { status: 204, ...NO_STORE });
        return Response.json({ email: user.email, sessions: await listSessions(context, user, request) }, NO_STORE);
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        if (!(await touchSession(context, user, request))) return revoked();
        const body = await readJson(request, 500);
        if (!(await revokeSessions(context, user, request, body?.revoke))) {
          return Response.json({ error: "Session not found." }, { status: 404 });
        }
        return Response.json({ email: user.email, sessions: await listSessions(context, user, request) }, NO_STORE);
      },
    },
  },
});