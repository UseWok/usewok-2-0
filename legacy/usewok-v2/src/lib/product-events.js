import { supabase } from "@/integrations/supabase/client";

/**
 * Records a real funnel event for the signed-in user. Anonymous visitors are not
 * recorded: admin metrics must never count arbitrary traffic.
 */
export async function trackEvent(name, metadata = {}) {
  try {
    const { data } = await supabase.auth.getSession();
    const userId = data?.session?.user?.id;
    if (!userId) return;
    await supabase.from("product_events").insert({ user_id: userId, name, metadata });
  } catch {
    /* metrics must never break a user flow */
  }
}

export const EVENTS = {
  QUALIFIED_SIGNUP: "qualified_signup",
  ACTIVATION_SCAN: "initial_visibility_scan_completed",
  ONBOARDING_COMPLETED: "completed_onboarding",
  UPGRADE_INTENT: "upgrade_intent",
};
