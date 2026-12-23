import { LEVELS } from "@/lib/readiness-checks.server";

// Home cards: what the agents did and what it changed, from the stored records only (nothing is fetched outside).
const DAY = 864e5;
const REVIEW = /(^|\.)(g2|capterra|trustpilot|trustradius|getapp|softwareadvice|yelp|tripadvisor|glassdoor|avis-verifies|sitejabber|producthunt)\./;
const UGC = /(^|\.)(reddit|quora|youtube|stackoverflow|stackexchange|medium|substack|tiktok|instagram|facebook|x|twitter|linkedin|discord|github|dev|hashnode)\./;
const MEDIA = /(^|\.)(forbes|techcrunch|theverge|wired|bloomberg|reuters|nytimes|theguardian|bbc|cnn|businessinsider|lemonde|lesechos|lefigaro|zdnet|cnet|venturebeat|fastcompany|inc|entrepreneur|hbr|wsj|ft)\./;
function type(url, domain) {
  const u = String(url || "").toLowerCase(), h = String(domain || "");
  if (/\/(docs?|documentation|help|support|kb|knowledge|api|reference|developers?)(\/|$)/.test(u.replace(/^https?:\/\//, "")) || /^(docs|help|support|developers?)\./.test(h)) return "Documentation";
  if (/\.edu$|wikipedia\.|\/(learn|guide|guides|academy|course|courses|tutorial|how-to|glossary|what-is)(\/|-|$)/.test(h + u)) return "Educational";
  if (/\/(blog|articles?|news|posts?|insights|resources)(\/|$)/.test(u) || /^blog\./.test(h) || MEDIA.test(h + ".")) return "Blog & articles";
  if (REVIEW.test(h + ".") || /\/(reviews?|compare|vs|alternatives?|best)(\/|-|$)/.test(u)) return "Reviews & comparisons";
  if (UGC.test(h + ".")) return "Forums & social";
  return "Product pages";
}
function channel(s) {
  const h = String(s.domain || "") + ".", u = String(s.url || "").toLowerCase();
  if (s.is_own) return "Owned";
  if (/[?&](utm_medium=(cpc|paid|ppc|display)|gclid=|sponsored)/.test(u) || /\/sponsored\//.test(u)) return "Paid";
  if (REVIEW.test(h)) return "Review sites";
  if (UGC.test(h)) return "UGC";
  if (MEDIA.test(h) || /\/(news|press)(\/|$)/.test(u)) return "Earned";
  return "Third-party";
}
function count(list, fn) {
  const m = {};
  list.forEach((s) => { const k = fn(s); m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n);
}
// share of buyer questions where an assistant cites the brand, day by day
function presence(list) {
  const days = {};
  list.forEach((s) => {
    const d = String(s.scanned_at || "").slice(0, 10);
    if (!d || !s.prompt) return;
    const x = days[d] || (days[d] = { all: new Set(), own: new Set() });
    x.all.add(s.prompt);
    if (s.is_own) x.own.add(s.prompt);
  });
  return Object.keys(days).sort().slice(-30).map((d) => ({ d, v: Math.round((days[d].own.size / days[d].all.size) * 1000) / 10 }));
}
// per assistant: how many of the tracked questions cite the brand
function engines(list) {
  const all = Object.create(null), m = Object.create(null);
  list.forEach((s) => {
    if (!s.engine) return;
    if(s.prompt)(all[s.engine] ||= new Set()).add(s.prompt);
    const x = m[s.engine] || (m[s.engine] = new Set());
    if (s.is_own && s.prompt) x.add(s.prompt);
  });
  return Object.entries(m).map(([k, v]) => ({ k, own: v.size, of: all[k]?.size || 0 })).sort((a, b) => b.own - a.own);
}
export function auditOf(a) {
  if (!a || a.status !== "ok") return a ? { status: a.status, checked_at: a.checked_at } : null;
  const checks = a.readiness?.checks || [], crawl = a.crawl || [];
  const n = (s) => crawl.filter((b) => b.status === s).length;
  return {
    status: "ok", checked_at: a.checked_at, duration_ms: a.duration_ms, level: a.readiness?.level ?? 0, progress: a.readiness?.progress ?? 0,
    levels: LEVELS.map((L) => L.name), pass: checks.filter((c) => c.st === "pass").length, total: checks.filter((c) => c.st !== "na").length,
    pages: a.pages_crawled || 0, health: a.ai_health ?? null,
    bots: { allowed: n("allowed"), partial: n("partial"), blocked: n("blocked"), list: crawl.map((b) => [b.ua, b.status, b.type]) },
    rivals: (a.rivals || []).length, rivals_at: a.rivals_at || null,
  };
}

export function citationBreakdown(list) {
  return {total:list.length,types:count(list,s=>type(s.url,s.domain)),channels:count(list,channel),presence:presence(list),engines:engines(list)};
}
export async function homeCardsPayload(context, ws) {
  const e = context.getBase44().asServiceRole.entities;
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const [recent, audits] = await Promise.all([
    e.ScanSource.filter({ workspace_id: ws, is_demo: { $ne: true }, scanned_at: { $gte: since } }, "-scanned_at", 3000),
    e.SiteAudit.filter({ workspace_id: ws }, "-checked_at", 1),
  ]);
  return {
    ...citationBreakdown(recent), demo: recent.length > 0 && recent.every(s=>s.is_demo), audit:auditOf(audits[0]),
  };
}