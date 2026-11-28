import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

// Daily: permanently deletes accounts whose 30-day deletion grace period has passed.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const given = req.headers.get("x-job-token") ?? "";
  const { data: tok } = await db.from("internal_job_tokens").select("token").eq("name", "account-purge").maybeSingle();
  if (!tok?.token || given !== tok.token) return new Response("Unauthorized", { status: 401, headers: corsHeaders });
  const { data: due } = await db.from("profiles").select("id,email").not("deletion_scheduled_for", "is", null).lte("deletion_scheduled_for", new Date().toISOString()).limit(50);
  let deleted = 0;
  for (const p of due ?? []) {
    await db.from("orders").update({ archived_at: new Date().toISOString(), fulfillment_status: "paused" }).eq("customer_id", p.id).is("archived_at", null);
    const { error } = await db.auth.admin.deleteUser(p.id);
    if (error) { console.error("purge failed", p.id, error.message); continue; }
    await db.from("audit_logs").insert({ actor_type: "scheduled_job", action: "account_deleted", entity_type: "profile", entity_id: p.id });
    deleted++;
  }
  return new Response(JSON.stringify({ deleted }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
