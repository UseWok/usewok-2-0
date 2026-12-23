import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, profileFor, readJson, unauthorized } from "@/lib/account.server";
import { agentSettings, canManage, cleanTitle, cleanTrackingList, createWorkspace, listFor, membership, removeWorkspace, shape, slugProblem } from "@/lib/workspace.server";
import { PACK_COMPETITORS } from "@/lib/entitlements";

const forbidden = () => Response.json({ error: "Not allowed." }, { status: 403 });
const notFound = () => Response.json({ error: "Workspace not found." }, { status: 404 });
const NO_STORE = { headers: { "cache-control": "no-store" } };
const oneLine = (v, max) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "").slice(0, max + 1);

// One rewording or removal of a tracked prompt, kept until the next scan picks it up.
// { from, to } rewords, { from, remove: true } removes, { from, clear: true } cancels the pending change.
function promptEdits(current, edit, userId) {
  const from = oneLine(edit?.from, 500);
  if (!from || from.length > 500) return null;
  const same = (e) => String(e?.from || "").trim().toLowerCase() === from.toLowerCase();
  const rest = (Array.isArray(current) ? current : []).filter((e) => !same(e));
  if (edit.clear === true) return rest;
  const at = new Date().toISOString();
  if (edit.remove === true) return [...rest, { from, to: "", removed: true, by: userId, at }].slice(-100);
  const to = oneLine(edit.to, 160);
  if (to.length < 3 || to.length > 160 || to.toLowerCase() === from.toLowerCase()) return null;
  return [...rest, { from, to, removed: false, by: userId, at }].slice(-100);
}

// The signed-in user's workspaces. A workspace id from the browser is only ever used after checking that the
// caller is a member of it; another workspace answers 404, exactly like one that does not exist.
export const Route = createFileRoute("/api/workspaces")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const profile = await profileFor(context, user);
        const workspaces = await listFor(context, user, profile.answers?.brand || profile.name);
        return Response.json({ workspaces }, NO_STORE);
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 2000);
        const name = cleanTitle(body?.name);
        if (!name) return badRequest("A workspace name is required.");
        const owned = await context.getBase44().asServiceRole.entities.WorkspaceMember.count({ user_id: user.id, role: "owner" });
        if (owned >= 20) return badRequest("Workspace limit reached.");
        const w = await createWorkspace(context, user, name);
        return Response.json({ workspace: shape(w, "owner") }, NO_STORE);
      },
      PATCH: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 2000);
        if (!body) return badRequest();
        const m = await membership(context, user, body.id);
        if (!m) return notFound();
        if (!canManage(m.role)) return forbidden();
        const patch = {};
        if (body.tracked_competitors !== undefined) {
          const profile = user.role === 'admin' ? null : await profileFor(context, user);
          const plan = user.role === 'admin' ? 'business' : profile?.answers?.plan;
          const limit = Object.hasOwn(PACK_COMPETITORS, plan) ? PACK_COMPETITORS[plan] : PACK_COMPETITORS.free;
          patch.tracked_competitors = cleanTrackingList(body.tracked_competitors, limit, 120);
          if (!patch.tracked_competitors) return badRequest(`Save up to ${limit} tracked competitors on this plan.`);
        }
        if (body.scan_prompts !== undefined) {
          patch.scan_prompts = cleanTrackingList(body.scan_prompts, 8, 160);
          if (!patch.scan_prompts) return badRequest('Save up to 8 questions, with 160 characters per question.');
        }
        if (body.target_audience !== undefined) {
          patch.target_audience = String(body.target_audience ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
        }
        if (body.priority_countries !== undefined) {
          if (!Array.isArray(body.priority_countries)) return badRequest("Choose up to 5 countries.");
          const known = new Set(["us", "gb", "fr", "de", "es", "it", "nl", "be", "ch", "ca", "au", "br", "in", "jp"]);
          const list = [...new Set(body.priority_countries.filter((c) => typeof c === "string" && known.has(c)))];
          if (list.length > 5) return badRequest("Choose up to 5 countries.");
          patch.priority_countries = list;
        }
        if (body.prompt_edit !== undefined) {
          const edits = promptEdits(m.workspace.prompt_edits, body.prompt_edit, user.id);
          if (!edits) return badRequest("Write the new prompt with 3 to 160 characters.");
          patch.prompt_edits = edits;
        }
        if (body.agent_setting !== undefined) {
          const next = agentSettings(m.workspace.agent_settings, body.agent_setting, user.id);
          if (!next) return badRequest("Keep the instructions under 250 characters.");
          patch.agent_settings = next;
        }
        if (body.name !== undefined) {
          patch.name = cleanTitle(body.name);
          if (!patch.name) return badRequest("invalid");
        }
        if (body.slug !== undefined) {
          const slug = String(body.slug).trim().toLowerCase();
          const problem = await slugProblem(context, slug, m.workspace.id);
          if (problem) return Response.json({ error: problem }, { status: problem === "slug_taken" ? 409 : 400 });
          patch.slug = slug;
        }
        // Autopilot or human review (with its window: 24, 48 or 72 hours, 0 for no time limit)
        if (body.review !== undefined) {
          const on = body.review?.on, hours = Number(body.review?.hours);
          if (typeof on !== "boolean" || (on && ![0, 24, 48, 72].includes(hours))) return badRequest("Choose autopilot or a review window.");
          const { setReview } = await import("@/lib/strategist.server");
          await setReview(context, m.workspace, on, hours);
          if (!Object.keys(patch).length) return Response.json({ workspace: shape(m.workspace, m.role) }, NO_STORE);
        }
        if (!Object.keys(patch).length) return badRequest();
        const w = await context.getBase44().asServiceRole.entities.Workspace.update(m.workspace.id, patch);
        return Response.json({ workspace: shape({ ...m.workspace, ...w, ...patch }, m.role) }, NO_STORE);
      },
      DELETE: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 2000);
        const m = await membership(context, user, body?.id);
        if (!m) return notFound();
        if (m.role !== "owner") return forbidden();
        if (body.confirm !== m.workspace.name) return badRequest("Type the workspace name to confirm.");
        const all = await listFor(context, user, "");
        if (all.length < 2) return badRequest("This is your only workspace.");
        await removeWorkspace(context, m.workspace.id);
        return Response.json({ ok: true }, NO_STORE);
      },
    },
  },
});