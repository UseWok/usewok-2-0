import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { destinationAfterAuth } from "@/lib/auth-destination";

// Google returns here; nothing is shown, the visitor is sent directly to onboarding (new account) or the workspace.
export const Route = createFileRoute("/auth/callback")({
  ssr: false,
  head: () => ({ meta: [{ title: "Signing in — UseWok" }, { name: "robots", content: "noindex" }] }),
  component: AuthCallback,
});

function AuthCallback() {
  useEffect(() => {
    let done = false;
    const go = (user: Parameters<typeof destinationAfterAuth>[0] | null | undefined) => {
      if (done || !user) return;
      done = true;
      window.location.replace(destinationAfterAuth(user));
    };
    const { data } = supabase.auth.onAuthStateChange((_e, session) => go(session?.user));
    void supabase.auth.getUser().then(({ data: u }) => go(u.user));
    const timer = window.setTimeout(() => { if (!done) window.location.replace("/login"); }, 10000);
    return () => { data.subscription.unsubscribe(); window.clearTimeout(timer); };
  }, []);
  return <main className="min-h-[100svh] bg-background" aria-busy="true" />;
}
