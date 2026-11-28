import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { safePath } from "@/lib/auth-intent";

const PLAN_INTENT_KEY = "usewok.plan.intent";

/** Remember which plan the visitor wanted before authentication. */
export function storePlanIntent(planId) {
  try {
    window.localStorage.setItem(PLAN_INTENT_KEY, planId);
  } catch {
    /* storage unavailable */
  }
}

export function readPlanIntent() {
  try {
    return window.localStorage.getItem(PLAN_INTENT_KEY) || null;
  } catch {
    return null;
  }
}

export function clearPlanIntent() {
  try {
    window.localStorage.removeItem(PLAN_INTENT_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Live Supabase session, never gating public routes. */
export function useSupabaseSession() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession((prev) => (prev?.user?.id === next?.user?.id && prev?.access_token === next?.access_token ? prev : next));
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: current }) => {
      setSession(current.session ?? null);
      setLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return { session, user: session?.user ?? null, loading };
}

export function safeNext(fallback = "/app") {
  try {
    const value = new URLSearchParams(window.location.search).get("next");
    if (value) return safePath(value, fallback);
  } catch {
    /* ignore */
  }
  return fallback;
}
