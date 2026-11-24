import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { UNTITLED, LIMITS, campaignStatus, sortCampaigns } from "./writing-campaigns-rules";

export * from "./writing-campaigns-rules";
const CHANGED = "usewok:campaigns-updated";

/* ── Storage: Cloud rows scoped to the owner and the website (order id, or the free workspace); demo stays in memory. ── */
const memory = new Map();
const demoList = (scope) => { const k = `${scope.userId}:${scope.orderId || "free"}`; if (!memory.has(k)) memory.set(k, []); return memory.get(k); };
const notify = () => window.dispatchEvent(new Event(CHANGED));
const FIELDS = ["name", "description", "keywords", "audience", "avoid", "language", "status", "website_url", "countries", "goals", "positioning", "social_channels", "competitor", "setup_step", "tagline", "logo_url", "business_email", "slogan", "seo_description", "other_info", "audience_segments", "competitors", "audience_notes", "presentation_image", "brand_images", "profile_generated_at"];
const pick = (patch) => Object.fromEntries(Object.entries(patch).filter(([k]) => FIELDS.includes(k)));
const isUuid = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || ""));
const scoped = (q, scope) => (isUuid(scope.orderId) ? q.eq("order_id", scope.orderId) : q.is("order_id", null)).eq("user_id", scope.userId);
const local = (row) => ({ ...row, status: campaignStatus(row), updated_at: new Date().toISOString() });

export async function listCampaigns(scope) {
  if (!scope?.userId) return [];
  if (scope.demo) return sortCampaigns(demoList(scope));
  const { data, error } = await scoped(supabase.from("writing_campaigns").select("*"), scope);
  if (error) throw error;
  return sortCampaigns(data || []);
}
export async function getCampaign(scope, id) {
  if (scope.demo) return demoList(scope).find((c) => c.id === id) || null;
  if (!isUuid(id)) return null;
  const { data, error } = await scoped(supabase.from("writing_campaigns").select("*").eq("id", id), scope).maybeSingle();
  if (error) throw error;
  return data;
}
export async function createCampaign(scope, fields = {}) {
  const base = { name: UNTITLED, description: "", keywords: [], audience: null, avoid: null, language: null, status: "draft", website_url: null, countries: [], goals: [], positioning: null, social_channels: [], competitor: null, setup_step: 0, tagline: null, logo_url: null, ...pick(fields) };
  if (scope.demo) {
    const row = local({ id: `demo-${Date.now().toString(36)}`, ...base, articles_count: 0, posts_count: 0, last_used_at: null, created_at: new Date().toISOString() });
    demoList(scope).unshift(row); notify(); return row;
  }
  const { data, error } = await supabase.from("writing_campaigns").insert({ ...base, user_id: scope.userId, order_id: isUuid(scope.orderId) ? scope.orderId : null }).select("*").single();
  if (error) throw error;
  notify(); return data;
}
export async function updateCampaign(scope, id, patch) {
  if (scope.demo) {
    const list = demoList(scope); const i = list.findIndex((c) => c.id === id); if (i < 0) throw new Error("Campaign not found");
    list[i] = local({ ...list[i], ...pick(patch) }); notify(); return list[i];
  }
  const { data, error } = await scoped(supabase.from("writing_campaigns").update(pick(patch)).eq("id", id), scope).select("*").single();
  if (error) throw error;
  notify(); return data;
}
export async function duplicateCampaign(scope, c) {
  const { id, user_id, order_id, status, articles_count, posts_count, last_used_at, created_at, updated_at, ...rest } = c;
  return createCampaign(scope, { ...rest, name: `${c.name} (copy)`.slice(0, LIMITS.name) });
}
export async function deleteCampaign(scope, id) {
  if (scope.demo) { const list = demoList(scope); const i = list.findIndex((c) => c.id === id); if (i >= 0) list.splice(i, 1); notify(); return; }
  const { error } = await scoped(supabase.from("writing_campaigns").delete().eq("id", id), scope);
  if (error) throw error;
  notify();
}

/** Live list for one website; refreshes after any change made elsewhere in the tab. */
export function useCampaigns(scope) {
  const [state, setState] = React.useState({ loading: true, list: [], error: "" });
  const key = `${scope?.userId || ""}:${scope?.orderId || ""}:${scope?.demo ? 1 : 0}`;
  const load = React.useCallback(async () => {
    if (!scope?.userId) { setState({ loading: !scope?.ready, list: [], error: "" }); return; }
    try { const list = await listCampaigns(scope); setState({ loading: false, list, error: "" }); }
    catch (e) { setState((s) => ({ ...s, loading: false, error: e.message || "Campaigns could not load." })); }
  }, [key, scope?.ready]);
  React.useEffect(() => { setState((s) => ({ ...s, loading: true })); load(); window.addEventListener(CHANGED, load); return () => window.removeEventListener(CHANGED, load); }, [load]);
  return { ...state, refresh: load };
}
