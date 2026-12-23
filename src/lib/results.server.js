// Activity side of the Results page: interventions, social posts and authority sources, from stored records only.
const DAY = 864e5;
const SOCIAL = new Set(["linkedin", "x", "twitter", "bluesky", "mastodon", "reddit", "threads", "facebook", "instagram", "pinterest"]);
const STATUS = { published: "Completed", pending_live: "Publishing", scheduled: "Scheduled", in_review: "In review" };
const when = (c) => c.published_at || c.scheduled_at || c.updated_date || c.created_date;

/** Issues present in the previous audit and gone (or fewer) in the latest one. */
export function fixedIssues(audits) {
  const [now, before] = audits;
  if (!now || !before) return [];
  const left = new Map((now.issues || []).map((i) => [i.key, i.count || 0]));
  return (before.issues || []).map((i) => ({ key: i.key, name: i.name || i.key, fixed: (i.count || 0) - (left.get(i.key) || 0) }))
    .filter((i) => i.fixed > 0).map((i) => ({ ...i, at: now.checked_at }));
}

/** One row per day of the period, from the audits on record: pages discovered and crawled by the latest audit of that
 *  day (carried until the next one), and the issues resolved that day (drop in errors + warnings + notices between an
 *  audit and the one before it), plus their running total. Sample workspaces get a sample trail, tagged as such. */
export function auditDaily(trail, days, now, sample) {
  const t0 = Math.floor(now / DAY) * DAY - (days - 1) * DAY;
  const iso = (i) => new Date(t0 + i * DAY).toISOString().slice(0, 10);
  if (!trail?.length) {
    if (!sample) return null;
    let total = 0;
    return Array.from({ length: days }, (_, i) => {
      const found = Math.round(30 + (12 * i) / Math.max(1, days - 1)), fixed = i % 6 === 3 ? 1 + (i % 4) : 0;
      total += fixed;
      return { d: iso(i), found, crawled: Math.round(found * 0.86), fixed, resolved: total, sample: true };
    });
  }
  const A = [...trail].sort((a, b) => Date.parse(a.checked_at) - Date.parse(b.checked_at));
  const open = (a) => (a.errors || 0) + (a.warnings || 0) + (a.notices || 0);
  let k = -1, total = 0;
  return Array.from({ length: days }, (_, i) => {
    let fixed = 0;
    while (k + 1 < A.length && Date.parse(A[k + 1].checked_at) < t0 + (i + 1) * DAY) {
      k++;
      if (k > 0 && Date.parse(A[k].checked_at) >= t0) fixed += Math.max(0, open(A[k - 1]) - open(A[k]));
    }
    total += fixed;
    const a = A[k];
    return { d: iso(i), found: a ? a.pages_found ?? null : null, crawled: a ? a.pages_crawled || 0 : 0, fixed, resolved: a ? total : null };
  });
}

const ROLE = { aura: ["Aura", "Strategist"], atlas: ["Atlas", "Researcher"], nova: ["Nova", "Writer"], orbit: ["Orbit", "Technical SEO"], pulse: ["Pulse", "Promoter"] };
// the demonstration's own first times, days ago
const DEMO_FIRSTS = [["aura", "Set the first growth strategy", 6], ["atlas", "Read the first AI answers about the brand", 11], ["orbit", "Checked the whole website for the first time", 17]];

export function buildInterventions({ contents, pubs, audits, firsts = [], now = Date.now() }) {
  const live = new Map(), where = new Map();
  for (const p of pubs) {
    if (p.status === "live" && p.url && !live.has(p.content_id)) live.set(p.content_id, p.url);
    if (p.platform && p.platform !== "blog" && !where.has(p.content_id)) where.set(p.content_id, p.platform);
  }
  // the sample contents stand in until the workspace has a real one, flagged so the card says so
  const real = contents.filter((c) => STATUS[c.status] && !c.is_demo), sample = !real.length;
  const list = sample ? contents.filter((c) => STATUS[c.status] && c.is_demo) : real;
  const rows = list.map((c) => {
    const post = c.kind === "post", status = STATUS[c.status];
    const what = post ? `${(c.primary_platform || "Social").replace(/^./, (s) => s.toUpperCase())} post` : "Article";
    return {
      id: c.id, agent: post ? "Pulse" : "Nova", role: post ? "Promoter" : "Writer", status, at: when(c), platform: (c.primary_platform !== "blog" && c.primary_platform) || where.get(c.id) || c.primary_platform || (post ? "social" : "blog"), title: c.title,
      action: status === "Completed" ? `${what} published: ${c.title}` : status === "Scheduled" ? `${what} scheduled: ${c.title}` : `${what} ${status.toLowerCase()}: ${c.title}`,
      proof: c.cms_url || live.get(c.id) || null, sample: sample || undefined,
    };
  });
  for (const f of fixedIssues(audits)) rows.push({ id: `fix-${f.key}`, agent: "Orbit", role: "Technical SEO", status: "Completed", at: f.at, platform: "audit", title: `Fixed ${f.fixed} × ${f.name.toLowerCase()}`, action: `Fixed ${f.fixed} × ${f.name.toLowerCase()}`, proof: null, verified: "Confirmed by the latest site audit" });
  // the very first article and the very first post are milestones too
  for (const agent of ["Nova", "Pulse"]) {
    const L = rows.filter((r) => r.agent === agent && r.status === "Completed" && r.at).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    if (L[0]) L[0].first = true;
  }
  const first = (id, key, title, at, extra) => ({ id, agent: ROLE[key][0], role: ROLE[key][1], status: "Completed", at, platform: "agent", title, action: title, proof: null, first: true, ...extra });
  const miles = [...firsts.filter((t) => ROLE[t.agent] && t.finished_at && !["article", "post"].includes(t.kind)).map((t) => first(`t-${t.id}`, t.agent, t.title, t.finished_at)),
    ...(sample && list.length && !firsts.length ? DEMO_FIRSTS.map(([k, title, d]) => first(`demo-${k}`, k, title, new Date(now - d * DAY).toISOString(), { sample: true })) : [])];
  const recent = (L, n) => L.filter((r) => r.at).sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, n);
  return recent([...recent(rows, 8), ...recent(miles, 4)], 12);
}

export function buildSocial({ pubs, contents, days, now }) {
  const from = now - days * DAY, titles = new Map(contents.map((c) => [c.id, c.title]));
  const mine = pubs.filter((p) => SOCIAL.has(String(p.platform).toLowerCase()) && !p.is_demo);
  const inPeriod = mine.filter((p) => p.status === "live" && Date.parse(p.published_at || 0) >= from);
  const by = new Map();
  for (const p of inPeriod) by.set(p.platform, (by.get(p.platform) || 0) + 1);
  return {
    published: inPeriod.length,
    scheduled: mine.filter((p) => p.status === "scheduled").length,
    networks: [...by].sort((a, b) => b[1] - a[1]).map(([platform, n]) => ({ platform, n })),
    posts: mine.slice(0, 8).map((p) => ({ id: p.id, platform: p.platform, url: p.url || null, status: p.status, at: p.published_at || p.created_date, title: titles.get(p.content_id) || "Post" })),
  };
}

const plain = (md) => String(md || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[#>*_`|~-]+/g, " ").replace(/\s+/g, " ").trim();

/** Every article and post of the workspace with where it went out. The sample contents stand in until the first real one. */
export function buildLibrary({ contents, pubs }) {
  const real = contents.filter((c) => !c.is_demo), sample = !real.length && contents.length > 0, list = sample ? contents : real;
  const byContent = new Map();
  for (const p of pubs) if (!!p.is_demo === sample) { const L = byContent.get(p.content_id) || []; L.push(p); byContent.set(p.content_id, L); }
  const at = (c) => c.published_at || c.scheduled_at || c.updated_date;
  const items = [...list].sort((a, b) => Date.parse(at(b) || 0) - Date.parse(at(a) || 0)).slice(0, 36).map((c) => {
    const P = byContent.get(c.id) || [], live = P.find((p) => p.status === "live" && p.url && p.canonical) || P.find((p) => p.status === "live" && p.url);
    return {
      id: c.id, kind: c.kind || "article", title: c.title, image: c.image_url || null, status: c.status || "planned", at: at(c) || null,
      platforms: [...new Set([c.primary_platform, ...P.map((p) => p.platform)].filter(Boolean))].slice(0, 4),
      url: live?.url || c.cms_url || null, excerpt: plain(c.body).slice(0, 180), keywords: (c.keywords || []).slice(0, 2),
    };
  });
  const n = (f) => list.filter(f).length;
  return { sample, items, counts: { all: list.length, article: n((c) => (c.kind || "article") === "article"), post: n((c) => c.kind === "post"), live: n((c) => c.status === "published") } };
}

/** Every dated article and post (scheduled or published) with where it goes out, for the Calendar view. */
export function buildCalendar({ contents, pubs }) {
  const real = contents.filter((c) => !c.is_demo), sample = !real.length && contents.length > 0, list = sample ? contents : real;
  const byContent = new Map();
  for (const p of pubs) if (!!p.is_demo === sample) { const L = byContent.get(p.content_id) || []; L.push(p); byContent.set(p.content_id, L); }
  const items = list.map((c) => {
    const P = byContent.get(c.id) || [], at = c.published_at || c.scheduled_at || P.find((p) => p.published_at)?.published_at;
    if (!at) return null;
    const live = P.find((p) => p.status === "live" && p.url && p.canonical) || P.find((p) => p.status === "live" && p.url);
    return {
      id: c.id, kind: c.kind || "article", title: c.title, image: c.image_url || null, status: c.status || "planned", at,
      platforms: [...new Set([c.primary_platform, ...P.map((p) => p.platform)].filter(Boolean))].slice(0, 4), url: live?.url || c.cms_url || null,
    };
  }).filter(Boolean).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return { sample, items };
}