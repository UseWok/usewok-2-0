import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

// After a Google round-trip lands back on /login, continue to the page the original code targeted.
export function useAfterAuthRedirect() {
  useEffect(() => {
    let target: string | null = null;
    try { target = sessionStorage.getItem("uw.after-auth"); } catch { /* private mode */ }
    // Already signed in (e.g. "Log in" from the landing page): go straight to the workspace.
    const dest = target && target.startsWith("/") ? target : window.location.pathname === "/login" ? "/workspace" : null;
    if (!dest) return;
    const go = (signedIn: boolean) => {
      if (!signedIn) return;
      try { sessionStorage.removeItem("uw.after-auth"); } catch { /* ignore */ }
      let pending = false;
      try { pending = !!localStorage.getItem("tt-onb-pending"); } catch { /* ignore */ }
      // Onboarding not finished: back to it, never the workspace.
      window.location.replace(pending && dest === "/workspace" ? "/onboarding" : dest);
    };
    void supabase.auth.getUser().then(({ data }) => go(!!data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => go(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
}
