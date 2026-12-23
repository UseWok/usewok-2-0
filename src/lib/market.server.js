// Market page, computed from the workspace's stored AI answers (ScanObservation). Deterministic and free:
// the same answers always give the same numbers, markers and suggestions.
import { assistantOf, citedSources } from "@/lib/server/scan-analytics";

const DAY = 864e5;
export const ENGINES = {
  chatgpt: { n: "ChatGPT", logo: "/models/chatgpt.png" },
  gemini: { n: "Gemini", logo: "/models/gemini.png" },
  perplexity: { n: "Perplexity", logo: "/models/perplexity.png" },
  google: { n: "Google AI Mode", logo: "/models/google-ai.svg" },
  copilot: { n: "Copilot", logo: "/models/copilot.svg" },
  grok: { n: "Grok", logo: "/models/grok.png" },
  claude: { n: "Claude", logo: "/models/claude.png" },
};
const SOURCES = [
  [/(^|\.)reddit\.com$/, "Reddit", "/ai/reddit.webp", "Answer the threads AI cites with a genuinely useful reply from your team."],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube", "/ai/youtube.webp", "Publish a short comparison video on the questions these answers cover."],
  [/(^|\.)linkedin\.com$/, "LinkedIn", "/ai/linkedin.webp", "Post expert takes from your team on the topics AI picks up."],
  [/(^|\.)medium\.com$/, "Medium", "/ai/medium.webp", "Publish a canonical article that answers these questions directly."],
  [/(^|\.)substack\.com$/, "Substack", "/ai/substack.webp", "Get featured in the newsletters AI already trusts."],
];
const STATUS = { planned: "In preparation", in_review: "In progress", scheduled: "In progress", pending_live: "In progress", published: "Done" };
const RANK = { "In preparation": 1, "In progress": 2, Done: 3 };

const round = (v) => (v == null ? null : Math.round(v * 10) / 10);
const top = (map, n) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);
const bump = (map, k, by = 1) => map.set(k, (map.get(k) || 0) + by);
const sourceOf = (domain) => {
  const s = SOURCES.find(([re]) => re.test(domain));
  return s ? { key: s[1], name: s[1], logo: s[2], action: s[3] } : { key: domain, name: domain, logo: `/api/logo?domain=${domain}`, action: "Earn a mention on this site: a guest piece, a listing or an expert quote." };
};

/** Prompt (lower-case) to the most advanced intervention of the content written for it. */
export function interventions(links, contents) {
  const byId = new Map(contents.map((c) => [c.id, c]));
  const out = new Map();
  for (const l of links) {
    const c = byId.get(l.content_id), status = c && STATUS[c.status];
    if (!status) continue;
    const key = l.prompt.trim().toLowerCase(), was = out.get(key);
    if (!was || RANK[status] > RANK[was.status]) out.set(key, { status, title: c.title });
  }
  return out;
}

function quoteOf(text, domain) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return "";
  const word = domain.split(".")[0], at = t.toLowerCase().indexOf(word);
  if (at < 0) return t.slice(0, 160) + (t.length > 160 ? "…" : "");
  const from = Math.max(0, at - 70);
  return (from ? "…" : "") + t.slice(from, at + 110) + (at + 110 < t.length ? "…" : "");
}

export function buildMarket({ rows, brand, focus, tracked, days, now, plans, sample, language, market }) {
  const day0 = Math.floor(now / DAY) * DAY - (days - 1) * DAY;
  const valid = rows.filter((r) => r.status === "ok" && typeof r.mentions_brand === "boolean")
    .map((r) => ({ ...r, t: Date.parse(r.observed_at), e: assistantOf(String(r.model || ""))?.k || null }));
  const cur = valid.filter((r) => r.t >= day0 && r.t <= now);
  let prev = valid.filter((r) => r.t >= day0 - days * DAY && r.t < day0), recent = cur;
  // no previous period stored yet: compare the two halves of this one
  if (prev.length < 20) { const mid = day0 + (days * DAY) / 2; prev = cur.filter((r) => r.t < mid); recent = cur.filter((r) => r.t >= mid); }
  const has = (r, d) => (d === brand ? r.mentions_brand === true : r.competitor_domain === d);
  const pct = (set, d) => (set.length ? (set.filter((r) => has(r, d)).length / set.length) * 100 : null);
  const delta = (d, a = recent, b = prev) => { const x = pct(a, d), y = pct(b, d); return x == null || y == null ? null : x - y; };

  // competitors seen in the answers, most present first
  const seen = new Map();
  for (const r of cur) if (r.competitor_domain && r.competitor_domain !== brand) bump(seen, r.competitor_domain);
  const auto = !(tracked || []).length;
  const list = (auto ? top(seen, 4).map(([d]) => d) : tracked).filter((d) => d !== brand);
  if (focus !== brand && !list.includes(focus) && !seen.has(focus)) focus = brand;

  // daily presence, smoothed over a few days so one quiet day does not read as a collapse
  const buckets = Array.from({ length: days }, () => ({ n: 0, h: 0, e: {} }));
  for (const r of cur) {
    const b = buckets[Math.floor((r.t - day0) / DAY)];
    if (!b) continue;
    const hit = has(r, focus) ? 1 : 0;
    b.n++; b.h += hit;
    if (r.e) { const e = (b.e[r.e] ||= [0, 0]); e[0]++; e[1] += hit; }
  }
  const half = days <= 30 ? 1 : 3;
  const points = [];
  buckets.forEach((_, i) => {
    let n = 0, h = 0;
    for (let j = Math.max(0, i - half); j <= Math.min(days - 1, i + half); j++) { n += buckets[j].n; h += buckets[j].h; }
    if (n) points.push({ i, v: round((h / n) * 100) });
  });

  // one assistant on each clear rise (the one that named the domain most) and each clear drop (the one that named it least)
  const markers = [];
  if (points.length > 4) {
    const vals = points.map((p) => p.v), range = Math.max(...vals) - Math.min(...vals), thr = Math.max(3, range * 0.2), k = days <= 30 ? 3 : 7;
    points.forEach((p, j) => {
      const near = vals.slice(Math.max(0, j - k), j + k + 1), before = vals.slice(Math.max(0, j - 2 * k), j + 1);
      const peak = p.v >= Math.max(...near) && p.v - Math.min(...before) >= thr;
      const dip = p.v <= Math.min(...near) && Math.max(...before) - p.v >= thr;
      if ((!peak && !dip) || markers.some((m) => Math.abs(m.i - p.i) < k)) return;
      const tally = {};
      for (let d = Math.max(0, p.i - k); d <= p.i; d++) for (const [e, [n, h]] of Object.entries(buckets[d].e)) { const x = (tally[e] ||= [0, 0]); x[0] += n; x[1] += h; }
      const ranked = Object.entries(tally).filter(([e, [n]]) => n && ENGINES[e]).sort((a, b) => (b[1][1] - a[1][1]) || (b[1][1] / b[1][0] - a[1][1] / a[1][0]));
      const pick = peak ? ranked[0] : ranked.at(-1);
      if (pick) markers.push({ i: p.i, v: p.v, kind: peak ? "rise" : "drop", engine: pick[0], name: ENGINES[pick[0]].n, logo: ENGINES[pick[0]].logo, hits: pick[1][1] });
    });
  }

  // assistants measured often enough to give a meaningful share
  const platforms = Object.keys(ENGINES).map((k) => {
    const set = cur.filter((r) => r.e === k);
    return set.length >= 5 ? { key: k, name: ENGINES[k].n, logo: ENGINES[k].logo, v: round(pct(set, focus)), d: round(delta(focus, recent.filter((r) => r.e === k), prev.filter((r) => r.e === k))), n: set.length } : null;
  }).filter(Boolean).sort((a, b) => b.v - a.v);

  // two daily suggestions, by fixed rules: who overtook the focus, who is rising fastest, who the focus passed, who dropped hardest
  const fa = pct(recent, focus), fb = pct(prev, focus);
  const cands = [brand, ...seen.keys()].filter((d) => d !== focus && (d === brand || seen.get(d) >= 5)).map((d) => ({ d, a: pct(recent, d), b: pct(prev, d) }))
    .filter((c) => c.a != null && c.b != null).map((c) => ({ ...c, delta: c.a - c.b }));
  const who = focus === brand ? "you" : focus;
  const rules = [
    [(c) => c.b < fb && c.a > fa, (c) => c.a - fa, () => `Overtook ${who}`],
    [(c) => c.delta >= 3, (c) => c.delta, (c) => `Rising fast, +${Math.round(c.delta)} pts`],
    [(c) => c.b > fb && c.a < fa, (c) => fa - c.a, () => (focus === brand ? "You overtook them" : `${focus} overtook them`)],
    [(c) => c.delta <= -3, (c) => -c.delta, (c) => `Sharp drop, ${Math.round(c.delta)} pts`],
    [(c) => c.a >= fa, (c) => fa - c.a, () => `Just ahead of ${who}`],
    [(c) => c.a < fa, (c) => c.a - fa, () => `Closest behind ${who}`],
  ];
  const suggestions = [];
  for (const [test, score, why] of rules) {
    const best = cands.filter((c) => test(c) && !suggestions.some((s) => s.domain === c.d)).sort((x, y) => score(y) - score(x))[0];
    if (best && suggestions.length < 2) suggestions.push({ domain: best.d, reason: why(best), v: round(best.a) });
  }
  // still short of two: the next closest to the focus
  for (const c of cands.filter((x) => !suggestions.some((s) => s.domain === x.d)).sort((x, y) => Math.abs(x.a - fa) - Math.abs(y.a - fa))) {
    if (suggestions.length >= 2) break;
    suggestions.push({ domain: c.d, reason: c.a >= fa ? `Just ahead of ${who}` : `Close behind ${who}`, v: round(c.a) });
  }

  const comparison = [brand, ...list].map((d) => ({ domain: d, brand: d === brand, v: round(pct(cur, d)), d: round(delta(d)) }));

  // buyer questions where another domain is named more often than the focus
  const byPrompt = new Map();
  for (const r of cur) (byPrompt.get(r.prompt) || byPrompt.set(r.prompt, []).get(r.prompt)).push(r);
  const gaps = [];
  for (const [prompt, set] of byPrompt) {
    const doms = new Set(set.map((r) => r.competitor_domain).filter(Boolean));
    if (focus !== brand) doms.add(brand);
    doms.delete(focus);
    const fv = pct(set, focus);
    const [rival, rv] = [...doms].map((d) => [d, pct(set, d)]).sort((a, b) => b[1] - a[1])[0] || [];
    if (!rival || rv - fv < 1) continue;
    const plan = plans.get(prompt.trim().toLowerCase());
    gaps.push({
      prompt, focus: round(fv), rival, rivalV: round(rv), answers: set.length,
      intervention: plan ? plan.status : "Monitoring", content: plan?.title || null,
      evidence: set.filter((r) => has(r, rival)).sort((a, b) => b.t - a.t).slice(0, 3)
        .map((r) => ({ engine: ENGINES[r.e]?.n || r.model, logo: ENGINES[r.e]?.logo || null, at: r.observed_at, quote: quoteOf(r.response_text, rival) })),
    });
  }
  gaps.sort((a, b) => (b.rivalV - b.focus) - (a.rivalV - a.focus));

  // third-party sites the answers cite, counted once per answer
  const src = new Map();
  for (const r of cur) {
    const keys = new Set();
    for (const c of citedSources(r)) {
      if (c.domain === brand || c.domain.endsWith("." + brand)) continue;
      const s = sourceOf(c.domain);
      const e = src.get(s.key) || src.set(s.key, { ...s, n: 0, pages: new Map(), prompts: new Map(), rivals: new Map() }).get(s.key);
      bump(e.pages, c.url);
      if (keys.has(s.key)) continue;
      keys.add(s.key); e.n++; bump(e.prompts, r.prompt);
      if (r.competitor_domain) bump(e.rivals, r.competitor_domain);
      if (r.mentions_brand) bump(e.rivals, brand);
    }
  }
  const sources = [...src.values()].sort((a, b) => b.n - a.n).slice(0, 6).map((s) => ({
    key: s.key, name: s.name, logo: s.logo, action: s.action, share: round((s.n / Math.max(1, cur.length)) * 100), answers: s.n,
    pages: top(s.pages, 4).map(([url, n]) => ({ url, n })), prompts: top(s.prompts, 3).map(([q, n]) => ({ q, n })),
    rivals: top(s.rivals, 4).map(([d, n]) => ({ d, n, brand: d === brand })),
  }));

  return {
    brand, focus, list, auto, suggestions, days, day0: new Date(day0).toISOString(), sample,
    headline: { v: round(pct(cur, focus)), d: round(delta(focus)) },
    series: { points, markers },
    platforms, comparison, gaps: gaps.slice(0, 5), sources,
    topics: [...byPrompt].sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([p]) => p),
    scope: { from: new Date(day0).toISOString(), to: new Date(now).toISOString(), observations: cur.length, engines: platforms.map((p) => p.name), language, market },
  };
}