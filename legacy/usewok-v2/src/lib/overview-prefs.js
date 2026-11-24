import { markQuest } from "@/lib/get-started";
// Overview customization: restrained, brand-matching options saved server-side.
import React from "react";
import { supabase } from "@/integrations/supabase/client";
import { isDemoId } from "@/lib/demo-data";

export const ACCENTS = [
  { id: "graphite", label: "Graphite", value: "hsl(var(--foreground))" },
  { id: "sage", label: "Sage", value: "hsl(145 25% 42%)" },
  { id: "slate", label: "Slate blue", value: "hsl(222 40% 48%)" },
  { id: "amber", label: "Amber", value: "hsl(32 75% 45%)" },
  { id: "coral", label: "Coral", value: "hsl(12 65% 52%)" },
];

export const CHART_STYLES = [
  { id: "line", label: "Line" },
  { id: "bars", label: "Bars" },
];

export const DEFAULT_OVERVIEW_PREFS = { accent: "graphite", style: "line" };

export function normalizeOverviewPrefs(raw) {
  const prefs = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    accent: ACCENTS.some((a) => a.id === prefs.accent) ? prefs.accent : DEFAULT_OVERVIEW_PREFS.accent,
    style: CHART_STYLES.some((s) => s.id === prefs.style) ? prefs.style : DEFAULT_OVERVIEW_PREFS.style,
  };
}

export function accentValue(id) {
  return (ACCENTS.find((a) => a.id === id) || ACCENTS[0]).value;
}

/** Loads and saves overview preferences per workspace, server-side. Free accounts ("free") keep them on this device. */
export function useOverviewPrefs(workspaceId, userId) {
  const [prefs, setPrefs] = React.useState(DEFAULT_OVERVIEW_PREFS);
  const [loaded, setLoaded] = React.useState(false);
  const [error, setError] = React.useState(null);
  const saving = React.useRef(Promise.resolve());
  const local = workspaceId === "free";
  const localKey = local ? `uw.overview.prefs.free.${userId || "anon"}` : null;

  React.useEffect(() => {
    setPrefs(DEFAULT_OVERVIEW_PREFS);
    setLoaded(false);
    setError(null);
    // Wait for the signed-in account: choosing before it is known would never be saved.
    if (!userId && !isDemoId(workspaceId)) return;
    if (local) {
      try { const raw = JSON.parse(window.localStorage.getItem(localKey) || "null"); if (raw) setPrefs(normalizeOverviewPrefs(raw)); } catch { /* fresh device */ }
      setLoaded(true);
      return;
    }
    if (!workspaceId || isDemoId(workspaceId)) { setLoaded(true); return; }
    let alive = true;
    supabase.from("user_workspace_preferences").select("overview_prefs")
      .eq("workspace_id", workspaceId).eq("user_id", userId).maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        if (data?.overview_prefs) setPrefs(normalizeOverviewPrefs(data.overview_prefs));
        setLoaded(true);
      });
    return () => { alive = false; };
  }, [workspaceId, userId, local, localKey]);

  const save = React.useCallback((patch) => {
    const next = normalizeOverviewPrefs({ ...prefs, ...patch });
    setPrefs(next);
    setError(null);
    if (local) { try { window.localStorage.setItem(localKey, JSON.stringify(next)); markQuest("personalize_overview"); } catch { setError("Chart preferences could not be saved. Please try again."); } return; }
    if (!workspaceId || !userId || isDemoId(workspaceId)) return;
    saving.current = saving.current.catch(() => {}).then(async () => {
      const {error:failure}=await supabase.from("user_workspace_preferences")
        .upsert({ workspace_id: workspaceId, user_id: userId, overview_prefs: next, updated_at: new Date().toISOString() }, { onConflict: "workspace_id,user_id" });
      if(failure)setError("Chart preferences could not be saved. Please try again.");
      else markQuest("personalize_overview");
    });
  }, [prefs, workspaceId, userId, local, localKey]);

  return { prefs, save, loaded, error };
}
