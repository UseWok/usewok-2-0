/**
 * Free workspace scan data contract.
 *
 * FreeWorkspaceScan = {
 *   status: "not_started" | "scanning" | "ready" | "expired",
 *   generatedAt?: string,
 *   expiresAt?: string,
 *   visibilityScore?: number,
 *   publicPresence?: number,
 *   verifiedCitations?: number,
 *   momentum?: { date: string, value: number }[],
 * }
 *
 * No value here is fabricated: until the scan backend exists the workspace
 * renders the neutral `not_started` state.
 */

import React from "react";
import { readScan, subscribeScan } from "@/lib/visibility-scan";

export const SCAN_STATUS = {
  NOT_STARTED: "not_started",
  SCANNING: "scanning",
  READY: "ready",
  EXPIRED: "expired",
};

export const EMPTY_SCAN = {
  status: SCAN_STATUS.NOT_STARTED,
};

/** Free momentum series contract: D-2 = 0, D-1 = 0, Today = score. */
export function buildFreeMomentum(scan) {
  if (!scan || scan.status !== SCAN_STATUS.READY) return [];
  if (Array.isArray(scan.momentum) && scan.momentum.length) return scan.momentum;
  const score = typeof scan.visibilityScore === "number" ? scan.visibilityScore : 0;
  const labels = lastThreeDayLabels(new Date());
  return [
    { date: labels[0], value: 0 },
    { date: labels[1], value: 0 },
    { date: labels[2], value: score },
  ];
}

function lastThreeDayLabels(today) {
  const format = (date) =>
    date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const day = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    return format(d);
  };
  return [day(2), day(1), day(0)];
}

/**
 * A saved free result never expires. (Previously it was marked expired unless
 * generated on the same local day — and the server returns a cached row up to
 * 24h old, so the score was frequently hidden right after onboarding.)
 */
export function resolveScanStatus(scan) {
  return scan || EMPTY_SCAN;
}

/** Metric display helper: never invents a number. */
export function metricValue(scan, key) {
  const resolved = resolveScanStatus(scan);
  if (resolved.status !== SCAN_STATUS.READY) return 0;
  const value = resolved[key];
  return typeof value === "number" ? value : 0;
}

/** The single source the workspace reads — real deterministic scan result. */
export function useFreeWorkspaceScan() {
  const [scan, setScan] = React.useState(() => readScan() || EMPTY_SCAN);

  React.useEffect(() => {
    setScan(readScan() || EMPTY_SCAN);
    return subscribeScan((next) => setScan(next || EMPTY_SCAN));
  }, []);

  return resolveScanStatus(scan);
}

/** Momentum Y axis: adapts to the real score, never locked to a constant. */
export function momentumYMax(score) {
  const value = typeof score === "number" ? score : 0;
  return Math.min(100, Math.max(20, Math.ceil((value * 1.15) / 10) * 10));
}
