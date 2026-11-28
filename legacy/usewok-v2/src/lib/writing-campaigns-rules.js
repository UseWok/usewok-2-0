/** Writing campaigns: reusable briefs (name, description, keywords…) Brand Studio reads before it writes. */
export const LIMITS = { name: 80, description: 1200, audience: 400, avoid: 400, positioning: 600, keywords: 15, keyword: 80 };
export const MIN_DESCRIPTION = 40;
export const MIN_POSITIONING = 20;
/** Setup screen 4 is a single choice among exactly these four goals. */
export const GOALS = ["Get mentioned by AI", "Rank on Google", "Win vs alternatives", "Explain the product"];
export const MIN_AUDIENCE = 8;
export const SOCIAL = ["Reddit", "LinkedIn", "X", "YouTube", "TikTok", "Facebook"];
export const MIN_KEYWORDS = 3;
export const UNTITLED = "Untitled campaign";

/** Same rule as the database trigger: paused stays paused; else ready = a real name + description ≥ 40
 *  + ≥ 3 keywords + ≥ 1 country. No human approval. */
export function campaignStatus(c = {}) {
  if (c.status === "paused") return "paused";
  const name = String(c.name || "").trim(), description = String(c.description || "").trim();
  return name.length >= 1 && name !== UNTITLED && (c.countries || []).length >= 1
    && description.length >= MIN_DESCRIPTION && (c.keywords || []).length >= MIN_KEYWORDS ? "ready" : "draft";
}

/** Host name without www from a URL or a bare domain ("https://www.acme.com/x" → "acme.com"); "" when not a domain. */
export function hostOf(value = "") {
  const v = String(value || "").trim();
  if (!v || !/\./.test(v) || /\s/.test(v)) return "";
  try { return new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`).hostname.replace(/^www\./i, "").toLowerCase(); } catch { return ""; }
}
/** One tracked competitor from typed text: a domain keeps its host as name, a plain name stays as typed. */
export function competitorFrom(text = "") {
  const v = String(text || "").trim().slice(0, 300);
  if (!v) return null;
  const domain = hostOf(v);
  return domain ? { name: domain, url: /^https?:\/\//i.test(v) ? v : `https://${domain}`, domain } : { name: v.slice(0, 120), url: null, domain: null };
}

/** Setup progress: seven one-question screens, each valid or not (Continue stays disabled until valid). */
export const SETUP_SCREENS = ["name", "website", "audience", "goal", "positioning", "countries", "competitor"];
export function setupValid(screen, c = {}) {
  switch (screen) {
    case "name": { const n = String(c.name || "").trim(); return n.length >= 1 && n.length <= LIMITS.name && n !== UNTITLED; }
    case "website": return Boolean(hostOf(c.website_url));
    case "audience": return String(c.audience || "").trim().length >= MIN_AUDIENCE;
    case "goal": return (c.goals || []).some((g) => GOALS.includes(g));
    case "positioning": return String(c.positioning || "").trim().length >= MIN_POSITIONING;
    case "countries": return (c.countries || []).length > 0;
    default: return true;
  }
}

/** Adds typed or pasted keywords (comma / new line). Case-insensitive duplicates are rejected; first casing wins; max 15. */
export function addKeywords(list = [], input = "") {
  const next = [...list];
  const seen = new Set(next.map((k) => k.toLowerCase()));
  let duplicates = 0, added = 0, full = false;
  for (const raw of String(input).split(/,|\n/)) {
    const k = raw.trim().slice(0, LIMITS.keyword);
    if (!k) continue;
    if (seen.has(k.toLowerCase())) { duplicates++; continue; }
    if (next.length >= LIMITS.keywords) { full = true; break; }
    seen.add(k.toLowerCase()); next.push(k); added++;
  }
  return { list: next, added, duplicates, full };
}

export function moveKeyword(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list]; const [k] = next.splice(from, 1); next.splice(to, 0, k); return next;
}

const STOP = new Set("about after also because been before being between both could does doing each every from have having here into just like more most much must only other over same should some such than that their them then there these they this those through very what when where which while with within without would your yours will make makes made help helps using used want need needs best".split(" "));

/** Deterministic keyword ideas: website name tokens, frequent description words (≥4 letters) and fixed templates. */
export function keywordPool({ brandName = "", description = "", audience = "" } = {}) {
  const words = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9][a-z0-9-]*/g) || [];
  const product = String(brandName || "").trim().toLowerCase();
  const nameTokens = words(brandName).filter((w) => w.length >= 3 && w !== product);
  const freq = new Map();
  for (const w of words(description)) if (w.length >= 4 && !STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  const nouns = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([w]) => w).slice(0, 6);
  const audienceWord = words(audience).find((w) => w.length >= 4 && !STOP.has(w)) || "";
  const pool = [];
  if (product) pool.push(`best ${product}`, ...(audienceWord ? [`${product} for ${audienceWord}`] : []), `${product} vs`, `${product} pricing`, `${product} alternative`);
  for (const n of nouns) pool.push(`best ${n}`, `how to ${n}`, ...(audienceWord ? [`${n} for ${audienceWord}`] : []), n);
  pool.push(...nameTokens);
  const seen = new Set();
  return pool.filter((k) => { const key = k.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; });
}

/** Eight ideas not already chosen; `round` reshuffles the remaining pool (Refresh). */
export function keywordSuggestions(ctx, keywords = [], round = 0, size = 8) {
  const taken = new Set(keywords.map((k) => k.toLowerCase()));
  const left = keywordPool(ctx).filter((k) => !taken.has(k.toLowerCase()));
  if (left.length <= size) return left;
  const start = (round * size) % left.length;
  return [...left.slice(start), ...left.slice(0, start)].slice(0, size);
}

/** Ready checklist: hard rules (To fix), soft advice (To check) and what already passes. */
export function campaignChecklist(c = {}) {
  const name = String(c.name || "").trim(), description = String(c.description || "").trim(), keywords = c.keywords || [];
  const fix = [], check = [], passed = [];
  if (!name) fix.push({ id: "name", title: "Name", helper: "Add a campaign name", cta: "Fix", step: "setup", q: 0 });
  else passed.push({ id: "name", label: "Name" });
  if (!String(c.audience || "").trim()) fix.push({ id: "audience", title: "Audience", helper: "Say who this campaign must convince", cta: "Fix", step: "setup", q: 2 });
  else passed.push({ id: "audience", label: "Audience" });
  if (!(c.countries || []).length) fix.push({ id: "countries", title: "Countries", helper: "Pick at least one market", cta: "Fix", step: "setup", q: 5 });
  else passed.push({ id: "countries", label: "Countries", metric: `${c.countries.length}` });
  if (String(c.positioning || "").trim().length < MIN_POSITIONING) fix.push({ id: "positioning", title: "Positioning", helper: "Write your wedge in at least 20 characters", cta: "Fix", step: "setup", q: 4 });
  else passed.push({ id: "positioning", label: "Positioning" });
  if (description.length < MIN_DESCRIPTION) fix.push({ id: "description", title: "Description", helper: "Write at least 40 characters so Brand Studio has enough context", cta: "Fix", step: "brief", focus: "description" });
  else passed.push({ id: "description", label: "Description", metric: `${description.length}` });
  if (keywords.length < MIN_KEYWORDS) fix.push({ id: "keywords", title: "Keywords", helper: "Add at least 3 keywords", cta: "Fix", step: "brief", focus: "keywords" });
  else passed.push({ id: "keywords", label: "Keywords", metric: `${keywords.length}` });
  if (!c.competitor) check.push({ id: "competitor", title: "Competitor", helper: "Optional — track one competitor to compare", cta: "Add", step: "setup", q: 6 });
  if (keywords.length >= MIN_KEYWORDS && keywords.length < 8) check.push({ id: "depth", title: "Keywords depth", helper: "8–15 keywords is a sweet spot", cta: "Add more", step: "brief", focus: "keywords" });
  if (description.length >= MIN_DESCRIPTION && description.length < 120) check.push({ id: "description-depth", title: "Description depth", helper: "Aim for 120+ characters for a stronger brief", cta: "Expand description", step: "brief", focus: "description" });
  if (!fix.length) passed.push({ id: "ready", label: "Ready to write" });
  return { fix, check, passed };
}

export function relativeTime(iso, now = Date.now()) {
  const t = Date.parse(iso || "");
  if (!Number.isFinite(t)) return "";
  const m = Math.floor(Math.max(0, now - t) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const yesterday = today.getTime() - 86400000;
  if (t >= today.getTime()) return `${h}h ago`;
  if (t >= yesterday) return "Yesterday";
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** lastUsedAt desc (never-used last), then updatedAt desc. */
export function sortCampaigns(list = []) {
  const ts = (v) => (v ? Date.parse(v) : NaN);
  return [...list].sort((a, b) => {
    const ua = ts(a.last_used_at), ub = ts(b.last_used_at);
    if (Number.isFinite(ua) !== Number.isFinite(ub)) return Number.isFinite(ua) ? -1 : 1;
    if (Number.isFinite(ua) && ua !== ub) return ub - ua;
    return (ts(b.updated_at) || 0) - (ts(a.updated_at) || 0);
  });
}

export const letterOf = (name) => (String(name || "").trim() || UNTITLED).charAt(0).toUpperCase();

