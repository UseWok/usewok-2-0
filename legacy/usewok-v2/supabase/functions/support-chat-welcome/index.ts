// Delivers the automatic "How can we help with UseWok?" welcome ONCE per account into its private Crisp
// conversation, shown as "UseWok" with the UseWok logo. Operator replies keep the operator's own Crisp profile.
// Requires a Crisp plugin token (CRISP_PLUGIN_IDENTIFIER / CRISP_PLUGIN_KEY); without it the browser keeps its local greeting.
import { createClient } from "npm:@supabase/supabase-js@2";

const WEBSITE_ID = "1ed9e4ae-2955-4f08-a9ab-d8f2ef4f8ffd";
const WELCOME = "How can we help with UseWok?";
const AVATAR = "https://usewok.com/brand/usewok-mark.png";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function crisp(path: string, init: RequestInit, auth: string) {
  return await fetch(`https://api.crisp.chat/v1/website/${WEBSITE_ID}${path}`, {
    ...init,
    headers: { Authorization: `Basic ${auth}`, "X-Crisp-Tier": "plugin", "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8000),
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return json({ error: "Authentication required" }, 401);

  const body = await req.json().catch(() => ({}));
  const sessionId = String(body?.session_id || "");
  if (!/^session_[0-9a-f-]{36}$/i.test(sessionId)) return json({ error: "Invalid session" }, 400);

  const { data: row } = await db.from("support_chat_sessions").select("welcomed_at").eq("user_id", user.id).maybeSingle();
  if (row?.welcomed_at) return json({ status: "already_sent" });

  const id = Deno.env.get("CRISP_PLUGIN_IDENTIFIER"), key = Deno.env.get("CRISP_PLUGIN_KEY");
  if (!id || !key) return json({ status: "not_configured" });
  const auth = btoa(`${id}:${key}`);

  // Atomic claim: only one tab/request can send it.
  const { data: claimed } = await db.from("support_chat_sessions").update({ welcomed_at: new Date().toISOString() })
    .eq("user_id", user.id).is("welcomed_at", null).select("user_id");
  if (!claimed?.length) return json({ status: "already_sent" });

  const release = () => db.from("support_chat_sessions").update({ welcomed_at: null }).eq("user_id", user.id);
  try {
    // Never greet into a conversation that already has messages.
    const existing = await crisp(`/conversation/${sessionId}/messages`, { method: "GET" }, auth);
    if (existing.ok) {
      const list = (await existing.json())?.data;
      if (Array.isArray(list) && list.length) return json({ status: "already_sent" });
    } else if (existing.status !== 404) { console.error("crisp messages read failed", existing.status, (await existing.text()).slice(0, 300)); await release(); return json({ status: "unavailable" }); }

    const sent = await crisp(`/conversation/${sessionId}/message`, {
      method: "POST",
      body: JSON.stringify({ type: "text", from: "operator", origin: "chat", content: WELCOME, user: { type: "website", nickname: "UseWok", avatar: AVATAR } }),
    }, auth);
    if (!sent.ok) { console.error("crisp send failed", sent.status, (await sent.text()).slice(0, 300)); await release(); return json({ status: "unavailable" }); }
    return json({ status: "sent" });
  } catch (e) {
    console.error("crisp request error", String(e).slice(0, 200));
    await release();
    return json({ status: "unavailable" });
  }
});
