import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { nextUsername, prettyName, usernameBase, workspaceTitle } from "@/lib/account-defaults";

// The signed-in account's own profile for the saved workspace page (name and photo).
// The caller is identified only by its bearer token, validated here; nothing is read from the request body
// except the new display name.
const AVATAR_HOSTS = /(^|\.)(googleusercontent\.com|gravatar\.com|githubusercontent\.com|lovable\.dev|lovable\.app)$/;
const MAX_AVATAR_BYTES = 512 * 1024;

async function caller(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  return { user: data.user, admin: supabaseAdmin };
}

// The page only allows data: images, so the provider photo is fetched here and returned inline.
async function inlineAvatar(raw: unknown): Promise<string> {
  if (typeof raw !== "string" || !raw) return "";
  if (raw.startsWith("data:image/")) return raw.length <= MAX_AVATAR_BYTES * 1.4 ? raw : "";
  let url: URL;
  try { url = new URL(raw); } catch { return ""; }
  if (url.protocol !== "https:" || !AVATAR_HOSTS.test(url.hostname)) return "";
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(png|jpe?g|webp|gif)/.test(type)) return "";
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.byteLength > MAX_AVATAR_BYTES) return "";
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return `data:${type.split(";")[0]};base64,${btoa(bin)}`;
  } catch {
    return "";
  }
}

const Body = z.object({ name: z.string().trim().min(1).max(64).optional(), username: z.string().trim().regex(/^[a-zA-Z0-9_.-]{3,32}$/).optional() });
const noStore = { "cache-control": "private, no-store" };

export const Route = createFileRoute("/api/account")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        const meta = (c.user.user_metadata ?? {}) as Record<string, unknown>;
        const email = c.user.email ?? "";
        const { data: profile } = await c.admin.from("profiles").select("display_name, avatar_url, username").eq("id", c.user.id).maybeSingle();
        const name = profile?.display_name || prettyName(email);
        let username = profile?.username ?? "";
        if (!username) {
          // first visit: the part before @, with 1, 2, 3… when another account already has it
          const base = usernameBase(email);
          for (let attempt = 0; attempt < 5 && !username; attempt++) {
            const { data: taken } = await c.admin.from("profiles").select("username").ilike("username", `${base}%`);
            const candidate = nextUsername(base, (taken ?? []).map((t) => t.username ?? "").filter(Boolean));
            const { error } = await c.admin.from("profiles").upsert({ id: c.user.id, email, username: candidate }, { onConflict: "id" });
            if (!error) username = candidate;
          }
        }
        const avatar = await inlineAvatar(profile?.avatar_url || meta["avatar_url"] || meta["picture"]);
        return Response.json({ name, email, avatar, username, workspace: workspaceTitle(email) }, { headers: noStore });
      },
      POST: async ({ request }) => {
        const c = await caller(request);
        if (!c) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
        const patch: { display_name?: string; username?: string } = {};
        if (parsed.data.name) patch.display_name = parsed.data.name;
        if (parsed.data.username) {
          const { data: other } = await c.admin.from("profiles").select("id").ilike("username", parsed.data.username).neq("id", c.user.id).limit(1);
          if (other && other.length) return Response.json({ error: "username_taken" }, { status: 409, headers: noStore });
          patch.username = parsed.data.username;
        }
        if (!Object.keys(patch).length) return Response.json({ ok: true }, { headers: noStore });
        const { error } = await c.admin.from("profiles").update(patch).eq("id", c.user.id);
        if (error) { console.error(error); return Response.json({ error: "failed" }, { status: 500, headers: noStore }); }
        return Response.json({ ok: true }, { headers: noStore });
      },
      // Sign out: revoke this session's refresh tokens on the server too.
      DELETE: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (!token) return new Response(null, { status: 204 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        await supabaseAdmin.auth.admin.signOut(token, "local").catch(() => {});
        return new Response(null, { status: 204 });
      },
    },
  },
});
