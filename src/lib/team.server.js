import { AGENTS, CAPS, KNOWLEDGE } from "@/components/team/team-model";
import { CATALOG } from "@/lib/integrations-catalog";
import { fixedIssues } from "@/lib/results.server";
import { demoTeam } from "@/lib/team-demo.server";

const DAY = 864e5;
const GROUP = Object.fromEntries(CATALOG.map((c) => [c.id, c.group]));
const NAME = Object.fromEntries(CATALOG.map((c) => [c.id, c.name]));
const SOCIAL = new Set(["linkedin", "x", "twitter", "bluesky", "mastodon", "facebook", "instagram", "tiktok", "pinterest", "reddit", "threads"]);
const cap = (s) => String(s || "").replace(/^./, (c) => c.toUpperCase());
const t = (r) => Date.parse(r.published_at || r.updated_date || r.created_date || 0) || 0;
const byNew = (a, b) => t(b) - t(a);
const sum = (L) => L.reduce((n, f) => n + (f.fixed || 0), 0);

/** What the team may do, from the workspace's connections and the capabilities it suspended. */
function autonomy(ws, integrations) {
  const groups = new Set(integrations.map((i) => GROUP[i.provider]));
  const cms = groups.has("cms"), social = groups.has("social"), off = new Set(ws.capabilities_off || []);
  const base = { research: "Enabled", monitoring: "Enabled", articles: cms ? "Authorized" : "Not connected", website: cms ? "Authorized" : "Not connected",
    technical: cms ? "Limited access" : "Not connected", social: social ? "Authorized" : "Not connected" };
  const caps = CAPS.map((c) => ({ key: c.key, status: off.has(c.key) ? "Paused" : base[c.key], paused: off.has(c.key),
    connections: integrations.filter((i) => (c.key === "social" ? GROUP[i.provider] === "social" : ["articles", "website", "technical"].includes(c.key) && GROUP[i.provider] === "cms")).map((i) => NAME[i.provider] || cap(i.provider)) }));
  const status = ws.autopilot_paused ? "paused" : caps.some((c) => c.status !== "Enabled" && c.status !== "Authorized") ? "limited" : "active";
  return { caps, status, paused: !!ws.autopilot_paused };
}

/** The team's shared memory: what the team wrote or corrected, otherwise what the workspace already tells. */
function knowledge(ws, fallback) {
  const saved = ws.knowledge || {};
  return KNOWLEDGE.map((k) => {
    const s = saved[k.key];
    return s?.text != null ? { key: k.key, text: s.text, edited: s.at || null } : { key: k.key, text: fallback[k.key] || "", edited: null };
  });
}

function realTeam({ ws, brand, contents, pubs, audits, obs, integrations, home, now }) {
  const recent = (iso, days = 30) => !!iso && now - Date.parse(iso) < days * DAY;
  const published = contents.filter((c) => c.status === "published" && recent(c.published_at)).sort(byNew);
  const queue = contents.filter((c) => c.status === "planned" || c.status === "in_review").sort(byNew);
  const refreshed = contents.filter((c) => c.status === "published" && !recent(c.published_at) && recent(c.updated_date));
  const posts = contents.filter((c) => c.kind === "post" && recent(c.updated_date));
  const live = pubs.filter((p) => p.status === "live" && recent(p.published_at || p.created_date)).sort(byNew);
  const planned = pubs.filter((p) => p.status === "scheduled").sort((a, b) => t(a) - t(b));
  const title = (id) => contents.find((c) => c.id === id)?.title || "a content";
  const audit = audits[0], fixed = fixedIssues(audits), fixedN = sum(fixed);
  const prompts = new Map();
  for (const o of obs) { const p = prompts.get(o.prompt) || { hit: false, n: 0 }; p.n++; p.hit ||= !!o.mentions_brand; prompts.set(o.prompt, p); }
  const gaps = [...prompts].filter(([, p]) => !p.hit).sort((a, b) => b[1].n - a[1].n).map(([k]) => k);
  const unfav = obs.filter((o) => o.mentions_brand && o.sentiment != null && o.sentiment < 40).length;
  const named = obs.filter((o) => o.mentions_brand).length, vis = obs.length ? Math.round((named / obs.length) * 100) : null;
  const edits = (ws.prompt_edits || []).filter((e) => recent(e.at)).length;

  const strategy = [
    { id: "s1", title: "Improve visibility for buyer-intent queries", agents: ["atlas", "aura", "nova"], status: gaps.length ? "In progress" : prompts.size ? "Done" : "Planned",
      progress: prompts.size ? 1 - gaps.length / prompts.size : 0, objective: "Be named in AI answers to the questions buyers ask right before choosing.",
      why: prompts.size ? `${gaps.length} of ${prompts.size} tracked buyer questions do not name ${brand} yet.` : "Waiting for the first AI answer scan.",
      interventions: queue.slice(0, 4).map((c) => ({ title: `"${c.title}" in preparation`, by: "Nova", at: c.updated_date })),
      results: vis != null ? `${vis}% of the AI answers of the last 30 days name ${brand}.` : "No AI answer measured yet." },
    { id: "s2", title: "Update declining product pages", agents: ["nova", "orbit"], status: audit ? "In progress" : "Planned",
      progress: audit ? fixedN / Math.max(1, fixedN + (audit.errors || 0) + (audit.warnings || 0)) : 0, objective: "Keep every page healthy, readable by crawlers and up to date.",
      why: audit ? `The latest audit found ${audit.errors || 0} errors and ${audit.warnings || 0} warnings on ${audit.pages_crawled || 0} pages.` : "Waiting for the first site audit.",
      interventions: fixed.slice(0, 4).map((f) => ({ title: `${f.fixed} × ${f.name} fixed`, by: "Orbit", at: f.at })).concat(refreshed.slice(0, 2).map((c) => ({ title: `"${c.title}" refreshed`, by: "Nova", at: c.updated_date }))),
      results: fixedN ? `${fixedN} issues verified as fixed by the latest audit.` : "No verified fix yet." },
    { id: "s3", title: "Distribute the latest contents", agents: ["pulse", "nova"], status: planned.length ? "Scheduled" : live.length ? "Done" : "Planned",
      progress: live.length + planned.length ? live.length / (live.length + planned.length) : 0, objective: "Make every new content visible where buyers already are.",
      why: planned.length ? `${planned.length} publications are scheduled.` : "No publication scheduled.",
      interventions: [...planned.slice(0, 3), ...live.slice(0, 2)].map((p) => ({ title: `"${title(p.content_id)}" on ${cap(p.platform)}${p.status === "scheduled" ? " (scheduled)" : ""}`, by: "Pulse", at: p.published_at || p.created_date })),
      results: live.length ? `${live.length} publications live in the last 30 days.` : "No publication live yet." },
  ];

  const ev = [];
  published.slice(0, 4).forEach((c) => ev.push({ id: `c${c.id}`, at: c.published_at, agent: "nova", text: `Nova published "${c.title}"`, detail: c.slice ? `Written for ${c.slice}.` : "Published to your site.", why: "It answers buyer questions tracked by Atlas.", to: "/workspace/studio" }));
  queue.slice(0, 2).forEach((c) => ev.push({ id: `q${c.id}`, at: c.updated_date, agent: "aura", text: `Aura prioritized "${c.title}"`, detail: "Added to the plan and briefed Nova.", why: "Selected among the opportunities found by Atlas.", to: "/workspace/studio" }));
  live.slice(0, 4).forEach((p) => ev.push({ id: `p${p.id}`, at: p.published_at || p.created_date, agent: "pulse", text: `Pulse distributed "${title(p.content_id)}" on ${cap(p.platform)}`, detail: p.url || "Live on the platform.", why: "Spreading contents helps assistants find and cite them.", to: "/workspace/results/social" }));
  audits.slice(0, 2).forEach((a, i) => ev.push({ id: `a${i}`, at: a.checked_at, agent: "orbit", text: `Orbit audited ${a.pages_crawled || 0} pages`, detail: `${a.errors || 0} errors, ${a.warnings || 0} warnings; health ${a.health ?? "–"}/100.`, why: "The site is checked after every change.", to: "/workspace/results" }));
  if (obs.length) ev.push({ id: "o", at: obs[0].observed_at, agent: "atlas", text: `Atlas checked ${prompts.size} buyer questions`, detail: `${obs.length} AI answers read; ${gaps.length} questions do not name you yet.`, why: "Daily monitoring of your AI visibility.", to: "/workspace/market" });
  const activity = ev.filter((e) => e.at).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 8);

  const writer = ws.agent_settings?.writer;
  // the measured figures the strategy is built from: weekly visibility, the brands named most, the site, the publications
  const weeks = [4, 3, 2, 1, 0].map((k) => {
    const to = now - k * 7 * DAY, L = obs.filter((o) => { const at = Date.parse(o.observed_at); return at > to - 7 * DAY && at <= to; });
    return { label: new Date(to).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), v: L.length ? Math.round((L.filter((o) => o.mentions_brand).length / L.length) * 100) : null };
  });
  const seen = {};
  obs.forEach((o) => { if (o.competitor_domain) seen[o.competitor_domain] = (seen[o.competitor_domain] || 0) + 1; });
  const rivals = Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([domain, k]) => ({ name: domain, domain, v: Math.round((k / obs.length) * 100) }));
  return {
    figures: { vis, prompts: prompts.size, answers: obs.length, weeks, rivals, published: published.length, live: live.length, planned: planned.length,
      audit: audit ? { health: audit.health ?? null, ai: audit.ai_health ?? null, pages: audit.pages_crawled || 0, open: (audit.errors || 0) + (audit.warnings || 0) } : null },
    verified: fixedN + published.length + live.length,
    agents: {
      aura: { state: "Planning", current: queue[0] ? `Prioritizing "${queue[0].title}"` : "Reviewing results to set the next priorities", metric: [strategy.filter((s) => s.status !== "Done").length, "strategic priorities"],
        impact: [["Strategic priorities defined", strategy.length], ["Opportunities evaluated", gaps.length + contents.length], ["Initiatives launched", published.length + planned.length], ["Strategy adjustments", edits]],
        latest: queue[0] ? { text: `Prioritized "${queue[0].title}".`, to: "/workspace/studio", where: "Studio" } : null,
        next: planned[0] ? `Review the impact of "${title(planned[0].content_id)}" once it is live.` : "Pick the next opportunity from Atlas's findings." },
      atlas: { state: "Monitoring", current: obs.length ? "Analyzing buyer questions" : "Waiting for the first AI answer scan", metric: [gaps.length, "opportunities identified"],
        impact: [["Buyer questions monitored", prompts.size], ["Competitor gaps identified", gaps.length], ["Unfavourable brand descriptions", unfav], ["Opportunities passed to Nova", queue.length]],
        latest: gaps[0] ? { text: `Found a gap on "${gaps[0]}".`, to: "/workspace/market", where: "Market" } : null, next: "Monitor the visibility of newly updated pages." },
      nova: { state: queue.length ? "Working" : "Waiting", current: queue[0] ? `Writing "${queue[0].title}"` : "Waiting for the next brief", metric: [published.length, "contents published"],
        impact: [["Articles published", published.filter((c) => c.kind !== "post").length], ["Existing contents updated", refreshed.length], ["Website pages improved", published.filter((c) => c.cms_url).length], ["Social contents prepared", posts.length]],
        latest: published[0] ? { text: `Published "${published[0].title}".`, to: "/workspace/studio", where: "Studio" } : null,
        next: queue[1] ? `Draft "${queue[1].title}".` : "Refresh the contents that lost visibility." },
      orbit: { state: audit && recent(audit.checked_at, 1) ? "Verifying" : "Monitoring", current: audit ? "Checking your website" : "Waiting for the first site audit", metric: [fixedN, "technical fixes verified"],
        impact: [["Pages audited", audit?.pages_crawled || 0], ["Broken links fixed", sum(fixed.filter((f) => /broken|404|link/i.test(f.key)))], ["Metadata improvements", sum(fixed.filter((f) => /meta|title|description|h1|canonical/i.test(f.key)))], ["Verified technical fixes", fixedN]],
        latest: fixed[0] ? { text: `Verified the fix of "${fixed[0].name}" on ${fixed[0].fixed} pages.`, to: "/workspace/results", where: "Results" } : audit ? { text: `Audited ${audit.pages_crawled || 0} pages.`, to: "/workspace/results", where: "Results" } : null,
        next: audit?.errors ? `Resolve the ${audit.errors} remaining errors.` : "Re-check the site after the next publication." },
      pulse: { state: planned.length ? "Scheduled" : "Waiting", current: planned[0] ? `Preparing "${title(planned[0].content_id)}" for ${cap(planned[0].platform)}` : "Preparing your next campaign", metric: [live.length, "publications distributed"],
        impact: [["Social posts published", live.filter((p) => SOCIAL.has(p.platform)).length], ["Scheduled publications", planned.length], ["Platforms reached", new Set(live.map((p) => p.platform)).size], ["Articles syndicated", live.filter((p) => !p.canonical && !SOCIAL.has(p.platform)).length]],
        latest: live[0] ? { text: `Distributed "${title(live[0].content_id)}" on ${cap(live[0].platform)}.`, to: "/workspace/results/social", where: "Results" } : null,
        next: planned[0] ? `Publish on ${cap(planned[0].platform)}.` : "Share the next published content." },
    },
    strategy, activity,
    knowledge: {
      company: [ws.name, home?.title].filter(Boolean).join(" · "), products: home?.text ? home.text.slice(0, 280) : "",
      audience: ws.target_audience || "", competitors: (ws.tracked_competitors || []).join(", "),
      voice: [writer?.tone && writer.tone !== "neutral" ? `Tone: ${writer.tone}.` : "", writer?.memory || ""].filter(Boolean).join(" "),
      content: contents.length ? `${contents.length} contents; latest: ${contents.slice().sort(byNew).slice(0, 3).map((c) => `"${c.title}"`).join(", ")}.` : "",
      performance: vis != null ? `${vis}% of ${obs.length} AI answers in the last 30 days name ${brand}.` : "",
      integrations: integrations.map((i) => NAME[i.provider] || cap(i.provider)).join(", "),
    },
  };
}

/** Everything the Team page shows. */
export function buildTeam(input) {
  const { ws, brand, now, integrations, sample } = input;
  const base = sample ? demoTeam(now, brand) : realTeam(input);
  const auto = autonomy(ws, integrations);
  const norm = (s) => ({ ...s, interventions: s.interventions.map((i) => (Array.isArray(i) ? { title: i[0], by: i[1], at: new Date(now - i[2] * DAY).toISOString() } : i)) });
  return {
    sample, brand, figures: base.figures || null, status: auto.status, paused: auto.paused, autonomy: auto.caps,
    stats: { agents: AGENTS.length, skills: 8, verified: base.verified },
    agents: base.agents, strategy: base.strategy.map(norm), activity: base.activity, knowledge: knowledge(ws, base.knowledge),
  };
}