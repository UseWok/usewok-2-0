// Daily caps for public (pre-sign-in) tools, per visitor and overall, so nobody can
// use the app as a free crawler or a free AI endpoint. Visitor addresses are hashed.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function visitor(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`usewok-public:${ip}`));
  return Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** true = allowed (and counted); false = daily cap reached or cap could not be checked. */
export async function claimPublicUse(req: Request, tool: string, perVisitor: number, overall: number) {
  const { data: mine, error } = await db.rpc("claim_public_tool_use", { _bucket: `${tool}:v:${await visitor(req)}`, _limit: perVisitor });
  if (error || !mine) return false;
  const { data: all, error: allError } = await db.rpc("claim_public_tool_use", { _bucket: `${tool}:all`, _limit: overall });
  return !allError && Boolean(all);
}
