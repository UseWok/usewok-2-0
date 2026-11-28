// Shared in-memory AI credit balance: Growth AI pushes the balance returned with each charged
// request, the workspace menu reads it. No polling and no metered call: the menu reads the
// wallet once from the database ($0) when nothing is known yet.
import React from "react";
import { supabase } from "@/integrations/supabase/client";

let current = null;
let loading = null;
let owner;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export function setAiCredits(status) { if (!status) return; current = status; emit(); }
export function loadAiCredits() {
  if (current || loading) return loading;
  loading = supabase.rpc("my_ai_credits").then(({ data }) => { if (data) setAiCredits(data); }).catch(() => {}).finally(() => { loading = null; });
  return loading;
}
export function useAiCredits() {
  return React.useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => current, () => null);
}
// Never carry one account's balance into another session.
supabase.auth.onAuthStateChange((_e, session) => {
  const id = session?.user?.id || null;
  if (owner !== undefined && id !== owner) { current = null; emit(); }
  owner = id;
});
