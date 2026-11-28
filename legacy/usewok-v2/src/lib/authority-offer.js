import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSupabaseSession } from "@/lib/usewok-auth";
import { freeWorkspaceRequested, requestedWorkspace, storedWorkspace } from "@/lib/workspace-target";

const HIDDEN = { visible: false, purchased: false, active: false, can_purchase: false };
export const AUTHORITY_UPDATED = "usewok:authority-updated";
export const refreshAuthorityOffer = () => window.dispatchEvent(new Event(AUTHORITY_UPDATED));

/** The backend owns the clock, ownership and entitlement decision. */
export function useAuthorityOffer() {
  const { session } = useSupabaseSession();
  const userId = session?.user?.id;
  const workspaceId = requestedWorkspace(window.location.search, storedWorkspace());
  const free = freeWorkspaceRequested(window.location.search, storedWorkspace());
  const [state, setState] = React.useState({ owner: null, offer: HIDDEN, loading: true, error: null });
  React.useEffect(() => {
    let cancelled = false;
    let timer;
    setState({ owner: userId, workspaceId, offer: HIDDEN, loading: Boolean(userId && !free), error: null });
    if (!userId || free) return;
    const load = async () => {
      const { data, error } = await supabase.rpc("resolve_authority_offer", workspaceId ? { _workspace_id: workspaceId } : {});
      if (cancelled) return;
      // The recurring Authority subscription is paused for now: existing subscribers keep
      // their state, but no new purchase can start. Re-enable by removing the override.
      const offer = data ? { ...data, can_purchase: false } : HIDDEN;
      setState({ owner: userId, workspaceId, offer: error ? HIDDEN : offer, loading: false, error });
      clearTimeout(timer);
      const remaining = Date.parse(data?.available_at) - Date.parse(data?.server_now);
      if (!error && !data?.visible) {
        timer = setTimeout(load, Number.isFinite(remaining) && remaining > 0 ? Math.min(remaining + 100, 60000) : 60000);
      }
    };
    load();
    const channel = supabase.channel(`authority-offer-${userId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter: `customer_id=eq.${userId}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "subscriptions", filter: `user_id=eq.${userId}` }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "deliverables", filter: `customer_id=eq.${userId}` }, load)
      .subscribe();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    window.addEventListener(AUTHORITY_UPDATED, onFocus);
    return () => { cancelled = true; clearTimeout(timer); window.removeEventListener("focus", onFocus); window.removeEventListener(AUTHORITY_UPDATED, onFocus); supabase.removeChannel(channel); };
  }, [userId, workspaceId, free]);
  return !free && state.owner === userId && state.workspaceId === workspaceId ? state : { offer: HIDDEN, loading: Boolean(userId && !free), error: null };
}