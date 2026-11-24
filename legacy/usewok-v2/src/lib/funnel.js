import { supabase } from "@/integrations/supabase/client";

/** First-party analytics. One anonymous session id per browser tab (30 min idle
 *  window), first-touch source per session, the signed-in user id when known.
 *  Never stores IPs, query strings, or personal fields, and never blocks a flow. */
const SESSION_KEY = "usewok.funnel.session";
const IDLE_MS = 30 * 60 * 1000;

const clip = (v, n = 200) => (v ? String(v).slice(0, n) : null);

/** Classifies only what is actually detectable; never guesses. */
export function classifySource(utmSource, referrerHost) {
  const u = (utmSource || "").toLowerCase();
  const r = (referrerHost || "").toLowerCase();
  const pick = (s) => {
    if (!s) return null;
    if (/google/.test(s)) return "Google";
    if (/chatgpt|openai/.test(s)) return "ChatGPT";
    if (/perplexity/.test(s)) return "Perplexity";
    if (/linkedin|lnkd\.in/.test(s)) return "LinkedIn";
    if (/^(x|twitter)$|(^|\.)x\.com$|t\.co$|twitter/.test(s)) return "X";
    if (/mail|newsletter|substack|email/.test(s)) return "Email";
    if (/bing/.test(s)) return "Bing";
    return null;
  };
  if (u) return pick(u) || "Other referral";
  if (r) return pick(r) || "Other referral";
  return "Direct";
}

function readSession() {
  try {
    const raw = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) || "null");
    if (raw && Date.now() - raw.last < IDLE_MS) return raw;
  } catch { /* fresh session below */ }
  return null;
}

function session() {
  let s = readSession();
  let fresh = false;
  if (!s) {
    fresh = true;
    const q = new URLSearchParams(window.location.search);
    let host = "";
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch { host = ""; }
    if (host === window.location.hostname.replace(/^www\./, "")) host = "";
    const utm = { utm_source: clip(q.get("utm_source"), 100), utm_medium: clip(q.get("utm_medium"), 100), utm_campaign: clip(q.get("utm_campaign"), 100) };
    s = {
      id: (crypto.randomUUID?.() || `${Date.now()}${Math.random().toString(36).slice(2)}`).replace(/-/g, "").slice(0, 32),
      referrer: clip(host), landing: clip(window.location.pathname), ...utm,
      source: classifySource(utm.utm_source, host),
    };
  }
  s.last = Date.now();
  try { window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  return { s, fresh };
}

export function analyticsSessionId() {
  if (typeof window === "undefined") return null;
  return session().s.id;
}

let userId = null;
supabase.auth.getSession().then(({ data }) => { userId = data?.session?.user?.id || null; }, () => {});
supabase.auth.onAuthStateChange((_e, sess) => { userId = sess?.user?.id || null; });

let last = "";
export function trackFunnel(event, step = null, metadata = {}) {
  if (typeof window === "undefined" || window.location.pathname.startsWith("/admin") || window.location.pathname === "/invitation" || window.location.pathname.startsWith("/.lovable/oauth")) return;
  const key = `${event}:${step}:${window.location.pathname}`;
  if ((event === "view" || event === "page_view") && key === last) return;
  last = key;
  const device = window.innerWidth < 768 ? "mobile" : window.innerWidth < 1100 ? "tablet" : "desktop";
  const { s, fresh } = session();
  const base = {
    session_id: s.id, user_id: userId, path: clip(window.location.pathname), referrer: s.referrer, source: s.source,
    utm_source: s.utm_source, utm_medium: s.utm_medium, utm_campaign: s.utm_campaign, landing_page: s.landing, device,
  };
  const rows = [];
  if (fresh && event !== "session_start") rows.push({ ...base, event: "session_start", step: null, metadata: { device } });
  rows.push({ ...base, event, step, metadata: { device, path: base.path, ...metadata } });
  const alias = event === "view" ? { q1_brand: "questionnaire_started", results: "results_viewed", recommendation: "pricing_viewed" }[step]
    : event === "analysis_done" ? "questionnaire_completed" : event === "checkout_click" ? "checkout_opened" : null;
  if (alias) rows.push({ ...base, event: alias, step, metadata: { device } });
  supabase.from("funnel_events").insert(rows).then(() => {}, () => {});
}

/** Named screens derived from the route, so every page view is attributable. */
export function trackPageView(pathname) {
  trackFunnel("page_view", pathname === "/" ? "landing" : pathname.split("/").filter(Boolean).slice(0, 2).join("/"));
  if (pathname === "/app") trackFunnel("workspace_opened");
  if (pathname === "/app/campaign") trackFunnel("brand_brief_opened");
}

let installed = false;
/** Records every click on a link leading into the questionnaire (Get started / Dashboard). */
export function installCtaTracking() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("click", (e) => {
    const a = e.target?.closest?.("a[href]");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (!href.startsWith("/onboarding") || window.location.pathname.startsWith("/onboarding")) return;
    const label = (a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 40);
    const where = a.closest("nav") ? "navigation" : a.closest("section, header")?.className?.toString().split(" ")[0] || "page";
    trackFunnel("cta_click", "landing", { label, where: where.slice(0, 40) });
  }, true);
}
