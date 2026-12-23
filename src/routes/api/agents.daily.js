import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { loadTeam } from "@/lib/team-load.server";
import { planDay, runTask, today } from "@/lib/agent-work.server";

// Called by the "Daily agent work" workflow: for every website that turned the daily work on, plans the day once, then
// moves its tasks forward. Each call works for about a minute and a half; the next one continues.
const BUDGET = 9e4;

export const Route = createFileRoute("/api/agents/daily")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });
        const E = context.getBase44().asServiceRole.entities, t0 = Date.now(), out = [];
        const sites = await E.Workspace.filter({ "agent_settings.daily": true, autopilot_paused: { $ne: true } }, "updated_date", 200);
        for (const ws of sites) {
          if (Date.now() - t0 > BUDGET) break;
          try {
            const [profile] = await E.AccountProfile.filter({ user_id: ws.owner_id }, "-updated_date", 1);
            const base = { context, E, ws, m: { workspace: ws, role: "owner" }, user: { id: ws.owner_id, role: "user" }, team: await loadTeam(E, ws, profile, false) };
            const planned = await planDay(base);
            const [task] = await E.AgentTask.filter({ workspace_id: ws.id, day: today(), status: "planned" }, "position", 1);
            const done = task ? await runTask(base, task) : null;
            out.push({ ws: ws.id, planned, task: done?.status || null });
          } catch (e) { out.push({ ws: ws.id, error: String(e.message).slice(0, 200) }); }
        }
        return Response.json({ sites: sites.length, worked: out });
      },
    },
  },
});