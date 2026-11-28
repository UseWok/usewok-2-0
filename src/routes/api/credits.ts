import { createFileRoute } from "@tanstack/react-router";
import { accountAccess, accountCaller, PRIVATE_HEADERS } from "@/lib/account-access.server";
import { activePack, creditState } from "@/lib/server/credits.server";

// Real AI credit usage for the current month, read from the server ledger (never from the browser).
export const Route = createFileRoute("/api/credits")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: PRIVATE_HEADERS });
        const access = await accountAccess(c);
        if (access.redirect) return Response.json({ error: "restricted" }, { status: 403, headers: PRIVATE_HEADERS });
        const ws = c.profile.workspace_id;
        if (!ws) return Response.json({ error: "no_workspace" }, { status: 409, headers: PRIVATE_HEADERS });
        const st = await creditState(c.admin, ws, await activePack(c.admin, c.user.id));
        const available = Number(st.available);
        const used = Math.max(0, Math.min(st.allowance, st.allowance - available));
        const now = new Date();
        const resets = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
        return Response.json({ pack: st.pack, allowance: st.allowance, used: Math.round(used * 100) / 100, available, resets }, { headers: PRIVATE_HEADERS });
      },
    },
  },
});
