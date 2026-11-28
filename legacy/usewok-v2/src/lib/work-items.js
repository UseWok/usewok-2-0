import { campaignDeadline } from './campaign-deadline';

// Shared view model for customer work: one list built from real delivery items and deliverables.
export const PHASE_LABEL = {
  scheduled: "Scheduled",
  researching_topic: "Researching topic",
  selecting_angle: "Selecting angle",
  optimizing: "Optimizing",
  preparing_visuals: "Preparing visuals",
  preparing_visual: "Preparing visual",
  formatting: "Formatting",
  quality_check: "Quality check",
  prepared: "Prepared",
  checking_listing: "Checking listing",
  preparing_company_info: "Preparing company information",
  submitting: "Submitting",
  researching_opportunity: "Researching opportunity",
  qualification: "Qualification",
  preparing_placement: "Preparing placement",
  product_research: "Product research",
  script_preparation: "Script preparation",
  production_preparation: "Production preparation",
  recording: "Recording",
  visual_packaging: "Visual packaging",
  published: "Published",
  verified: "Verified",
  researching: "Researching",
  researching_targets: "Researching targets",
  researching_angle: "Researching angle",
  writing: "Writing",
  drafting: "Drafting",
  creating_image: "Creating image",
  scripting: "Scripting",
  producing: "Producing video",
  editing: "Editing",
  preparing_submission: "Preparing submission",
  preparing: "Preparing",
  ready_for_review: "Ready for review",
  approved: "Approved",
  submitted: "Submitted",
  live: "Live",
  blocked: "On hold",
  not_started: "Not started",
};

export const phaseTone = (phase) =>
  ["live", "published", "verified", "submitted"].includes(phase) ? "done"
    : phase === "ready_for_review" || phase === "prepared" ? "review"
      : phase === "scheduled" ? "scheduled"
        : phase === "blocked" || phase === "not_started" ? "muted" : "working";

import { directoryName, directorySite } from "./directory-identity.js";
import { destinationPlatforms } from "./work-preview.js";

/** Phases that count as completed work everywhere (submitted directories and client-approved content included). */
export const DONE_PHASES = ["live", "published", "verified", "submitted"];
export const isDonePhase = (phase) => DONE_PHASES.includes(phase);

const TYPE_LABEL = { directory: "Directory", backlink: "Backlink", linkedin_post: "Social", x_post: "Social", youtube_video: "Video", youtube_short: "Video", campaign_visual: "Visual" };
const PATH = {};

function itemPhase(row) {
  if (row.status === "verified") return "verified";
  if (row.status === "delivered") return "live";
  if (row.status === "submitted") return "submitted";
  if (row.status === "blocked") return "blocked";
  if (["scheduled", "ready"].includes(row.status)) return "scheduled";
  return row.phase && PHASE_LABEL[row.phase] ? row.phase : "checking_listing";
}

function deliverablePhase(row) {
  if (row.status === "published") return "published";
  if (row.status === "live") return "live";
  if (["needs_review", "in_review"].includes(row.status)) return "ready_for_review";
  if (row.status === "approved") return "approved";
  if (row.status === "submitted") return "submitted";
  if (row.status === "planned") return "scheduled";
  if (row.status === "scheduled") return "scheduled";
  if (["failed", "rejected"].includes(row.status)) return "blocked";
  return row.phase && PHASE_LABEL[row.phase] ? row.phase : "preparing";
}

/** Paid pricing platforms (Premium Launch) are shown as Authority links, never as ordinary directories. */
const PAID_DIRECTORY = /(^|\.)(saaslocator\.com|startupjuicer\.com|productwatch\.io)$/i;

export function buildWork(items = [], rows = [], { includeEditorial = true } = {}) {
  const placements = items.filter((row) => row.status !== "cancelled").map((row) => {
    const phase = itemPhase(row);
    const paid = row.resource_snapshot?.type === "backlink" || PAID_DIRECTORY.test(directorySite(row) || "");
    return {
      id: row.id, title: directoryName(row) || (paid ? "Authority link" : "Directory submission"), named: Boolean(directoryName(row)), site: directorySite(row),
      kind: paid ? "Backlink" : TYPE_LABEL[row.resource_snapshot?.type] || "Directory",
      icon: "link", phase, planned: row.scheduled_for, extra: paid, done: isDonePhase(phase) ? (row.verified_at || row.completed_at || row.phase_changed_at || row.updated_at) : null,
      url: row.proof_url, path: "/app/work", created: row.created_at,
    };
  });
  const content = rows.filter((row) => row.status !== "cancelled" && (includeEditorial || row.category !== "editorial")).map((row) => {
    const phase = deliverablePhase(row);
    const kind = TYPE_LABEL[row.type] || "Article";
    return {
      id: row.id, title: row.title, kind, icon: kind === "Social" ? "social" : kind === "Video" ? "video" : "article", phase,
      planned: row.planned_at || row.created_at, extra: ["authority", "social"].includes(row.category) || kind === "Video", done: isDonePhase(phase) ? (row.published_at || row.updated_at || row.planned_at || row.created_at) : null,
      url: row.public_url, type: row.type, channel: row.channel, platforms: destinationPlatforms(row), destinations: Array.isArray(row.destinations) ? row.destinations : [], created: row.created_at, deliverableId: row.id, reviewUrl: row.review_url, path: "/app/work",
    };
  });
  // Keep genuine submissions, including historic anonymous receipts and directories outside the plan.
  const anyNamed = placements.some((p) => p.named && p.kind === "Directory");
  let listed = placements.filter((p) => !(anyNamed && p.kind === "Directory" && !p.named && !isDonePhase(p.phase)));
  if (anyNamed) {
    // One entry per directory: the most advanced row wins (a real submission outranks its scheduled slot).
    const RANK = { live: 5, published: 5, verified: 5, submitted: 4, approved: 3, scheduled: 1, blocked: 0 };
    const best = new Map();
    for (const p of listed) {
      if (p.kind !== "Directory" || !p.named) continue;
      const key = p.title.toLowerCase();
      const cur = best.get(key);
      if (!cur || RANK[p.phase] > RANK[cur.phase] || (RANK[p.phase] === RANK[cur.phase] && p.url && !cur.url)) best.set(key, p);
    }
    listed = listed.map((p) => (p.kind === "Directory" && p.named ? best.get(p.title.toLowerCase()) : p));
    const seen = new Set();
    listed = listed.filter((p) => {
      const key = p.kind === "Directory" && p.named ? `dir:${p.title.toLowerCase()}` : p.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  return [...listed.filter(p => !content.some(c => c.id === p.id)), ...content];
}

export const isActive = (w) => !["scheduled", "not_started", "live", "published", "verified", "submitted", "approved", "blocked", "ready_for_review", "prepared"].includes(w.phase);

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

const RTF = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
export function ago(value) {
  if (!value) return "";
  const s = (new Date(value).getTime() - Date.now()) / 1000;
  const abs = Math.abs(s);
  if (abs < 60) return "just now";
  if (abs < 3600) return RTF.format(Math.round(s / 60), "minute");
  if (abs < 86400) return RTF.format(Math.round(s / 3600), "hour");
  return RTF.format(Math.round(s / 86400), "day");
}

export const fmtDate = (value) => value ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

export function activityText(event) {
  const m = event.metadata || {};
  const title = m.title || "Work item";
  switch (event.event_type) {
    case "work.phase": return m.text ? `${m.text}: ${title}` : `${PHASE_LABEL[m.phase] || "Updated"}: ${title}`;
    case "placement.live": return `${title} is live`;
    case "placement.status_changed":
      if (m.to === "in_progress") return `Started: ${title}`;
      if (m.to === "submitted") return `${title} submission completed`;
      return `${title} — ${PHASE_LABEL[m.to] || "updated"}`;
    case "placement.created": return `${title} added to your plan`;
    case "deliverable.created": return `${title} added to your plan`;
    case "brief.locked": case "brief.updated": return title;
    default:
      if (m.to === "needs_review") return `${title} is ready for your review`;
      if (m.to === "published" || m.to === "live") return `${title} is live`;
      return m.to ? `${title} — ${PHASE_LABEL[m.to] || m.to.replace(/_/g, " ")}` : title;
  }
}

export function activityTone(event) {
  const m = event.metadata || {};
  if (event.event_type === "placement.live" || ["published", "live", "submitted"].includes(m.to)) return "done";
  if (m.to === "needs_review" || m.phase === "ready_for_review") return "review";
  return "muted";
}

// Hide no-op status rows (e.g. scheduled -> scheduled) so activity stays meaningful.
export const meaningfulActivity = (events = []) => events.filter((e) => !(e.metadata?.from && e.metadata.from === e.metadata.to));

export function briefState(order, now = Date.now()) {
  const deadline = campaignDeadline(order);
  const open = Boolean(order && !order.brief_locked_at && deadline && now < deadline);
  return { open, hoursLeft: open ? Math.max(1, Math.ceil((deadline - now) / 3600000)) : 0, deadline };
}

// Each type's real workflow, mirroring the database workflow_next definitions.
export const WORKFLOWS = {
  Article: ["scheduled", "researching_topic", "selecting_angle", "drafting", "optimizing", "preparing_visuals", "quality_check", "prepared", "published", "live"],
  Directory: ["scheduled", "checking_listing", "preparing_company_info", "preparing_submission", "submitting", "submitted", "live"],
  Social: ["scheduled", "researching_angle", "drafting", "preparing_visual", "formatting", "quality_check", "prepared", "published", "live"],
  Video: ["scheduled", "product_research", "script_preparation", "production_preparation", "recording", "editing", "visual_packaging", "quality_check", "prepared", "published", "live"],
  Backlink: ["scheduled", "researching_opportunity", "qualification", "preparing_placement", "submitted", "live"],
};

/** Cumulative series from real dates only, drawn from day 1 up to today (it grows one day at a time). */
export function cumulativeSeries(work = [], start, now = Date.now(), days = 10) {
  if (!start) return Array.from({ length: days }, (_, i) => ({ date: `Day ${i + 1}`, planned: 0, value: 0 }));
  const t0 = new Date(start).getTime();
  const dayOf = (d) => (d ? Math.min(days, Math.max(1, Math.floor((new Date(d).getTime() - t0) / 86400000) + 1)) : null);
  const today = Math.min(days, Math.max(1, Math.floor((now - t0) / 86400000) + 1));
  return Array.from({ length: today }, (_, i) => {
    const n = i + 1;
    return {
      date: `Day ${n}`,
      planned: work.filter((w) => (dayOf(w.planned) ?? days) <= n).length,
      value: work.filter((w) => w.done && dayOf(w.done) <= n).length,
    };
  });
}
