import React from "react";

/** Shared, device-local date range for Overview and AI Visibility charts. */
export const PRESETS = [["24h", "Last 24 hours"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["90d", "Last 90 days"], ["12m", "Last 12 months"]];
const KEY = "uw.chart.range.v1";
const EVT = "uw:chart-range";
const DAY = 864e5;

export function resolveRange(r, now = Date.now()) {
  let start, end = now;
  if (r?.key === "custom" && r.from && r.to) {
    start = new Date(r.from).setHours(0, 0, 0, 0);
    end = Math.min(now, new Date(r.to).setHours(23, 59, 59, 999));
  } else {
    const k = r?.key || "30d";
    start = k === "24h" ? now - DAY : k === "7d" ? now - 7 * DAY : k === "90d" ? now - 90 * DAY : k === "12m" ? now - 365 * DAY : now - 30 * DAY;
  }
  const span = Math.max(3600e3, end - start);
  const hourly = span <= 2 * DAY + 1000;
  const step = hourly ? 3600e3 : DAY;
  const n = Math.max(2, Math.min(400, Math.round(span / step)));
  const label = r?.key === "custom" ? `${fmtDay(start)} – ${fmtDay(end)}` : (PRESETS.find(([k]) => k === (r?.key || "30d")) || PRESETS[2])[1];
  const short = hourly ? `${Math.round(span / 3600e3)} hours` : `${Math.round(span / DAY)} days`;
  return { start, end, span, hourly, step, n, label, short };
}

export const fmtDay = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function useChartRange() {
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null") || { key: "30d" }; } catch { return { key: "30d" }; } };
  const [range, setRange] = React.useState(read);
  React.useEffect(() => { const f = () => setRange(read()); window.addEventListener(EVT, f); return () => window.removeEventListener(EVT, f); }, []);
  const update = React.useCallback((r) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* ignore */ } setRange(r); window.dispatchEvent(new Event(EVT)); }, []);
  return [range, update];
}
