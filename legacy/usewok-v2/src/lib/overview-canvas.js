import { isDonePhase } from "@/lib/work-items";
import { resolveRange } from "@/lib/chart-range";

const POINTS = 30;
const fmtDate = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const fmtHour = (t) => new Date(t).toLocaleTimeString("en-US", { hour: "numeric" });

/** Value of the latest scan measured on or before `t` (null before any scan). */
function scoreAt(sorted, t) {
  let v = null;
  for (const s of sorted) { if (new Date(s.measured_at).getTime() <= t) v = Math.round(s.score || 0); else break; }
  return v;
}

const STATUS = { ready: "Ready", draft: "Draft", paused: "Paused" };
/** Campaign rows exactly as the Campaigns list holds them (saved campaigns of this website), each opening its own page. */
export function campaignRecords(list = []) {
  return list.filter((c) => c && c.id).map((c) => ({ id: c.id, title: c.name || "Untitled campaign", status: STATUS[c.status] || "Draft", done: c.status === "ready", date: c.updated_at || c.created_at || null, articles: c.articles_count || 0, posts: c.posts_count || 0, to: `/app/campaign/${encodeURIComponent(c.id)}` }));
}

const norm = (v) => String(v || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
/** Competitor score of the latest scan on or before `t` that measured this competitor (null before any). */
function rivalAt(sorted, t, keys) {
  let v = null;
  for (const s of sorted) {
    if (new Date(s.measured_at).getTime() > t) break;
    const hit = (s.competitors || []).find((c) => keys.includes(norm(c?.name)));
    if (hit) v = Math.round(hit.score || 0);
  }
  return v;
}

/** Real Overview figures only: missing figures stay null (rendered as a dash), never zero-filled claims. */
export function buildOverviewCanvas({ order, work = [], scans = [], workspaces = [], range = { key: "30d" }, now = Date.now(), postHistory = null, campaignCount = null, competitor = null }) {
  const r = resolveRange(range, now);
  const { start, end, span } = r;
  const slot = span / POINTS;
  const slotEnd = (i) => start + (i + 1) * slot; // i = 0..29, 29 ends at the range end
  const labels = Array.from({ length: POINTS }, (_, i) => (r.hourly ? fmtHour : fmtDate)(slotEnd(i)));
  const paid = Boolean(order);
  const done = work.filter((w) => isDonePhase(w.phase));
  const count = (kinds) => paid ? done.filter((w) => kinds.includes(w.kind)).length : null;
  const inWindow = (t, a, b) => { const x = t ? new Date(t).getTime() : NaN; return x > a && x <= b; };

  const sorted = [...scans].sort((a, b) => new Date(a.measured_at) - new Date(b.measured_at));
  const score = sorted.length ? scoreAt(sorted, end) : null;
  const previous = sorted.length ? scoreAt(sorted, start) : null;
  const curVals = Array.from({ length: POINTS }, (_, i) => scoreAt(sorted, slotEnd(i)));
  const prevVals = Array.from({ length: POINTS }, (_, i) => scoreAt(sorted, slotEnd(i) - span));
  const max = Math.max(1, ...curVals.filter((v) => v != null), ...prevVals.filter((v) => v != null));
  const toPts = (vals) => vals.map((v, i) => [Math.round((i * 600 / (POINTS - 1)) * 10) / 10, Math.round((200 - ((v || 0) / max) * 200) * 10) / 10]);

  // Publication times: delivered social posts, or the demonstration history (demo accounts only).
  const postTimes = Array.isArray(postHistory) ? postHistory : done.filter((w) => w.kind === "Social" && w.done).map((w) => w.done);
  const days = Array.from({ length: POINTS }, (_, i) => postTimes.filter((t) => inWindow(t, slotEnd(i) - slot, slotEnd(i))).length);
  const prevDays = Array.from({ length: POINTS }, (_, i) => postTimes.filter((t) => inWindow(t, slotEnd(i) - slot - span, slotEnd(i) - span)).length);
  const prevPosts = prevDays.reduce((a, b) => a + b, 0);
  const tipLabels = Array.from({ length: POINTS }, (_, i) => new Date(slotEnd(i)).toLocaleString("en-US", r.hourly ? { month: "short", day: "numeric", hour: "numeric" } : { month: "short", day: "numeric", year: "numeric" }));

  // You vs competitor: the same AI Visibility share for you and for the one tracked competitor, per bucket.
  const keys = competitor ? [norm(competitor.domain), norm(competitor.name)].filter(Boolean) : [];
  const youDays = keys.length ? curVals.map((v) => (v == null ? null : v)) : Array(POINTS).fill(null);
  const themDays = keys.length ? Array.from({ length: POINTS }, (_, i) => rivalAt(sorted, slotEnd(i), keys)) : Array(POINTS).fill(null);
  const measured = themDays.some((v) => v != null);
  const rival = {
    tracked: Boolean(keys.length), measured,
    // Your own share is always yours to see (same figure as AI Visibility); the competitor's only once measured.
    you: keys.length ? youDays : Array(POINTS).fill(null), them: themDays,
    latestYou: score, latestThem: measured ? rivalAt(sorted, end, keys) : null,
    max: Math.max(1, ...youDays.filter((v) => v != null), ...themDays.filter((v) => v != null)),
  };

  const offset = -new Date(now).getTimezoneOffset() / 60;
  return {
    labels,
    range: { label: r.label, previous: range?.key === "custom" ? "Previous period" : `Previous ${r.short}`, short: r.short },
    tz: `GMT${offset >= 0 ? "+" : ""}${offset}`,
    stats: [
      ["Articles", count(["Article"])],
      ["Posts", Array.isArray(postHistory) ? postHistory.length : count(["Social"])],
      ["Directories", count(["Directory", "Backlink"])],
      ["AI Visibility", score, "%"],
      ["Campaigns", campaignCount != null ? campaignCount : workspaces.filter((w) => !w.free).length || (paid ? 1 : null)],
      ["Growth", paid ? done.filter((w) => inWindow(w.done, start, end)).length : null],
    ],
    vis: { score, previous, delta: score != null && previous != null ? score - previous : null, max, current: toPts(curVals), prev: toPts(prevVals) },
    rival,
    posts: { days, prevDays, tipLabels, total: paid ? days.reduce((a, b) => a + b, 0) : null, previous: paid ? prevPosts : null, max: Math.max(1, ...days, ...prevDays) },
  };
}

/** Round axis top ≥ the largest value (1, 2, 2.5, 5 × 10ⁿ); 1 when everything is zero. */
export function niceMax(...values) {
  const top = Math.max(0, ...values.filter((v) => Number.isFinite(v)));
  if (top <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(top));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * mag >= top) return m * mag;
  return 10 * mag;
}

/** Chart 2 empty note: shown only when no competitor is tracked or every bar in the period is zero, so it never covers data. */
export function rivalNote(rival = {}) {
  if (!rival.tracked) return "Track one competitor to compare";
  const any = [...(rival.you || []), ...(rival.them || [])].some((v) => (v || 0) > 0);
  return any ? null : "No comparison data in this period";
}
