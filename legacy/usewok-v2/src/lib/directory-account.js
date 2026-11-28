import React from "react";
import { supabase } from "@/integrations/supabase/client";

/** Current signed-in user for Directory pages (null when signed out, undefined while loading). */
export function useDirectoryUser() {
  const [user, setUser] = React.useState(undefined);
  React.useEffect(() => {
    let live = true;
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { if (live) setUser(s?.user ?? null); });
    supabase.auth.getUser().then(({ data }) => { if (live) setUser(data.user ?? null); });
    return () => { live = false; sub.subscription.unsubscribe(); };
  }, []);
  return user;
}

export async function fetchMyDirectory() {
  const { data, error } = await supabase.rpc("my_directory");
  if (error) throw error;
  return data;
}
export async function claimListing(id) {
  const { data, error } = await supabase.rpc("claim_directory_listing", { _listing_id: id });
  if (error) throw error;
  return data;
}
