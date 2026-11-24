import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { freeWorkspaceRequested, requestedWorkspace, preferredWorkspace, storedWorkspace, WORKSPACE_TARGET_KEY } from "@/lib/workspace-target";
import { packIncludesVideo } from "@/lib/pack-welcome";
import { useDemoMode } from "@/lib/demo-mode";

const EMPTY = { order: null, items: [], loading: true, error: null };

/** Admin preview: when set, every workspace hook reads this exact order instead of the signed-in user's. */
export const WorkspacePreviewContext = React.createContext(null);

export function usePaidWorkspace() {
  const demo = useDemoMode();
  const preview = React.useContext(WorkspacePreviewContext);
  const target = requestedWorkspace(window.location.search, storedWorkspace());
  const [state, setState] = React.useState(EMPTY);
  const [reloadKey, setReloadKey] = React.useState(0);
  const scopeRef = React.useRef(null);

  React.useEffect(() => {
    let cancelled = false;
    const scope = `${preview?.orderId || target || 'owned'}:${demo.enabled}`;
    if (scopeRef.current !== scope) setState(EMPTY);
    scopeRef.current = scope;

    async function load() {
      if (!preview && (demo.loading || demo.enabled)) return;
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user || (!preview && freeWorkspaceRequested(window.location.search, storedWorkspace()))) {
        if (!cancelled) setState({ order: null, items: [], loading: false, error: null });
        return;
      }

      const { data: profile } = preview ? { data: null } : await supabase.from("profiles").select("last_workspace_id").eq("id", auth.user.id).maybeSingle();
      const preferred = preferredWorkspace(window.location.search, profile?.last_workspace_id, storedWorkspace());
      let orderQuery = supabase
        .from("orders")
        .select("id,customer_id,status,fulfillment_status,starts_at,ends_at,purchased_at,brief_locked_at,brief_deadline_at,updated_at,metadata,organization_id,product_id,payment_source,environment,amount_paid_cents,currency,products(name,code,default_duration_days)")
        .eq(preview ? "id" : "customer_id", preview ? preview.orderId : auth.user.id)
        .in("status", ["paid", "cancelled", "refunded"])
        .is("archived_at", null)
        .order("purchased_at", { ascending: false })
        .limit(1);
      if (!preview && preferred) orderQuery = orderQuery.eq("id", preferred);
      let { data: order, error: orderError } = await orderQuery.maybeSingle();
      if (!order && !orderError && preferred && !preview && !new URLSearchParams(window.location.search).get("workspace")) {
        try { sessionStorage.removeItem(WORKSPACE_TARGET_KEY); } catch { /* optional */ }
        const fallback = await supabase.from("orders").select("id,customer_id,status,fulfillment_status,starts_at,ends_at,purchased_at,brief_locked_at,brief_deadline_at,updated_at,metadata,organization_id,product_id,payment_source,environment,amount_paid_cents,currency,products(name,code,default_duration_days)").eq("customer_id",auth.user.id).in("status",["paid","cancelled","refunded"]).is("archived_at",null).order("purchased_at",{ascending:false}).limit(1).maybeSingle();
        order=fallback.data; orderError=fallback.error;
      }

      if (orderError || !order) {
        if (!cancelled) setState({ order: null, items: [], loading: false, error: orderError });
        return;
      }
      if (cancelled) return;
      if (!preview) {
        try { sessionStorage.setItem(WORKSPACE_TARGET_KEY, order.id); } catch { /* optional storage */ }
        if (profile?.last_workspace_id !== order.id) {
          const { error: rememberError } = await supabase.rpc("remember_owned_workspace", { _order_id: order.id });
          if (rememberError) console.error("Workspace selection could not be saved", rememberError.message);
        }
      }

      const [itemResult, placementResult] = await Promise.all([supabase
        .from("order_delivery_items")
        .select("id,title,description,status,scheduled_for,completed_at,verified_at,proof_url,proof_note,resource_snapshot,sort_order,phase,phase_changed_at,updated_at,created_at")
        .eq("order_id", order.id)
        .eq("customer_visible", true)
        .neq("status", "cancelled")
        .order("sort_order", { ascending: true }),

      // Placements written by agents or admins in the universal deliverables table.
      supabase
        .from("deliverables")
        .select("id,title,description,status,type,public_url,published_at,created_at,metadata,phase,planned_at")
        .eq("workspace_id", order.id)
        .eq("category", "authority")
        .eq("customer_visible", true)
        .order("created_at", { ascending: true })]);
      const { data: items, error: itemsError } = itemResult;
      const { data: placed } = placementResult;
      const STATUS = { live: "delivered", published: "delivered", preparing: "in_progress", drafting: "in_progress", submitted: "submitted", in_review: "submitted", needs_review: "submitted", approved: "submitted", scheduled: "scheduled", rejected: "blocked" };
      const extra = (placed || []).map((d, i) => ({
        id: d.id, title: d.title, description: d.description, status: STATUS[d.status] || "in_progress", phase: d.phase, source: "deliverable",
        scheduled_for: d.created_at, completed_at: d.published_at, verified_at: null, proof_url: d.public_url, proof_note: null,
        resource_snapshot: { name: d.title, type: d.type, url: d.metadata?.destination_url || null }, sort_order: 10000 + i,
      }));

      if (!cancelled) {
        setState({ order, items: [...(items || []), ...extra], loading: false, error: itemsError });
      }
    }

    load();
    return () => { cancelled = true; };
  }, [reloadKey, preview?.orderId, target, demo.loading, demo.enabled]);

  const refresh = React.useCallback(() => setReloadKey((value) => value + 1), []);
  const workspaceId = demo.enabled ? null : state.order?.id;
  React.useEffect(() => {
    if (!workspaceId) return undefined;
    // Live updates scoped to the active workspace only.
    const channel = supabase.channel(`workspace-${workspaceId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "deliverables", filter: `workspace_id=eq.${workspaceId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "order_delivery_items", filter: `order_id=eq.${workspaceId}` }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders", filter: `id=eq.${workspaceId}` }, refresh)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [workspaceId, refresh]);
  const expectedId = preview?.orderId || target;
  if (!preview && demo.loading) return { ...EMPTY, refresh };
  if (!preview && demo.enabled && demo.data) return { order: demo.data.order, items: demo.data.items, loading: false, error: null, refresh };
  return { ...(expectedId && state.order && state.order.id !== expectedId ? EMPTY : state), refresh };
}

export function useCustomerDeliverables(category, workspaceId) {
  const demo = useDemoMode();
  const [state, setState] = React.useState({ rows: [], loading: true, error: null });
  const requestRef=React.useRef(0);
  const load = React.useCallback(async () => {
    const request=++requestRef.current;
    if (demo.enabled || demo.loading) return;
    if (!workspaceId) {
      setState({ rows: [], loading: false, error: null });
      return;
    }
    let query = supabase.from("deliverables").select("*").eq("customer_visible", true).order("created_at", { ascending: false });
    query = query.eq("workspace_id", workspaceId);
    if (Array.isArray(category) && category.length) query = query.in("category", category);
    else if (category) query = query.eq("category", category);
    const { data, error } = await query;
    if(request===requestRef.current)setState({ rows: data || [], loading: false, error });
  }, [Array.isArray(category) ? category.join(",") : category, workspaceId, demo.enabled, demo.loading]);

  React.useEffect(() => { setState({rows:[],loading:Boolean(workspaceId),error:null});load();return()=>{requestRef.current+=1;}; }, [load]);
  React.useEffect(() => {
    let channel;
    if (!workspaceId || demo.enabled || demo.loading) return undefined;
    channel = supabase.channel(`customer-deliverables-${workspaceId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "deliverables", filter: `workspace_id=eq.${workspaceId}` }, load)
      .subscribe();
    return () => { if (channel) supabase.removeChannel(channel); };
  }, [workspaceId, load, demo.enabled, demo.loading]);
  if (demo.loading) return { rows: [], loading: true, error: null, refresh: load };
  if (demo.enabled && demo.data) {
    const categories = Array.isArray(category) ? category : category ? [category] : [];
    return { rows: demo.data.rows.filter(r => !categories.length || categories.includes(r.category)), loading: false, error: null, refresh: load };
  }
  return { ...state, refresh: load };
}

export function paidPlanStatus(order) {
  if (!order) return "pending";
  if (["cancelled", "refunded"].includes(order.status) || order.fulfillment_status === "paused") return "cancelled";
  if (order.fulfillment_status === "completed") return "completed";
  if (order.fulfillment_status === "active") return "in_progress";
  return "pending";
}

export function resourceType(item) {
  const snapshot = item?.resource_snapshot;
  if (!snapshot || typeof snapshot !== "object") return "Placement";
  return snapshot.resource_type || snapshot.type || snapshot.category || "Placement";
}

export function destinationOf(item) {
  const snapshot = item?.resource_snapshot;
  if (!snapshot || typeof snapshot !== "object") return "—";
  return snapshot.destination || snapshot.destination_url || snapshot.domain || "—";
}

export function hasAuthorityBoost(order) {
  const metadata = order?.metadata;
  if (!metadata || typeof metadata !== "object") return false;
  if (metadata.features?.authority_boost === true) return true;
  const addOns = Array.isArray(metadata.addOns) ? metadata.addOns : String(metadata.addOns || "").split(",");
  return addOns.includes("authority") || addOns.includes("authority_boost");
}
export function purchasedAddOns(order) {
  const metadata = order?.metadata && typeof order.metadata === "object" ? order.metadata : {};
  const f = metadata.features || {};
  const raw = Array.isArray(metadata.addOns) ? metadata.addOns : String(metadata.addOns || "").split(",");
  const has = (key, alias) => f[key] === true || raw.includes(alias) || raw.includes(key);
  return [
    has("authority_boost", "authority") && "Authority Boost",
    has("youtube_launch", "youtube") && "YouTube Launch",
    has("social_distribution", "social") && "Social Distribution",
  ].filter(Boolean);
}

export function hasYouTubeLaunch(order) {
  return packIncludesVideo(order?.products?.code) || purchasedAddOns(order).includes("YouTube Launch");
}

/** Safely extracts a YouTube video id from watch, youtu.be or shorts URLs. */
export function youtubeId(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else if (/^\/(shorts|embed|live)\//.test(u.pathname)) id = u.pathname.split("/")[2];
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** UTC calendar day within the real delivery window. */
export function planDayOf(startedAt, at = new Date()) {
  if (!startedAt) return null;
  const s = new Date(startedAt);
  if (Number.isNaN(s.getTime())) return null;
  const a = Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate());
  const b = Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate());
  return Math.floor((b - a) / 86400000) + 1;
}

/** Production days count from the moment work starts (campaign locked), never from the purchase. */
export function deliveryWindow(order) {
  const start = order?.brief_locked_at ? new Date(order.brief_locked_at) : null;
  const storedEnd = order?.ends_at ? new Date(order.ends_at) : null;
  const validStart = start && !Number.isNaN(start.getTime()) ? start : null;
  const validEnd = storedEnd && !Number.isNaN(storedEnd.getTime()) ? storedEnd : null;
  const due = validStart ? new Date(validStart.getTime() + 10 * 86400000) : validEnd;
  const elapsed = validStart ? Math.floor((Date.now() - validStart.getTime()) / 86400000) + 1 : 0;
  return { start: validStart, due, day: validStart ? Math.min(10, Math.max(1, elapsed)) : null, progress: validStart ? Math.min(100, Math.max(0, ((Date.now() - validStart.getTime()) / (10 * 86400000)) * 100)) : 0 };
}
