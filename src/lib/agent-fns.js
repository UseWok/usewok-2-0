import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const Ws = z.object({ ws: z.string().min(1).max(64) });
const RUNS = { admin: 40, user: 6 }; // tasks started per website and day

async function base(context, wsId, write) {
  const [{ membership, canManage }, { profileFor }] = await Promise.all([import("@/lib/workspace.server"), import("@/lib/account.server")]);
  const m = await membership(context, context.user, wsId);
  if (!m) throw new Error("Website not found.");
  if (write && !canManage(m.role)) throw new Error("Only the website's owners and admins can start the team.");
  return { context, user: context.user, m, ws: m.workspace, E: context.getBase44().asServiceRole.entities, profile: () => profileFor(context, context.user) };
}
async function working(context, wsId) {
  const b = await base(context, wsId, true);
  if (b.ws.autopilot_paused) throw new Error("The team is paused.");
  const { loadTeam } = await import("@/lib/team-load.server");
  return { ...b, team: await loadTeam(b.E, b.ws, await b.profile(), context.user.role === "admin") };
}
// an administrator reads the provider's exact reason; a customer a plain sentence
const reason = (context, e) => (context.user.role === "admin" || /paused|already running|Hourly/.test(e.message) ? String(e.message).slice(0, 300) : "The team could not work right now. Please try again later.");

/** The tasks of the last seven days, today first. */
export const getTasks = createServerFn({ method: "GET" }).middleware([requireUser]).validator(Ws).handler(async ({ context, data }) => {
  const { E, ws } = await base(context, data.ws);
  const since = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10), old = Date.now() - 15 * 6e4;
  const rows = await E.AgentTask.filter({ workspace_id: ws.id, day: { $gte: since } }, "-day", 100);
  return {
    today: new Date().toISOString().slice(0, 10), daily: !!ws.agent_settings?.daily,
    tasks: rows.map(({ id, agent, day, position, title, why, status, first, summary, steps, started_at, finished_at }) => {
      const lost = status === "running" && Date.parse(started_at || 0) < old;
      return { id, agent, day, position, title, why, first: !!first, steps: steps || [], started_at, finished_at, status: lost ? "failed" : status, summary: lost ? "Interrupted before the end." : summary };
    }).sort((a, b) => b.day.localeCompare(a.day) || a.position - b.position),
  };
});

export const planToday = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Ws).handler(async ({ context, data }) => {
  try { const b = await working(context, data.ws); return { planned: await (await import("@/lib/agent-work.server")).planDay(b) }; }
  catch (e) { return { error: reason(context, e) }; }
});

export const runAgentTask = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Ws.extend({ id: z.string().min(1).max(64) })).handler(async ({ context, data }) => {
  try {
    const b = await working(context, data.ws), day = new Date().toISOString().slice(0, 10);
    const [task] = await b.E.AgentTask.filter({ id: data.id, workspace_id: b.ws.id }, "-created_date", 1);
    if (!task) return { error: "This task no longer exists." };
    if (await b.E.AgentTask.count({ workspace_id: b.ws.id, started_at: { $gte: `${day}T00:00:00.000Z` } }) >= (RUNS[context.user.role] || RUNS.user)) return { error: "The team reached its number of tasks for today." };
    // an interrupted run can be started again
    if (task.status === "running" && Date.now() - Date.parse(task.started_at || 0) > 15 * 6e4) await b.E.AgentTask.update(task.id, { status: "failed" });
    const r = await (await import("@/lib/agent-work.server")).runTask(b, task);
    return { status: r.status };
  } catch (e) { return { error: reason(context, e) }; }
});

export const removeTask = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Ws.extend({ id: z.string().min(1).max(64) })).handler(async ({ context, data }) => {
  const { E, ws } = await base(context, data.ws, true);
  await E.AgentTask.deleteMany({ id: data.id, workspace_id: ws.id, status: { $ne: "running" } });
  return { ok: true };
});

/** Turns the automatic daily work on or off for the website. */
export const setDaily = createServerFn({ method: "POST" }).middleware([requireUser]).validator(Ws.extend({ on: z.boolean() })).handler(async ({ context, data }) => {
  const { E, ws } = await base(context, data.ws, true);
  await E.Workspace.update(ws.id, { agent_settings: { ...(ws.agent_settings || {}), daily: data.on } });
  return { ok: true };
});