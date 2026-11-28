import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { WORKSPACE_TARGET_KEY } from "@/lib/workspace-target";
import { accountAvatar } from "@/lib/account-avatar";
import { useDemoMode } from "@/lib/demo-mode";
import { ownedWebsiteList } from "@/lib/workspace-list";

/** Every paid workspace (one order = one workspace) owned by the signed-in account. */
export function useOwnedWorkspaces() {
  const demo = useDemoMode();
  const [state, setState] = React.useState({ list: [], user: null, loading: true });
  React.useEffect(() => {
    let off = false;
    const load = async () => {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) { if (!off) setState({ list: [], user: null, loading: false }); return; }
      const [{ data: orders }, { data: profile }, { data: subs }] = await Promise.all([
        supabase.from("orders")
          .select("id,status,purchased_at,products(name,code),organizations(name,domain,website_url)")
          .eq("customer_id", user.id).in("status", ["paid", "cancelled", "refunded"]).is("archived_at", null)
          .order("purchased_at", { ascending: false }),
        supabase.from("profiles").select("full_name,display_name,avatar_url,preferences").eq("id", user.id).maybeSingle(),
        supabase.from("subscriptions").select("price_id,status").eq("user_id", user.id).in("status", ["active", "trialing", "past_due"]),
      ]);
      const { data: ob } = await supabase.from("onboarding_sessions").select("brand_url,brand_name,answers").eq("user_id", user.id).maybeSingle();
      const { data: extra } = await supabase.from("free_websites").select("id,brand_name,brand_url").eq("user_id", user.id).order("created_at", { ascending: true });
      const list = ownedWebsiteList(orders || [], ob, extra || []);
      const name = profile?.full_name || profile?.display_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Account";
      if (!off) setState({ list, user: { id: user.id, email: user.email, name, avatar: accountAvatar(profile, user), authority: (subs || []).some((x) => /^authority/.test(x.price_id || "")) }, loading: false });
    };
    load();
    window.addEventListener("usewok:profile-updated", load);
    window.addEventListener("usewok:onboarding-updated", load);
    return () => { off = true; window.removeEventListener("usewok:profile-updated", load); window.removeEventListener("usewok:onboarding-updated", load); };
  }, []);
  if (demo.enabled && demo.data) return { ...state, list: [{id:demo.data.order.id,name:demo.data.organization.name,domain:'',plan:'Bundle · Demo',active:true}] };
  return state;
}

/** Switches only workspace views; authentication and the router stay mounted. */
export async function switchWorkspace(id) {
  if (id?.startsWith('demo-')) id = "free";
  if (id?.startsWith('free:')) {
    const { error } = await supabase.rpc("activate_free_website", { _id: id.slice(5) });
    if (error) throw error;
    id = "free";
  }
  try { window.sessionStorage.setItem(WORKSPACE_TARGET_KEY, id); window.sessionStorage.removeItem("usewok.workspace.identity"); } catch { /* optional */ }
  window.dispatchEvent(new CustomEvent("usewok:workspace-switch", { detail: { path: `/app?workspace=${encodeURIComponent(id)}` } }));
}

export { readTheme, useWorkspaceTheme } from "@/lib/workspace-theme";
