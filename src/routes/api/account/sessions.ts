import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { accountCaller } from "@/lib/account-access.server";

// Settings → Security: the signed-in account's real UseWok sessions.
// Caller identified only by its validated bearer token; a session id can only be revoked for its own account.
const noStore = { "cache-control": "private, no-store" };
const Body = z.object({ revoke: z.union([z.literal("others"), z.string().uuid()]) });

function device(ua: string | null): string {
  const u = ua ?? "";
  const os = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Mac OS X|Macintosh/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : /CrOS/.test(u) ? "ChromeOS" : /Linux/.test(u) ? "Linux" : "";
  const br = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox\//.test(u) ? "Firefox" : /Chrome\//.test(u) ? "Chrome" : /Safari\//.test(u) ? "Safari" : "";
  return [os, br].filter(Boolean).join(" · ") || "Unknown device";
}

function maskedIp(value: string | null): string {
  const ip = value ?? "";
  if (!ip) return "";
  if (/x/i.test(ip)) return ip;
  if (ip.includes(":")) return `${ip.split(":").filter(Boolean).slice(0, 3).join(":")}:xxxx`;
  const parts = ip.split(".");
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.xxx.xxx` : "";
}

async function list(c: NonNullable<Awaited<ReturnType<typeof accountCaller>>>) {
  const { data, error } = await c.admin.rpc("account_sessions", { _user: c.user.id });
  if (error) throw new Error("sessions");
  return (data ?? []).map((s) => ({
    id: s.id, device: device(s.user_agent), ip: maskedIp(s.ip), lastActivity: s.last_activity, notAfter: s.not_after, current: s.id === c.sessionId,
  }));
}

export const Route = createFileRoute("/api/account/sessions")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: "Unauthorized" }, { status: 401, headers: noStore });
        try { return Response.json({ email: c.user.email ?? "", sessions: await list(c) }, { headers: noStore }); }
        catch { return Response.json({ error: "Unable to load sessions" }, { status: 500, headers: noStore }); }
      },
      POST: async ({ request }) => {
        const c = await accountCaller(request);
        if (!c) return Response.json({ error: "Unauthorized" }, { status: 401, headers: noStore });
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "Invalid request" }, { status: 400, headers: noStore });
        try {
          const all = await list(c);
          const targets = parsed.data.revoke === "others" ? all.filter((s) => !s.current) : all.filter((s) => s.id === parsed.data.revoke && !s.current);
          if (parsed.data.revoke !== "others" && !targets.length) return Response.json({ error: "Session not found" }, { status: 404, headers: noStore });
          if (targets.length) {
            const far = new Date(Date.now() + 90 * 864e5).toISOString();
            const { error } = await c.admin.from("revoked_sessions").upsert(targets.map((s) => ({ session_id: s.id, user_id: c.user.id, expires_at: s.notAfter ?? far })));
            if (error) throw error;
          }
          // Revoke others also ends their refresh tokens at the auth provider.
          if (parsed.data.revoke === "others") await c.admin.auth.admin.signOut(c.token, "others").catch(() => {});
          return Response.json({ sessions: await list(c) }, { headers: noStore });
        } catch { return Response.json({ error: "Unable to revoke session" }, { status: 500, headers: noStore }); }
      },
    },
  },
});
