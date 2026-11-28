import { createFileRoute } from "@tanstack/react-router";

// AI Strategist Human Review policy for the signed-in account (bearer-validated, service-role storage).
// Automatic modes require explicit consent; default is manual approval (nothing goes live without the customer).
const MODES = ["manual", "window", "autopilot"] as const;
const HOURS = [24, 48, 72] as const;
type Mode = (typeof MODES)[number];

async function caller(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.auth.getUser(token);
  return data.user ? { id: data.user.id, db: supabaseAdmin } : null;
}
const H = { "cache-control": "no-store" };

export const Route = createFileRoute("/api/strategist/policy")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const u = await caller(request);
        if (!u) return Response.json({ error: "Unauthorized" }, { status: 401, headers: H });
        const { data } = await u.db.from("publication_policies").select("mode,review_hours,consent_at").eq("user_id", u.id).maybeSingle();
        return Response.json(data ?? { mode: "manual", review_hours: 48, consent_at: null }, { headers: H });
      },
      POST: async ({ request }) => {
        const u = await caller(request);
        if (!u) return Response.json({ error: "Unauthorized" }, { status: 401, headers: H });
        const body = (await request.json().catch(() => ({}))) as { mode?: string; review_hours?: number; consent?: boolean };
        const mode = body.mode as Mode;
        if (!MODES.includes(mode)) return Response.json({ error: "Invalid mode" }, { status: 400, headers: H });
        const hours = Number(body.review_hours ?? 48);
        if (!HOURS.includes(hours as 24)) return Response.json({ error: "Invalid duration" }, { status: 400, headers: H });
        if (mode !== "manual" && body.consent !== true) return Response.json({ error: "Consent required" }, { status: 400, headers: H });
        const row = { user_id: u.id, mode, review_hours: hours, consent_at: mode === "manual" ? null : new Date().toISOString(), updated_at: new Date().toISOString() };
        const { error } = await u.db.from("publication_policies").upsert(row, { onConflict: "user_id" });
        if (error) return Response.json({ error: "Unable to save" }, { status: 500, headers: H });
        return Response.json({ mode, review_hours: hours, consent_at: row.consent_at }, { headers: H });
      },
    },
  },
});
