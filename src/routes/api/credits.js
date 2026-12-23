import { createFileRoute } from "@tanstack/react-router";
import { currentUser, profileFor, unauthorized } from "@/lib/account.server";
import { PACK_COMPETITORS } from "@/lib/entitlements";
import { membership } from "@/lib/workspace.server";
import { AI_PER_DAY, workspaceUsage } from "@/lib/usage.server";

// Plan of the signed-in account for the workspace scripts (Usage, Explorer and Defense limits).
// With ?ws=<workspace id>, also the workspace's usage of the month and today's AI questions (Settings → Usage).
export const Route = createFileRoute("/api/credits")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const profile = await profileFor(context, user);
        const plan = user.role === "admin" ? "business" : profile?.answers?.plan;
        const pack = PACK_COMPETITORS[plan] !== undefined ? plan : "free";
        const today = new Date().toISOString().slice(0, 10);
        const ai = {
          used: profile?.ai_day === today ? profile.ai_count || 0 : 0,
          limit: user.role === "admin" ? null : AI_PER_DAY,
        };
        const body = { pack, used: 0, allowance: 0, ai };
        const ws = new URL(request.url).searchParams.get("ws");
        if (ws) {
          const m = await membership(context, user, ws);
          if (m) body.usage = await workspaceUsage(context, m.workspace, pack);
        }
        return Response.json(body, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});