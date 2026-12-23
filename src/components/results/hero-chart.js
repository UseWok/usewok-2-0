import { aiLogo } from "@/components/market/ai-logo";
import { platformLogo, platformName } from "@/components/results/content-platforms";

const DAY = 864e5;
// Every figure of the strips has its own daily line. w: the answers a day's rate is computed on (smoothing weight);
// raw: plain daily counts; bar: the daily count drawn as the orange bars.
export const SERIES = {
  v: { label: "Visibility rate", pct: true, w: "n", bar: "c" },
  ci: { label: "Citation rate", pct: true, w: "n", bar: "c" },
  sov: { label: "Share of voice", pct: true, w: "sw", bar: "c" },
  pos: { label: "Avg. brand position", w: "pn", bar: "c", fmt: (v) => `#${v.toFixed(1)}` },
  sent: { label: "Brand sentiment", pct: true, w: "sn", bar: "c", fmt: (v) => `${Math.round(v)}/100` },
  c: { label: "Brand mentions", raw: true, bar: "n" },
  n: { label: "Answers observed", raw: true, bar: "c" },
  cd: { label: "Cited sources", raw: true, bar: "cn" },
  cmp: { label: "Comparison presence", pct: true, w: "an", bar: "an" },
};
const BARS = { c: "Brand mentions", n: "Answers observed", cn: "Citations", an: "Comparison answers" };

// a share over a few days is the answers that hit ÷ the answers asked in that window, so a day with two answers never spikes to 100%
export const smooth = (rows, key, half, w = "n") => rows.map((r, i) => {
  if (r[key] == null) return null;
  const win = rows.slice(Math.max(0, i - half), i + half + 1).filter((x) => x[key] != null && x[w]);
  const n = win.reduce((a, x) => a + x[w], 0);
  return n ? win.reduce((a, x) => a + x[key] * x[w], 0) / n : null;
});
export const halfOf = (days) => (days <= 7 ? 0 : days <= 30 ? 1 : 3);

/** The day values the chart draws. spec (other sources than AI answers): { line, bar, label, barLabel } as plain daily counts. */
export function heroSeries(rows, key, days, spec) {
  if (spec) return { vals: rows.map((r) => r[spec.line] ?? null), ghost: null, bars: rows.map((r) => r[spec.bar] || 0), live: false, label: spec.label, barLabel: spec.barLabel, pct: false, dec: spec.dec };
  const c = SERIES[key] || SERIES.v;
  // a day without any answer has no value (the curve joins its neighbours), a measured day with nothing found is 0
  const vals = c.raw ? rows.map((r) => (r.n || r.cn ? r[key] ?? 0 : null)) : smooth(rows, key, halfOf(days), c.w);
  const ghost = key === "c" && rows.some((r) => r.p) ? rows.map((r) => r.p || 0) : null;
  return { ...c, vals, ghost, bars: rows.map((r) => r[c.bar] || 0), barLabel: BARS[c.bar], live: true };
}

const PLATFORM = {
  linkedin: "linkedin.com", x: "x.com", twitter: "x.com", bluesky: "bsky.app", mastodon: "joinmastodon.org", reddit: "reddit.com",
  medium: "medium.com", substack: "substack.com", devto: "dev.to", hashnode: "hashnode.com", threads: "threads.net",
  facebook: "facebook.com", instagram: "instagram.com", pinterest: "pinterest.com", quora: "quora.com",
  wordpress: "wordpress.com", ghost: "ghost.org", webflow: "webflow.com",
};

// the agent behind each intervention, drawn with its own mark on the curve
const AGENT_OF = { Researcher: "research", Strategist: "strategy", Writer: "writer", Promoter: "promoter", "Technical SEO": "techseo", "AI Visibility": "visibility", Community: "community", Authority: "authority" };

const markOf = (p, brand) => { const l = platformLogo(p, brand); return l === "/ai/mini.png" && PLATFORM[p] ? `/api/logo?domain=${PLATFORM[p]}` : l; };

/** What rides the curve: each assistant's latest return (it names the brand again after a measured day without it)
 *  and every intervention the agents shipped in the period, with its platform's mark. */
export function heroMarkers(d, dark) {
  const t0 = Date.parse(d.from), out = [];
  for (const e of d.ai?.engineRanks || []) {
    let at = -1, miss = 0;
    (e.days || []).forEach(([n, h], i) => { if (!n) return; if (h && miss) at = i; miss = h ? 0 : miss + 1; });
    if (at >= 0) out.push({ id: `ai-${e.k}`, i: at, icon: aiLogo(e.logo, dark), disc: e.logo, title: `${e.name} names ${d.brand} again` });
  }
  // the demo's sample contents were published months ago: in the demo they are spread over the period shown, so
  // the chart shows what a content does to the curve
  const done = (d.interventions || []).filter((r) => r.status === "Completed");
  const demo = done.filter((r) => r.sample);
  for (const r of done) {
    const k = demo.indexOf(r);
    if (k < 0 && Date.parse(r.at) < t0) continue;
    const i = k >= 0 ? Math.round(((k + 1) * (d.days - 1)) / (demo.length + 1)) : Math.min(d.days - 1, Math.floor((Date.parse(r.at) - t0) / DAY));
    const p = String(r.platform || "").toLowerCase();
    // a published content rides the top row as its platform's square logo; a technical fix stays a disc on the curve
    const own = p === "audit" || p === "agent", agent = AGENT_OF[r.role] || "squad", title = `${r.agent} · ${r.title || r.action}`;
    out.push({ id: r.id, i, tile: !own, agent, title: own ? title : `${title} · ${platformName(p)}`, icon: markOf(p, d.brand) });
    // a first time also puts the agent itself on the curve
    if (r.first && !own) out.push({ id: `${r.id}-first`, i, agent, title: `${r.agent} · First time · ${r.title}` });
  }
  return out;
}