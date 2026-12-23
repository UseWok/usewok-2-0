import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { CAP_KEYS, KNOWLEDGE_KEYS } from "@/components/team/team-model";

const Ws = z.string().min(1).max(64);

async function access(context, wsId, write) {
  const { membership, canManage } = await import("@/lib/workspace.server");
  const m = await membership(context, context.user, wsId);
  if (!m) throw new Error("Website not found.");
  if (write && !canManage(m.role)) throw new Error("Only the website's owners and admins can change this.");
  return m.workspace;
}

/** The Team page: the agents, their work, the strategy, the shared memory and what the team may do. */
export const getTeam = createServerFn({ method: "GET" }).middleware([requireUser]).validator(z.object({ ws: Ws }))
  .handler(async ({ context, data }) => loadTeam(context, await access(context, data.ws)));

/** Technical AEO/SEO: the issues of the latest site audit, who owns each one and where it stands. */
export const getTechnical = createServerFn({ method: "GET" }).middleware([requireUser]).validator(z.object({ ws: Ws }))
  .handler(async ({ context, data }) => {
    const ws = await access(context, data.ws);
    const [{ buildTechnical }, audits] = await Promise.all([
      import("@/lib/technical.server"),
      context.getBase44().asServiceRole.entities.SiteAudit.filter({ workspace_id: ws.id, status: "ok" }, "-checked_at", 2),
    ]);
    return buildTechnical({ ws, audits, now: Date.now(), demo: context.user.role === "admin" });
  });

/** Talk to one agent: a short answer from what the team knows; a new fact about the company goes to the shared memory. */
export const askAgent = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ ws: Ws, agent: z.enum(["aura", "atlas", "nova", "orbit", "pulse"]),
    messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(1500) })).min(1).max(24) }))
  .handler(async ({ context, data }) => {
    const ws = await access(context, data.ws);
    const [team, { askAgent: run }] = await Promise.all([loadTeam(context, ws), import("@/lib/team-ask.server")]);
    return run(context, ws, team, data);
  });

async function loadTeam(context, ws) {
  const [{ loadTeam: load }, { profileFor }] = await Promise.all([import("@/lib/team-load.server"), import("@/lib/account.server")]);
  return load(context.getBase44().asServiceRole.entities, ws, await profileFor(context, context.user), context.user.role === "admin");
}

/** Confirm several automatic memories at once, exactly as the team found them. */
export const confirmKnowledge = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ ws: Ws, items: z.array(z.object({ key: z.enum(KNOWLEDGE_KEYS), text: z.string().trim().min(1).max(800) })).min(1).max(KNOWLEDGE_KEYS.length) }))
  .handler(async ({ context, data }) => {
    const ws = await access(context, data.ws, true), at = new Date().toISOString();
    const knowledge = { ...(ws.knowledge || {}), ...Object.fromEntries(data.items.map((i) => [i.key, { text: i.text, by: context.user.id, at }])) };
    await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, { knowledge });
    return { ok: true };
  });

/** Write or correct one category of the team's shared memory (empty text restores the automatic one). */
export const saveKnowledge = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ ws: Ws, key: z.enum(KNOWLEDGE_KEYS), text: z.string().max(800) }))
  .handler(async ({ context, data }) => {
    const ws = await access(context, data.ws, true);
    const text = data.text.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim();
    const knowledge = { ...(ws.knowledge || {}) };
    if (text) knowledge[data.key] = { text, by: context.user.id, at: new Date().toISOString() };
    else delete knowledge[data.key];
    await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, { knowledge });
    return { ok: true };
  });

/** Pause or resume the whole autopilot, or one capability. */
export const setAutonomy = createServerFn({ method: "POST" }).middleware([requireUser])
  .validator(z.object({ ws: Ws, paused: z.boolean().optional(), cap: z.enum(CAP_KEYS).optional(), off: z.boolean().optional() }))
  .handler(async ({ context, data }) => {
    const ws = await access(context, data.ws, true);
    const patch = {};
    if (data.paused != null) patch.autopilot_paused = data.paused;
    if (data.cap && data.off != null) {
      const off = new Set(ws.capabilities_off || []);
      data.off ? off.add(data.cap) : off.delete(data.cap);
      patch.capabilities_off = [...off];
    }
    if (Object.keys(patch).length) await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, patch);
    return { ok: true };
  });