// Called by the admin blog editor after an article is published.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { notifySearchConsole } from "../_shared/search-console.ts";

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: u } = await db.auth.getUser(token);
  if (!u?.user) return json({ error: "Unauthorized" }, 401);
  const { data: staff } = await db.rpc("is_staff", { _uid: u.user.id });
  if (!staff) return json({ error: "Forbidden" }, 403);
  const result = await notifySearchConsole();
  if (!result.ok) console.error("Search Console ping failed:", result.detail);
  return json(result);
});
