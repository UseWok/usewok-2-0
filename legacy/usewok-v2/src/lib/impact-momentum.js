/**
 * Impact momentum — built only from stored visibility snapshots.
 *
 * Window: day before yesterday (left), yesterday (center), today (right).
 * - The account's single free scan is the activation point.
 * - Every day before and after that point is zero: no scan means no measured
 *   daily activity, while the saved visibility score remains available elsewhere.
 */
import React from "react";
import { supabase } from "@/integrations/supabase/client";

const DAY = 86400000;

export function localDayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const label = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** snapshots: [{ scanned_at, score }] */
export function buildThreeDayMomentum(snapshots, now = new Date()) {
  const list = (snapshots || [])
    .filter((s) => s && s.scanned_at && typeof s.score === "number")
    .sort((a, b) => new Date(a.scanned_at) - new Date(b.scanned_at));
  if (!list.length) return [];
  const byDay = new Map();
  list.forEach((s) => byDay.set(localDayKey(s.scanned_at), s.score));
  const days = [2, 1, 0].map((o) => new Date(now.getTime() - o * DAY));
  const keys = days.map(localDayKey);
  return days.map((d, i) => {
    const value = byDay.has(keys[i]) ? byDay.get(keys[i]) : 0;
    return { date: label(d), value };
  });
}

/** Readable ceiling ≥ max × 1.15, from 10, 25, 50, 100, 250, 500, 1 000… */
export function niceCeiling(max) {
  const target = Math.max(0, Number(max) || 0) * 1.15;
  for (let base = 10; ; base *= 10) {
    for (const m of [1, 2.5, 5]) if (target <= base * m) return base * m;
  }
}

/** Up to four discreet ticks, 0 → ceiling. */
export function niceTicks(ceiling) {
  return [0, ceiling / 3, (2 * ceiling) / 3, ceiling].map((v) => Math.round(v));
}

/** Loads the user's stored snapshots; refreshes on scan events, focus and every 60 s. */
export function useScoreSnapshots(localScan) {
  const [rows, setRows] = React.useState([]);
  const load = React.useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return setRows([]);
    const { data } = await supabase
      .from("visibility_scans")
      .select("scanned_at, score")
      .eq("user_id", auth.user.id)
      .order("scanned_at", { ascending: true });
    if (Array.isArray(data)) setRows(data);
  }, []);

  React.useEffect(() => {
    load();
    const id = window.setInterval(load, 60000);
    window.addEventListener("focus", load);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", load);
    };
  }, [load, localScan?.generatedAt, localScan?.visibilityScore]);

  // Merge the in-session scan result (real, not yet linked to the account).
  if (localScan?.status === "ready" && typeof localScan.visibilityScore === "number") {
    const at = localScan.generatedAt || new Date().toISOString();
    if (!rows.some((r) => r.scanned_at === at)) {
      return [...rows, { scanned_at: at, score: localScan.visibilityScore }];
    }
  }
  return rows;
}
