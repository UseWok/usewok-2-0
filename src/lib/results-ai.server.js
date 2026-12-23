// AI side of the Results page, computed from the workspace's stored AI answers (ScanObservation).
// Every figure is a plain count over valid answers; nothing is estimated. Cells and metrics without enough answers say so.
import { assistantOf } from "@/lib/server/scan-analytics";
import { ENGINES } from "@/lib/market.server";
import { citedSources } from "@/lib/results-cited.server";

const DAY = 864e5;
const round = (v) => (v == null || !isFinite(v) ? null : Math.round(v * 10) / 10);
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };

// Questions grouped by topic with keyword rules, first match wins; anything else is a use-case question.
const TOPICS = [
  ["Product features", /\bfeature|what is|how does|does .{2,40} (have|support|offer)|capabilit|\bwork\b/i],
  ["Integrations", /integrat|connect|\bapi\b|zapier|plugin|works with|sync/i],
  ["Pricing", /pric|\bcost|cheap|afford|\bfree\b|\bplans?\b|budget|worth/i],
  ["Alternatives", /alternative|\bvs\.?\b|versus|compar|competitor|instead of|similar to/i],
  ["Best practices", /best practice|\btips?\b|guide|improve|strategy|checklist|mistake/i],
];
const TOPIC_NAMES = [...TOPICS.map((t) => t[0]), "Use cases"];
// "Use cases" is placed before Alternatives in the grid, as in the reference layout
const GRID_TOPICS = ["Product features", "Integrations", "Pricing", "Use cases", "Alternatives", "Best practices"];
export const topicOf = (q) => {
  const order = [TOPICS[1], TOPICS[2], TOPICS[3], TOPICS[4], TOPICS[0]]; // specific intents before the generic "what is"
  return (order.find(([, re]) => re.test(q)) || ["Use cases"])[0];
};
export const COVER_ENGINES = [
  { k: "chatgpt", n: "ChatGPT" }, { k: "gemini", n: "Gemini" }, { k: "perplexity", n: "Perplexity" }, { k: "google", n: "Google" },
];
const level = (n, rate) => (n < 3 ? "insufficient" : rate < 25 ? "weak" : rate < 60 ? "regular" : "strong");

function excerpt(text, brand) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  const word = brand.split(".")[0], at = word ? t.toLowerCase().indexOf(word) : -1;
  const from = Math.max(0, at - 60);
  const s = at < 0 ? t.slice(0, 180) : t.slice(from, at + 120);
  return (from && at >= 0 ? "…" : "") + s + (s.length < t.length ? "…" : "");
}

export function normalise(rows) {
  return rows.filter((r) => r.status === "ok" && typeof r.mentions_brand === "boolean")
    .map((r) => ({ ...r, t: Date.parse(r.observed_at), e: assistantOf(String(r.model || ""))?.k || null }));
}

export function buildAi({ rows, brand, days, now, audit }) {
  const day0 = Math.floor(now / DAY) * DAY - (days - 1) * DAY;
  const valid = normalise(rows);
  const cur = valid.filter((r) => r.t >= day0 && r.t <= now);
  const prev = valid.filter((r) => r.t >= day0 - days * DAY && r.t < day0);
  const share = (set, test) => (set.length ? (set.filter(test).length / set.length) * 100 : null);
  const named = (r) => r.mentions_brand === true;
  const cites = (r) => (r.citations || []).some((c) => { const h = host(c?.url || ""); return h && (h === brand || h.endsWith("." + brand)); });
  const vis = share(cur, named), visPrev = share(prev, named);

  // daily brand mentions, this period and the one before, aligned day by day
  const daily = Array.from({ length: days }, () => [0, 0]);
  for (const r of cur) if (named(r)) daily[Math.min(days - 1, Math.floor((r.t - day0) / DAY))][0]++;
  for (const r of prev) if (named(r)) { const i = Math.floor((r.t - (day0 - days * DAY)) / DAY); if (i >= 0 && i < days) daily[i][1]++; }

  // topic × engine grid with the questions behind each cell
  const cells = {};
  for (const r of cur) {
    if (!COVER_ENGINES.some((x) => x.k === r.e)) continue;
    const c = (cells[`${topicOf(r.prompt || "")}|${r.e}`] ||= { n: 0, h: 0, samples: [] });
    c.n++; if (named(r)) c.h++;
    if (c.samples.length < 4 && !c.samples.some((s) => s.prompt === r.prompt)) c.samples.push({ prompt: String(r.prompt).slice(0, 200), named: named(r), at: r.observed_at, quote: excerpt(r.response_text, brand) });
  }
  const coverage = GRID_TOPICS.map((topic) => ({
    topic,
    cells: COVER_ENGINES.map(({ k }) => {
      const c = cells[`${topic}|${k}`] || { n: 0, h: 0, samples: [] };
      const rate = c.n ? (c.h / c.n) * 100 : null;
      return { engine: k, n: c.n, rate: round(rate), level: level(c.n, rate || 0), samples: c.samples };
    }),
  }));

  // citations, share of voice, position, tone
  const domains = new Map();
  for (const r of cur) for (const c of r.citations || []) { const h = host(c?.url || c?.domain && `https://${c.domain}` || ""); if (h) domains.set(h, (domains.get(h) || 0) + 1); }
  const totalCites = [...domains.values()].reduce((a, b) => a + b, 0);
  const brandRows = cur.filter(named);
  const rivalRows = cur.filter((r) => r.competitor_domain && r.competitor_domain !== brand);
  const positions = brandRows.map((r) => r.position).filter((p) => p > 0);
  const tones = brandRows.map((r) => r.sentiment).filter((s) => typeof s === "number");
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const bots = audit?.bots || [];

  // per day: every figure of the strip gets its own daily line (answers, naming, linking, rivals, rank, tone, sources)
  const per = Array.from({ length: days }, () => ({ n: 0, h: 0, ci: 0, b: 0, r: 0, ps: 0, pn: 0, ss: 0, sn: 0, an: 0, ah: 0 }));
  const engDays = {};
  for (const r of cur) {
    const i = Math.min(days - 1, Math.floor((r.t - day0) / DAY)), x = per[i], hit = named(r);
    x.n++; if (hit) x.h++; if (cites(r)) x.ci++;
    if (hit) x.b++; else if (r.competitor_domain && r.competitor_domain !== brand) x.r++;
    if (hit && r.position > 0) { x.ps += r.position; x.pn++; }
    if (hit && typeof r.sentiment === "number") { x.ss += r.sentiment; x.sn++; }
    if (topicOf(r.prompt || "") === "Alternatives") { x.an++; if (hit) x.ah++; }
    if (r.e) { const e = (engDays[r.e] ||= Array.from({ length: days }, () => [0, 0])); e[i][0]++; if (hit) e[i][1]++; }
  }
  const alt = cur.filter((r) => topicOf(r.prompt || "") === "Alternatives");
  // ranked lists: engines, topics, prompts (rate = answers naming the brand ÷ answers, with the sample size)
  const tally = (set, key) => { const m = new Map(); for (const r of set) { const k = key(r); if (!k) continue; const x = m.get(k) || [0, 0]; x[0]++; if (named(r)) x[1]++; m.set(k, x); } return m; };
  const eCur = tally(cur, (r) => r.e), ePrev = tally(prev, (r) => r.e);
  const ranks = (m) => [...m].map(([k, [n, h]]) => ({ k, n, h, rate: round((h / n) * 100) }));
  // the strongest rival on each prompt: the competitor named most often in the same answers, with its own share
  const withRival = (list, set) => list.map((x) => {
    const m = new Map(); let n = 0;
    for (const r of set) { if (!r.prompt || String(r.prompt).slice(0, 200) !== x.k) continue; n++; const c = r.competitor_domain; if (c && c !== brand) m.set(c, (m.get(c) || 0) + 1); }
    const top = [...m].sort((a, b) => b[1] - a[1])[0];
    return top && n ? { ...x, rival: { domain: top[0], h: top[1], rate: round((top[1] / n) * 100) } } : x;
  });

  // goals: answers that reached each outcome, their share of all answers and the same count on the period before
  const top3 = (r) => named(r) && r.position > 0 && r.position <= 3, first = (r) => named(r) && r.position === 1;
  const GOALS = [
    ["named", "Named in the answer", named], ["linked", "Linked to your site", cites], ["top3", "Ranked in the top 3", top3], ["first", "Recommended first", first],
    ["positive", "Spoken of positively", (r) => named(r) && typeof r.sentiment === "number" && r.sentiment >= 60],
    ["chosen", "Chosen over rivals", (r) => named(r) && topicOf(r.prompt || "") === "Alternatives"],
  ];
  const goals = GOALS.map(([k, label, test]) => {
    const n = cur.filter(test).length, p = prev.filter(test).length;
    return { k, label, n, rate: cur.length ? round((n / cur.length) * 100) : null, d: prev.length >= 20 && p ? round(((n - p) / p) * 100) : null };
  });
  // funnel: each step keeps the answers of the step before that also reached it
  const STEPS = [["asked", "Answers observed", () => true], ["named", "Named", named], ["top3", "Top 3", top3], ["first", "First", first], ["linked", "First and linked", (r) => first(r) && cites(r)]];
  const funnel = STEPS.map(([k, label, test]) => ({ k, label, n: cur.filter(test).length }));

  return {
    observations: cur.length,
    engines: [...new Set(cur.map((r) => r.e).filter(Boolean))].map((k) => ENGINES[k]?.n || k),
    prompts: [...new Set(cur.map((r) => r.prompt).filter(Boolean))].slice(0, 40),
    visibility: { v: round(vis), d: vis != null && visPrev != null && prev.length >= 20 ? round(vis - visPrev) : null, n: cur.length },
    citation: { v: round(share(cur, cites)), n: cur.length },
    sov: { v: brandRows.length + rivalRows.length ? round((brandRows.length / (brandRows.length + rivalRows.length)) * 100) : null, n: brandRows.length + rivalRows.length },
    position: { v: round(mean(positions)), n: positions.length },
    sentiment: { v: round(mean(tones)), n: tones.length },
    overlap: { v: brandRows.length ? round((brandRows.filter((r) => r.competitor_domain && r.competitor_domain !== brand).length / brandRows.length) * 100) : null, n: brandRows.length },
    sources: [...domains].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([d, n]) => ({ domain: d, n, share: round((n / totalCites) * 100), own: d === brand || d.endsWith("." + brand) })),
    crawlers: bots.length ? { open: bots.filter((b) => b.state === "open").length, total: bots.length, at: audit.checked_at } : null,
    mentions: { v: brandRows.length, prev: prev.length >= 20 ? prev.filter(named).length : null },
    daily: daily.map(([c, p], i) => {
      const x = per[i], pc = (a, b) => (b ? round((a / b) * 100) : null);
      return {
        c, p, n: x.n, v: pc(x.h, x.n), ci: pc(x.ci, x.n), sw: x.b + x.r, sov: pc(x.b, x.b + x.r),
        pn: x.pn, pos: x.pn ? round(x.ps / x.pn) : null, sn: x.sn, sent: x.sn ? round(x.ss / x.sn) : null,
        an: x.an, cmp: pc(x.ah, x.an),
      };
    }),
    cited: citedSources({ cur, prev, brand, days, day0 }),
    comparison: { v: alt.length ? round((alt.filter(named).length / alt.length) * 100) : null, n: alt.length, prompts: withRival(ranks(tally(alt, (r) => r.prompt && String(r.prompt).slice(0, 200))).sort((a, b) => b.n - a.n).slice(0, 10), alt) },
    engineRanks: ranks(eCur).filter((x) => ENGINES[x.k]).map((x) => {
      const p = ePrev.get(x.k);
      return { ...x, name: ENGINES[x.k].n, logo: ENGINES[x.k].logo, d: p && p[0] >= 10 ? round(x.rate - (p[1] / p[0]) * 100) : null, days: engDays[x.k] || [] };
    }).sort((a, b) => b.rate - a.rate || b.n - a.n),
    topicRanks: ranks(tally(cur, (r) => topicOf(r.prompt || ""))).sort((a, b) => b.n - a.n),
    promptRanks: withRival(ranks(tally(cur, (r) => r.prompt && String(r.prompt).slice(0, 200))).sort((a, b) => b.n - a.n || b.rate - a.rate).slice(0, 12), cur),
    coverage,
    goals, funnel,
    topics: TOPIC_NAMES,
  };
}