import { supabase } from "@/integrations/supabase/client";
import { recoverQuestionnaire } from "@/lib/questionnaire-recovery";

export async function ensureUserProfile(user) {
  if (!user?.id) return;
  await recoverQuestionnaire(supabase, user.id, window.localStorage);
  const metadata = user.user_metadata || {};
  const { data: existing, error } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
  if (error || existing) return;
  await supabase.from("profiles").upsert({
    id: user.id,
    display_name: metadata.full_name || metadata.name || null,
    avatar_url: metadata.avatar_url || metadata.picture || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "id" });
}