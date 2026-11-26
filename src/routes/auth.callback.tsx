import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

// Google returns here; nothing is shown, the visitor is sent directly to onboarding (new account) or the workspace.
export const Route = createFileRoute("/auth/callback")({
  ssr: false,
  head: () => ({ meta: [{ title: "Signing in — UseWok" }, { name: "robots", content: "noindex" }] }),
  component: AuthCallback,
});

function AuthCallback() {
  useEffect(() => {
    let done = false;
    const go = (user: { id: string } | null | undefined) => {
      if (done || !user) return;
      done = true;
      void supabase.auth.getSession().then(async ({ data }) => {
        const token = data.session?.access_token;
        if (!token) { done = false; return; }
        const response = await fetch('/api/access', { method: 'POST', headers: { authorization: `Bearer ${token}` } });
        if (!response.ok) { window.location.replace('/login'); return; }
        const access = await response.json() as { redirect?: string | null };
        window.location.replace(access.redirect ?? '/workspace');
      });
    };
    const { data } = supabase.auth.onAuthStateChange((_e, session) => go(session?.user));
    void supabase.auth.getUser().then(({ data: u }) => go(u.user));
    const timer = window.setTimeout(() => { if (!done) window.location.replace("/login"); }, 10000);
    return () => { data.subscription.unsubscribe(); window.clearTimeout(timer); };
  }, []);
  return <main className="min-h-[100svh] bg-background" aria-busy="true" />;
}
