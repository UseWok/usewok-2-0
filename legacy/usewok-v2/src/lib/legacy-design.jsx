import React from "react";
import { supabase } from "@/integrations/supabase/client";

// Owner choice: these accounts keep the workspace pages and menu entries (Overview, Work, Campaign, Settings, Billing) as they were on Nov 5 2026
// (current sidebar look). Display preference only — never an access rule.
const LEGACY_USERS = new Set([]); // Nov 11: Renderly moved back to the current interface (Brand Studio visible).

export function isLegacyDesignUser(id) { return LEGACY_USERS.has(id); }

export function useUserId() {
  const [id, setId] = React.useState(undefined);
  React.useEffect(() => {
    let live = true;
    supabase.auth.getSession().then(({ data }) => { if (live) setId(data.session?.user?.id ?? null); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setId(session?.user?.id ?? null));
    return () => { live = false; sub.subscription.unsubscribe(); };
  }, []);
  return id;
}

export function LegacySwitch({ legacy: Legacy, current: Current }) {
  const id = useUserId();
  if (id === undefined) return null;
  return isLegacyDesignUser(id) ? <Legacy /> : <Current />;
}
