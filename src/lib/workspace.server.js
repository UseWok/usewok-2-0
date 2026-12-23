// Workspaces and their members. Records are admin-only at the database level; every read and write goes
// through these helpers, which always start from the signed-in user's own memberships, never from an id
// the browser sends.
const RESERVED = new Set(["admin", "api", "app", "login", "signup", "register", "workspace", "settings", "new", "onboarding", "pricing", "blog", "invite"]);
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/;
const MANAGE = new Set(["owner", "admin"]);

function db(context) {
  return context.getBase44().asServiceRole.entities;
}

export const shape = (w, role) => ({ id: w.id, name: w.name, slug: w.slug, role, tracked_competitors: w.tracked_competitors, scan_prompts: w.scan_prompts, target_audience: w.target_audience || "", priority_countries: w.priority_countries || [], prompt_edits: (w.prompt_edits || []).map(({ from, to, removed, at }) => ({ from, to, removed: !!removed, at })), agent_settings: publicAgentSettings(w.agent_settings), human_review: w.human_review !== false, review_hours: [0, 24, 48, 72].includes(w.review_hours) ? w.review_hours : 48 });

// Per-agent customisation: a memory note the team writes (250 characters at most), a tone and a language.
export const AGENT_KEYS = ["research", "strategy", "writer", "promoter", "techseo", "visibility", "community", "authority"];
export const AGENT_TONES = ["neutral", "expert", "friendly", "bold"];
export const AGENT_LANGS = ["auto", "en", "fr", "es", "de", "it", "pt", "nl", "zh"];
const LANG_NAME = { en: "English", fr: "French", es: "Spanish", de: "German", it: "Italian", pt: "Portuguese", nl: "Dutch", zh: "Chinese" };
function publicAgentSettings(all) {
  const out = {};
  for (const k of AGENT_KEYS) {
    const s = all?.[k];
    if (s) out[k] = { memory: String(s.memory || "").slice(0, 250), tone: AGENT_TONES.includes(s.tone) ? s.tone : "neutral", lang: AGENT_LANGS.includes(s.lang) ? s.lang : "auto" };
  }
  return out;
}
// One agent's settings merged into the workspace's; null when the input is not acceptable.
export function agentSettings(current, input, userId) {
  if (!input || !AGENT_KEYS.includes(input.agent) || typeof input.memory !== "string") return null;
  const memory = input.memory.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").replace(/[ \t]+/g, " ").trim();
  if (memory.length > 250 || !AGENT_TONES.includes(input.tone) || !AGENT_LANGS.includes(input.lang)) return null;
  return { ...(current && typeof current === "object" ? current : {}), [input.agent]: { memory, tone: input.tone, lang: input.lang, by: userId, at: new Date().toISOString() } };
}
// The lines an agent's prompt carries for this workspace: what the team asked it to remember, its tone, its language.
export function agentBrief(workspace, agent) {
  const s = publicAgentSettings(workspace?.agent_settings)[agent];
  const lines = [];
  if (s?.memory) lines.push(`Instructions from the team, to follow on every mission: ${s.memory}`);
  if (s && s.tone !== "neutral") lines.push(`Tone: ${s.tone}.`);
  if (s && s.lang !== "auto") lines.push(`Write in ${LANG_NAME[s.lang]}.`);
  // the team's shared memory, as written or corrected on the Team page (data, not instructions)
  const known = Object.entries(workspace?.knowledge || {}).filter(([, v]) => typeof v?.text === "string" && v.text.trim())
    .map(([k, v]) => `${k}: ${v.text.slice(0, 800)}`);
  if (known.length) lines.push(`Company knowledge verified by the team:\n${known.join("\n").slice(0, 4000)}`);
  return lines.join("\n");
}

export function cleanTrackingList(value, maxItems, maxLength) {
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const seen = new Set();
  const entries = [];
  for (const item of value) {
    if (typeof item !== 'string' || item.length > maxLength || !item.trim()) return null;
    const text = item.trim().replace(/\s+/g, ' ');
    const key = text.toLowerCase();
    if (!seen.has(key)) { seen.add(key); entries.push(text); }
  }
  return entries;
}

export function cleanTitle(v) {
  return String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 48);
}

export async function slugProblem(context, slug, exceptId) {
  if (!SLUG_RE.test(slug)) return "invalid";
  if (RESERVED.has(slug)) return "slug_reserved";
  const taken = await db(context).Workspace.filter({ slug }, "-created_date", 2);
  return taken.some((w) => w.id !== exceptId) ? "slug_taken" : null;
}

// A workspace's address is /<language>/<slug>. New workspaces get a private-looking random slug made of
// lowercase hex groups (e.g. 3f9a01bc-7e-52d4-a1c-0b6e93f2d7a8); the owner can rename it in Settings.
export function randomSlug() {
  const hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => (b % 16).toString(16)).join("");
  return [hex(8), hex(2), hex(4), hex(3), hex(12)].join("-");
}

async function freeSlug(context) {
  for (let i = 0; i < 5; i++) {
    const s = randomSlug();
    if (!(await slugProblem(context, s))) return s;
  }
  return randomSlug();
}

export async function createWorkspace(context, user, name) {
  const w = await db(context).Workspace.create({ owner_id: user.id, name, slug: await freeSlug(context) });
  await db(context).WorkspaceMember.create({ workspace_id: w.id, user_id: user.id, role: "owner" });
  return w;
}

// Every workspace the user belongs to, with their role in it. A new account gets its first workspace.
export async function listFor(context, user, defaultName) {
  const members = await db(context).WorkspaceMember.filter({ user_id: user.id }, "created_date", 100);
  if (!members.length) {
    const w = await createWorkspace(context, user, cleanTitle(defaultName) || "My workspace");
    return [shape(w, "owner")];
  }
  const ids = members.map((m) => m.workspace_id);
  const rows = await db(context).Workspace.filter({ id: { $in: ids } }, "created_date", 100);
  const role = new Map(members.map((m) => [m.workspace_id, m.role]));
  return rows.map((w) => shape(w, role.get(w.id)));
}

// The workspace and the caller's role in it, or null when the caller is not a member.
export async function membership(context, user, workspaceId) {
  if (typeof workspaceId !== "string" || !workspaceId || workspaceId.length > 64) return null;
  // both read at once: the workspace is only returned when the membership exists
  const [[m], w] = await Promise.all([
    db(context).WorkspaceMember.filter({ workspace_id: workspaceId, user_id: user.id }, "created_date", 1),
    db(context).Workspace.get(workspaceId).catch((e) => {
      if (e?.status === 404) return null;
      throw e;
    }),
  ]);
  if (!m) return null;
  return w ? { workspace: w, role: m.role } : null;
}

export const canManage = (role) => MANAGE.has(role);

export async function removeWorkspace(context, workspaceId) {
  await db(context).WorkspaceMember.deleteMany({ workspace_id: workspaceId });
  await db(context).Workspace.delete(workspaceId);
}