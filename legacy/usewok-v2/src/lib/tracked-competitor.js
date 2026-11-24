import React from "react";
import { supabase } from "@/integrations/supabase/client";

/** One tracked competitor per website (paid order, or the free workspace when orderId is not a UUID). */
const CHANGED = "usewok:competitor-updated";
const isUuid = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || ""));
const scoped = (q, scope) => (isUuid(scope.orderId) ? q.eq("order_id", scope.orderId) : q.is("order_id", null)).eq("user_id", scope.userId);
const memory = new Map();
const memKey = (scope) => `${scope.userId}:${scope.orderId || "free"}`;

/** Label shown for a competitor: its host without www when known, else its name. */
export const competitorLabel = (c) => (c ? String(c.domain || c.name || "").replace(/^www\./i, "") : "");
/** Same identity on both sides: lower case, no protocol, no www, no path. */
export const sameCompetitor = (a, b) => {
  const n = (v) => String(v || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  return Boolean(n(a)) && n(a) === n(b);
};

export async function readTrackedCompetitor(scope) {
  if (!scope?.userId) return null;
  if (scope.demo) return memory.get(memKey(scope)) || null;
  const { data, error } = await scoped(supabase.from("website_competitors").select("name,url,domain,updated_at"), scope).maybeSingle();
  if (error) throw error;
  return data || null;
}

/** Saves the single slot (replacing any previous competitor); null clears it. */
export async function saveTrackedCompetitor(scope, c) {
  if (!scope?.userId) throw new Error("Sign in again to save.");
  if (scope.demo) { if (c) memory.set(memKey(scope), c); else memory.delete(memKey(scope)); window.dispatchEvent(new Event(CHANGED)); return c; }
  const current = await scoped(supabase.from("website_competitors").select("id"), scope).maybeSingle();
  if (current.error) throw current.error;
  if (!c) {
    if (current.data) { const { error } = await supabase.from("website_competitors").delete().eq("id", current.data.id); if (error) throw error; }
  } else if (current.data) {
    const { error } = await supabase.from("website_competitors").update({ name: c.name, url: c.url || null, domain: c.domain || null, updated_at: new Date().toISOString() }).eq("id", current.data.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("website_competitors").insert({ user_id: scope.userId, order_id: isUuid(scope.orderId) ? scope.orderId : null, name: c.name, url: c.url || null, domain: c.domain || null });
    if (error) throw error;
  }
  window.dispatchEvent(new Event(CHANGED));
  return c;
}

/** Live slot for one website; `fallback` (e.g. the first brief competitor) is shown only when the slot is empty. */
export function useTrackedCompetitor(scope, fallback = null) {
  const [state, setState] = React.useState({ loading: true, value: null });
  const key = `${scope?.userId || ""}:${scope?.orderId || ""}:${scope?.demo ? 1 : 0}`;
  const load = React.useCallback(async () => {
    if (!scope?.userId) { setState({ loading: false, value: null }); return; }
    try { setState({ loading: false, value: await readTrackedCompetitor(scope) }); } catch { setState({ loading: false, value: null }); }
  }, [key]);
  React.useEffect(() => { load(); window.addEventListener(CHANGED, load); return () => window.removeEventListener(CHANGED, load); }, [load]);
  const value = state.value || (fallback ? { name: String(fallback), url: null, domain: null } : null);
  return { ...state, value, saved: state.value, refresh: load };
}
