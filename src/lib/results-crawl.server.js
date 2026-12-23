// AI crawlers over time: for each kind (AI answers, indexing, training), one crawler per brand (eight at most) and,
// day by day, the share of the audited pages it may fetch, from robots.txt (its own group or the * rules), the live
// request sent with its user agent, and the pages' own responses. 100% = every audited page open to it.
const DAY = 864e5;
export const KINDS = ["userQuery", "search", "training"];
const ALIAS = { OpenAI: "ChatGPT", Anthropic: "Claude", Google: "Gemini", xAI: "Grok", Microsoft: "Copilot" };
const ORDER = ["ChatGPT", "Claude", "Gemini", "Perplexity", "Mistral", "Meta", "Grok", "Copilot", "DeepSeek", "Amazon", "Apple", "DuckDuckGo"];
const MAX = 8;
const usable = (audit) => (audit.pages || []).filter((p) => !p.status || p.status < 400).length;

export const brandOf = (platform) => { const b = String(platform || "").split(" · ")[0].trim(); return ALIAS[b] || b; };
const rank = (b) => { const i = ORDER.indexOf(b); return i < 0 ? 99 : i; };
const esc = (s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

// longest matching rule wins; on a tie Allow wins (Google's and RFC 9309's reading)
function allows(rules, path) {
  let verdict = "allow", len = -1;
  for (const r of rules || []) {
    const m = /^(allow|disallow)\s*:\s*(.*)$/i.exec(String(r).trim());
    if (!m || !m[2].trim()) continue;
    const pat = m[2].trim(), end = pat.endsWith("$"), body = end ? pat.slice(0, -1) : pat;
    if (!new RegExp(`^${body.split("*").map(esc).join(".*")}${end ? "$" : ""}`).test(path)) continue;
    const kind = m[1].toLowerCase();
    if (pat.length > len || (pat.length === len && kind === "allow")) { verdict = kind; len = pat.length; }
  }
  return verdict === "allow";
}

const pathOf = (url) => { try { const u = new URL(url); return u.pathname + u.search; } catch { return "/"; } };

/** Share (0-100) of an audit's pages the crawler may fetch; null when the audit did not check it. */
export function reach(audit, ua) {
  const c = (audit.crawl || []).find((x) => x.ua === ua);
  if (!c) return null;
  if (c.status === "blocked" || (c.code && c.code >= 400)) return 0;
  const pages = (audit.pages || []).filter((p) => !p.status || p.status < 400);
  if (!pages.length) return c.status === "partial" ? 50 : 100;
  const lower = ua.toLowerCase();
  const open = pages.filter((p) => allows(c.rules, pathOf(p.url)) && !(p.closed_to || []).some((b) => String(b).toLowerCase() === lower)).length;
  return (open / pages.length) * 100;
}

/** Every real crawler of each kind, the best-known assistants first; the eight most relevant (one per brand first,
 * then the next ones) are flagged `pick`: the card shows them until the visitor picks others. */
export function pickBots(list) {
  const out = Object.fromEntries(KINDS.map((k) => [k, []]));
  for (const c of list) {
    const L = out[c.type];
    if (L && !L.some((x) => x.ua === c.ua)) L.push({ ...c, brand: brandOf(c.platform) });
  }
  for (const k of KINDS) {
    const L = out[k].sort((a, b) => rank(a.brand) - rank(b.brand)), seen = new Set(), first = [];
    for (const c of L) if (first.length < MAX && !seen.has(c.brand)) { seen.add(c.brand); first.push(c); }
    for (const c of L) if (first.length < MAX && !first.includes(c)) first.push(c);
    out[k] = L.map((c) => ({ ...c, pick: first.includes(c) }));
  }
  return out;
}

/** audits: newest first, with checked_at, crawl, pages. Each day takes the last audit made by its end. */
export function crawlSeries(audits, days, now) {
  if (!audits.length || !audits[0].crawl?.length) return null;
  const asc = [...audits].reverse(), d0 = Math.floor(now / DAY) * DAY - (days - 1) * DAY;
  const perDay = Array.from({ length: days }, (_, i) => {
    let a = null;
    for (const x of asc) if (Date.parse(x.checked_at) < d0 + (i + 1) * DAY) a = x;
    return a;
  });
  const bots = pickBots(audits[0].crawl), total = usable(audits[0]);
  const tabs = Object.fromEntries(KINDS.map((k) => [k, bots[k].map((c) => {
    const vals = perDay.map((a) => (a ? reach(a, c.ua) : null)), now = vals.at(-1) ?? reach(audits[0], c.ua);
    return { k: c.ua, label: c.ua, brand: c.brand, pick: c.pick, ua: c.ua, logo: c.logo, status: c.status, vals, now, total, open: total && now != null ? Math.round((now * total) / 100) : null };
  })]));
  return { at: audits[0].checked_at, sample: false, audits: audits.length, tabs };
}

/** Sample workspaces: the same shape, drawn from the crawler list with a few access changes over the period. */
export function sampleSeries(list, days) {
  const bots = pickBots(list);
  const tabs = Object.fromEntries(KINDS.map((k, ki) => [k, bots[k].map((c, i) => {
    const seed = (i * 7 + ki * 3) % 10, end = c.status === "blocked" ? 0 : c.status === "partial" ? 58 + seed * 2 : 100 - (seed % 3) * 4;
    const start = seed % 4 === 1 ? Math.max(0, end - 46) : seed % 4 === 2 ? Math.min(100, end + 30) : end, cut = Math.round(days * (0.3 + (seed % 5) * 0.1));
    const ramp = Math.max(2, Math.round(days / 6)), vals = Array.from({ length: days }, (_, d) => start + (end - start) * Math.min(1, Math.max(0, (d - cut) / ramp)));
    return { k: c.ua, label: c.ua, brand: c.brand, pick: c.pick, ua: c.ua, logo: c.logo, status: c.status, vals, now: end, total: 48, open: Math.round((end * 48) / 100) };
  })]));
  return { at: null, sample: true, audits: 0, tabs };
}