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
    let moving = false;
    const go = async (signedIn: boolean) => {
      if (!signedIn) return;
      if (moving) return; moving = true;
      try { sessionStorage.removeItem("uw.after-auth"); } catch { /* ignore */ }
      const { data } = await supabase.auth.getSession();
      if (!data.session) { moving = false; return; }
      const response = await fetch('/api/access', { method: 'POST', headers: { authorization: `Bearer ${data.session.access_token}` } });
      if (!response.ok) { moving = false; return; }
      const access = await response.json() as { redirect?: string | null };
      window.location.replace(access.redirect ?? dest);
    };
    void supabase.auth.getUser().then(({ data }) => go(!!data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => go(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
}
