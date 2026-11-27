import { changeDraft, validateDraft } from "@/v2/admin-preview/draft-model.mjs";

export const SECTIONS: Record<string, string> = { notifications: "notifications", "whats-new": "announcements", promotions: "promotions" };

async function db() { return (await import("@/integrations/supabase/client.server")).supabaseAdmin; }

export async function readDraft() {
  const { data, error } = await (await db()).from("usewok_v2_admin_draft").select("payload,revision").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return { payload: validateDraft(data.payload) as Record<string, any>, revision: data.revision as number };
}

// Optimistic-concurrency write, same contract as the admin editor (revision check).
export async function mutate(op: string, key: string | null, input: unknown) {
  for (let i = 0; i < 3; i++) {
    const cur = await readDraft();
    const next = changeDraft(cur.payload, op, key, input) as Record<string, any>;
    const { data, error } = await (await db()).from("usewok_v2_admin_draft")
      .update({ payload: next, revision: cur.revision + 1 }).eq("id", 1).eq("revision", cur.revision).select("revision").maybeSingle();
    if (error) throw new Error(error.message);
    if (data) return next;
  }
  throw new Error("Concurrent modification, retry.");
}
