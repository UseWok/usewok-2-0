// The visual inventory of the AI team: every chart an agent may put in a strategy or in an answer, what it is for and
// the exact data it takes. The strategy document and the agents' answers both draw from it; anything outside it, or
// with data that does not fit, is dropped. Pure data and checks: shared by the browser and the server.
export const VIZ_INVENTORY = {
  kpis: { use: "A row of headline figures with their change", shape: '{ "items": [{ "label": string, "value": string, "delta": number percent change or null }] } with 2 to 5 items' },
  trend: { use: "A weekly percentage over time, optionally with a dashed forecast and a target line", shape: '{ "labels": [string], "line": [number 0-100 or null], "forecast": [number 0-100 or null] or null, "target": number or null } with 4 to 16 points' },
  share: { use: "Brands or sites ranked by their share", shape: '{ "rows": [{ "name": string, "domain": string, "v": number 0-100, "you": boolean }] } with 2 to 8 rows' },
  pages: { use: "Before and after per page", shape: '{ "rows": [{ "page": string, "before": number, "after": number }] } with 1 to 6 rows' },
  funnel: { use: "Steps from a buyer question to a result, today and the target", shape: '{ "rows": [{ "label": string, "now": number 0-100, "target": number 0-100 or null }] } with 2 to 6 rows' },
  matrix: { use: "How strongly each item (rows) is present across assistants or channels (columns)", shape: '{ "cols": [string], "rows": [{ "name": string, "domain": string, "cells": [number 0-100, one per column] }] } with 2 to 6 columns and 2 to 8 rows' },
  plan: { use: "Lanes over the weeks (strategy only)", strategyOnly: true },
  control: { use: "Guardrails that stay on (strategy only)", strategyOnly: true },
};
export const CHAT_VIZ = Object.keys(VIZ_INVENTORY).filter((k) => !VIZ_INVENTORY[k].strategyOnly);

/** The inventory as the agents read it in their instructions. */
export const vizSpec = () => CHAT_VIZ.map((k) => `- "${k}": ${VIZ_INVENTORY[k].use}. Data: ${VIZ_INVENTORY[k].shape}`).join("\n");

const num = (x, lo = 0, hi = 100) => (typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x * 10) / 10)) : null);
const str = (x, n = 60) => (typeof x === "string" || typeof x === "number" ? String(x).replace(/[\u0000-\u001f]/g, "").trim().slice(0, n) : "");
const list = (x, lo, hi) => (Array.isArray(x) && x.length >= lo ? x.slice(0, hi) : null);
const domain = (x) => { const d = str(x, 80).toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""); return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) ? d : ""; };
const enough = (rows, lo) => (rows && rows.length >= lo ? rows : null);

const CLEAN = {
  kpis: (v) => { const items = enough(list(v.items, 2, 5)?.map((i) => ({ label: str(i?.label, 40), value: str(i?.value, 14), delta: num(i?.delta, -999, 999) })).filter((i) => i.label && i.value), 2); return items && { items }; },
  trend: (v) => {
    const line = list(v.line, 4, 16)?.map((x) => num(x));
    if (!line || line.filter((x) => x != null).length < 2) return null;
    const forecast = Array.isArray(v.forecast) ? line.map((_, i) => num(v.forecast[i])) : null;
    return { labels: line.map((_, i) => str(v.labels?.[i], 12) || `W${i + 1}`), line, forecast: forecast?.some((x) => x != null) ? forecast : undefined, target: num(v.target) ?? undefined };
  },
  share: (v) => { const rows = enough(list(v.rows, 2, 8)?.map((r) => ({ name: str(r?.name, 40), domain: domain(r?.domain), v: num(r?.v), you: r?.you === true })).filter((r) => r.name && r.v != null), 2); return rows && { rows }; },
  pages: (v) => { const rows = enough(list(v.rows, 1, 6)?.map((r) => ({ page: str(r?.page, 60), before: num(r?.before, 0, 1e9), after: num(r?.after, 0, 1e9) })).filter((r) => r.page && r.before > 0 && r.after != null), 1); return rows && { rows }; },
  funnel: (v) => { const rows = enough(list(v.rows, 2, 6)?.map((r) => ({ label: str(r?.label, 50), now: num(r?.now), target: num(r?.target) ?? undefined })).filter((r) => r.label && r.now != null), 2); return rows && { rows }; },
  matrix: (v) => {
    const cols = list(v.cols, 2, 6)?.map((c) => str(c, 18)).filter(Boolean);
    if (!cols || cols.length < 2) return null;
    const rows = enough(list(v.rows, 2, 8)?.map((r) => ({ name: str(r?.name, 30), domain: domain(r?.domain), cells: cols.map((_, j) => num(r?.cells?.[j]) ?? 0) })).filter((r) => r.name), 2);
    return rows && { cols, rows };
  },
};

/** A visual an agent proposed, kept only when it fits the inventory exactly. */
export function sanitizeViz(raw) {
  if (!raw || typeof raw !== "object" || !CHAT_VIZ.includes(raw.type)) return null;
  const body = CLEAN[raw.type](raw);
  return body ? { type: raw.type, title: str(raw.title, 80), sub: str(raw.sub, 80) || undefined, ...body } : null;
}