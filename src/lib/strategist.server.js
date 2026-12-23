// Strategist data: contents, the prompts each one targets, where it is published and which sources AI
// answers cite. Records are admin-only at the database level; every read and write here is scoped to a
// workspace the caller was checked to belong to.
import { demoBody } from "@/lib/strategist-demo-body.server";
import { CHECK_NAMES, LEVELS } from "@/lib/readiness-checks.server";

const db = (context) => context.getBase44().asServiceRole.entities;
const LIMIT = 500;

const pick = (r, keys) => Object.fromEntries(keys.map((k) => [k, r[k] ?? null]));
const C_KEYS = ["id", "cms_provider", "cms_url", "title", "kind", "status", "keywords", "slice", "image_url", "primary_platform", "scheduled_at", "published_at", "presence_before", "presence_after", "presence_series", "first_cited_at", "is_demo", "created_date", "updated_date"];
const P_KEYS = ["id", "content_id", "prompt"];
const PUB_KEYS = ["id", "content_id", "platform", "url", "canonical", "status", "published_at"];
const S_KEYS = ["id", "content_id", "engine", "prompt", "url", "domain", "is_own", "scanned_at"];

// Pictures inside the text (the cover excluded), shown in the table's Visuals column: the first three, plus the total.
const IMG = /!\[[^\]]*\]\((https:[^)\s]+)\)/g;
function visualsOf(r) {
  const out = [];
  for (const m of String(r.body || "").matchAll(IMG)) {
    if (m[1] !== r.image_url && !out.includes(m[1])) out.push(m[1]);
  }
  return out;
}
// Words of the text itself: images, links targets and Markdown symbols are not counted.
function wordsOf(r) {
  const text = String(r.body || "").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\]\([^)]*\)/g, " ").replace(/[#>*_`|~\-[\]]/g, " ");
  return (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length;
}

// Keep the existing library window and include every remaining record relevant to the Home timeline.
async function timelineRows(entity,query,sort){
 const field=sort.slice(1),cutoff=Date.now()-31*86400000;
 let page=await entity.filter(query,{sort,limit:LIMIT});
 const rows=page.items.slice();
 while(page.has_more&&page.next_cursor&&Date.parse(page.items.at(-1)?.[field])>=cutoff){
  page=await entity.filter(query,{sort,limit:LIMIT,cursor:page.next_cursor});
  rows.push(...page.items.filter(row=>Date.parse(row[field])>=cutoff));
 }
 return rows;
}
export async function loadStrategist(context, workspace) {
  const e = db(context), q = { workspace_id: workspace.id, is_demo: { $ne: true } };
  const [contents, prompts, publications, sources, audits] = await Promise.all([
    timelineRows(e.Content,q,'-updated_date'),
    e.ContentPrompt.filter(q, "created_date", LIMIT),
    timelineRows(e.Publication,q,'-published_at'),
    timelineRows(e.ScanSource,q,'-scanned_at'),
    e.SiteAudit.filter({ workspace_id: workspace.id }, "-checked_at", 32).catch(() => []),
  ]);
  // review window: a content left waiting longer than the workspace allows is scheduled on its own
  const hours = reviewHours(workspace);
  if (workspace.human_review !== false && hours) {
    const limit = Date.now() - hours * 36e5;
    const late = contents.filter((r) => r.status === "in_review" && Date.parse(r.updated_date || r.created_date || "") < limit);
    if (late.length) {
      await e.Content.updateMany({ workspace_id: workspace.id, id: { $in: late.map((r) => r.id) }, status: "in_review" }, { $set: { status: "scheduled" } });
      late.forEach((r) => { r.status = "scheduled"; });
    }
  }
  return {
    review: workspace.human_review !== false,
    review_hours: hours,
    contents: contents.map((r) => {
      const visuals = visualsOf(r);
      const excerpt = String(r.body || '').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, ' ').replace(/[#>*_`|~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 140);
      return { ...pick(r, C_KEYS), visuals: visuals.slice(0, 3), visual_total: visuals.length, words: wordsOf(r), excerpt };
    }),
    prompts: prompts.map((r) => pick(r, P_KEYS)),
    publications: publications.map((r) => pick(r, PUB_KEYS)),
    sources: sources.map((r) => pick(r, S_KEYS)),
    audits: audits.filter((a) => a.status === "ok").map(auditSummary),
  };
}

// the Technical SEO agent's daily audits (and its weekly competitor audits), as the Defense page tells them
function auditSummary(a) {
  const checks = a.readiness?.checks || [], crawl = a.crawl || [], fails = checks.filter((c) => c.scored && c.st === "fail");
  const n = (s) => crawl.filter((b) => b.status === s).length;
  return {
    failedChecks: fails.map(c=>c.key), passedChecks: checks.filter(c=>c.scored&&c.st==='pass').map(c=>c.key),
    id: a.id, checked_at: a.checked_at, duration_ms: a.duration_ms, domain: a.domain, level: a.readiness?.level ?? 0, progress: a.readiness?.progress ?? 0,
    level_name: LEVELS.find((L) => L.n === (a.readiness?.level ?? 0))?.name || "Not reachable yet", next_name: LEVELS.find((L) => L.n === (a.readiness?.level ?? 0) + 1)?.name || "",
    pass: checks.filter((c) => c.st === "pass").length, total: checks.filter((c) => c.st !== "na").length, fails: fails.slice(0, 4).map((c) => CHECK_NAMES[c.key] || c.key),
    pages: a.pages_crawled || 0, found: a.pages_found || 0, health: a.ai_health ?? null, facts: { https: !!a.facts?.https, robots: !!a.facts?.robots, sitemap: a.facts?.sitemap || 0, llms: !!a.facts?.llms, home_ms: a.facts?.home_ms ?? null },
    bots: { allowed: n("allowed"), partial: n("partial"), blocked: n("blocked") },
    issues: (a.issues || []).slice(0, 3).map((i) => ({ name: i.name, sev: i.sev, count: i.count })),
    rivals: (a.rivals || []).map((r) => ({ domain: r.domain, level: r.level ?? 0 })).slice(0, 6), rivals_at: a.rivals_at || null,
  };
}

// Text of one content, loaded on demand when it is opened (lists never carry it). Demo contents created
// before texts existed get theirs from the demo topics.
export async function contentBody(context, workspace, id) {
  const row = await contentOf(context, workspace, id);
  if (!row) return null;
  return { id: row.id, body: typeof row.body === 'string' ? row.body : '' };
}

// Texts of several contents at once (at most 16), fetched ahead so a content opens with its text already there.
export async function contentBodies(context, workspace, ids) {
  const list = [...new Set(ids)].filter((id) => typeof id === "string" && id && id.length <= 64).slice(0, 16);
  if (!list.length) return {};
  const rows = await db(context).Content.filter({ workspace_id: workspace.id, is_demo: { $ne: true }, id: { $in: list } }, "-updated_date", list.length);
  const out = {};
  for (const row of rows) {
    out[row.id] = typeof row.body === 'string' ? row.body : '';
  }
  return out;
}

async function contentOf(context, workspace, id) {
  if (typeof id !== "string" || !id || id.length > 64) return null;
  const row = await db(context).Content.get(id).catch((e) => {
    if (e?.status === 404) return null;
    throw e;
  });
  return row && !row.is_demo && row.workspace_id === workspace.id ? row : null;
}

// Approving moves a content waiting for review to the schedule; nothing else can be approved.
// Puts one content in one saved folder (and takes it out of the others). Returns the new folder list, or null.
export async function moveToFolder(context, workspace, id, folderId) {
  const row = await contentOf(context, workspace, id);
  const list = workspace.content_folders || [];
  if (!row || !list.some((f) => f.id === folderId)) return null;
  const next = list.map((f) => {
    const ids = (f.content_ids || []).filter((x) => x !== row.id);
    return { ...f, content_ids: f.id === folderId ? [...ids, row.id].slice(-500) : ids };
  });
  await db(context).Workspace.update(workspace.id, { content_folders: next });
  return next;
}

// Removes one content with its prompts and publications; the citations it earned stay, unlinked.
export async function removeContent(context, workspace, id) {
  const row = await contentOf(context, workspace, id);
  if (!row) return false;
  const e = db(context), q = { workspace_id: workspace.id, content_id: row.id };
  await Promise.all([e.ContentPrompt.deleteMany(q), e.Publication.deleteMany(q), e.ScanSource.updateMany(q, { $unset: { content_id: "" } })]);
  await e.Content.delete(row.id);
  const list = workspace.content_folders || [];
  if (list.some((f) => (f.content_ids || []).includes(row.id))) {
    workspace.content_folders = list.map((f) => ({ ...f, content_ids: (f.content_ids || []).filter((x) => x !== row.id) }));
    await e.Workspace.update(workspace.id, { content_folders: workspace.content_folders });
  }
  return true;
}

export async function ownsContent(context, workspace, id) {
  return !!(await contentOf(context, workspace, id));
}

export async function approveContent(context, workspace, id) {
  const row = await contentOf(context, workspace, id);
  if (!row || row.status !== "in_review") return false;
  await db(context).Content.update(row.id, { status: "scheduled" });
  await db(context).Publication.updateMany({ workspace_id: workspace.id, content_id: row.id, status: "failed" }, { $set: { status: "scheduled" } });
  return true;
}

// Turning human review off is full autopilot: everything waiting for approval is scheduled right away.
// 0 is "never": contents wait for approval with no time limit.
const REVIEW_HOURS = [0, 24, 48, 72];
export function reviewHours(workspace) {
  return REVIEW_HOURS.includes(workspace.review_hours) ? workspace.review_hours : 48;
}

export async function setReview(context, workspace, on, hours) {
  const patch = { human_review: !!on };
  if (on && REVIEW_HOURS.includes(hours)) patch.review_hours = hours;
  await db(context).Workspace.update(workspace.id, patch);
  Object.assign(workspace, patch);
  if (!on) await db(context).Content.updateMany({ workspace_id: workspace.id, status: "in_review" }, { $set: { status: "scheduled" } });
}

// Unpublishing takes a published content down everywhere: its publications are removed and it goes back
// to Planned. Its prompts and the citations it already earned stay.
export async function unpublishContent(context, workspace, id) {
  const row = await contentOf(context, workspace, id);
  if (!row || row.status !== "published" || row.cms_provider) return false;
  const e = db(context);
  await e.Publication.deleteMany({ workspace_id: workspace.id, content_id: row.id });
  await e.Content.update(row.id, { status: "planned", published_at: null, scheduled_at: null });
  return true;
}

// ---------- the example folder: the one folder a workspace starts with, holding the demo contents ----------
export const EXAMPLE_FOLDER = "demo-example";
const isDemoFolder = (f) => String(f?.id || "").startsWith("demo-");
// a deleted example folder leaves an unnamed marker, so it never comes back on its own
export const visibleFolders = (ws) => (ws.content_folders || []).filter((f) => f && f.name && !isDemoFolder(f));

async function saveFolders(context, workspace, next) {
  workspace.content_folders = next;
  await db(context).Workspace.update(workspace.id, { content_folders: next });
}

export async function ensureExampleFolder(context, workspace, contents) {
  const ids = contents.filter((c) => c.is_demo).map((c) => c.id);
  if (!ids.length || (workspace.content_folders || []).some(isDemoFolder)) return;
  await saveFolders(context, workspace, [{ id: EXAMPLE_FOLDER, name: "Example folder", query: "", content_ids: ids }, ...(workspace.content_folders || [])]);
}

export async function clearDemo(context, workspace) {
  const e = db(context), q = { workspace_id: workspace.id, is_demo: true };
  const demoIds = new Set((await e.Content.filter(q, "-created_date", LIMIT)).map((c) => c.id));
  await Promise.all([e.Content.deleteMany(q), e.ContentPrompt.deleteMany(q), e.Publication.deleteMany(q), e.ScanSource.deleteMany(q)]);
  const list = workspace.content_folders || [];
  if (list.some(isDemoFolder) || list.some((f) => (f.content_ids || []).some((x) => demoIds.has(x)))) {
    await saveFolders(context, workspace, list.filter((f) => !isDemoFolder(f)).map((f) => ({ ...f, content_ids: (f.content_ids || []).filter((x) => !demoIds.has(x)) })));
  }
}

// ---------- demo records: clearly marked, removable in one click ----------
const DAY = 864e5;
const iso = (t) => new Date(t).toISOString();
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const TOPICS = [
  ["How AI assistants choose which brands to recommend", ["AI brand recommendations", "LLM visibility", "ChatGPT brand mentions", "AI search ranking factors", "generative engine optimization"], "Marketing leads · US", ["Which tools help a brand appear in ChatGPT answers?", "How do AI assistants pick the brands they recommend?"]],
  ["The buyer's guide to generative engine optimization", ["generative engine optimization", "GEO tools", "AI search optimization", "GEO vs SEO", "B2B SaaS marketing"], "B2B SaaS · Europe", ["What is generative engine optimization?", "Best GEO agencies or tools for SaaS"]],
  ["10 questions buyers now ask ChatGPT before purchasing", ["buyer intent", "ChatGPT shopping", "AI product research", "ecommerce AI search"], "E-commerce · US", ["What do shoppers ask ChatGPT before buying online?"]],
  ["Why citations beat backlinks in AI search", ["AI citations", "backlinks vs citations", "AI SEO", "Perplexity citations", "link building"], "Founders · Global", ["Do backlinks still matter for AI search?", "How to get cited by Perplexity"]],
  ["A 30-day plan to win AI answers in your category", ["AI visibility strategy", "rank in ChatGPT", "AI answer optimization", "content plan"], "SMB · France", ["How long does it take to show up in AI answers?", "Step by step plan to rank in ChatGPT"]],
  ["Comparing the top AI visibility trackers", ["AI visibility tracker", "AI brand monitoring", "LLM rank tracking", "share of voice"], "Agencies · UK", ["Best tools to track brand mentions in AI answers"]],
  ["What Perplexity reads before it answers", ["Perplexity SEO", "AI answer sources", "Perplexity citations", "content authority"], "Content teams · US", ["Which websites does Perplexity cite most?"]],
  ["Turning product pages into AI-ready answers", ["product page optimization", "schema markup", "structured data", "AI shopping answers"], "E-commerce · Europe", ["How to make product pages show in AI shopping answers?", "Does schema markup help ChatGPT?"]],
];
// [status, day offset of publication or schedule, presence before, presence after]
const PLAN = [["published", -200, 8, 31], ["published", -130, 12, 27], ["published", -70, 5, 14], ["published", -25, 10, 12], ["in_review", 2, null, null], ["scheduled", 6, null, null], ["in_review", 11, null, null], ["planned", 19, null, null]];
// where each demo content is also published (the canonical blog post always exists)
// together they cover every platform of the calendar's platform filter
const EXTRA = [["linkedin", "reddit", "x", "medium"], ["substack", "quora", "facebook"], ["linkedin_article", "hashnode", "mastodon", "devto"], ["bluesky", "tiktok", "linkedin"],
  ["pinterest", "instagram", "reddit"], ["medium", "x", "quora"], ["substack", "bluesky"], ["reddit"]];
const PLATFORM_URL = {
  linkedin_article: (n, s) => `https://www.linkedin.com/pulse/${s}-article`, hashnode: (n, s) => `https://${n}.hashnode.dev/${s}`,
  quora: (n, s) => `https://www.quora.com/profile/${n}/${s}`, mastodon: (n, s) => `https://mastodon.social/@${n}/${s.length}`,
  bluesky: (n, s) => `https://bsky.app/profile/${n}.bsky.social/post/${s.slice(0, 13)}`, tiktok: (n, s) => `https://www.tiktok.com/@${n}/video/${s.length}`,
  pinterest: (n, s) => `https://www.pinterest.com/${n}/${s}`, instagram: (n, s) => `https://www.instagram.com/p/${s.slice(0, 11)}`,
  linkedin: (n, s) => `https://www.linkedin.com/pulse/${s}`, reddit: (n, s) => `https://www.reddit.com/r/marketing/comments/${s}`,
  x: (n, s) => `https://x.com/${n}/status/${s}`, medium: (n, s) => `https://medium.com/@${n}/${s}`, facebook: (n, s) => `https://www.facebook.com/${n}/posts/${s}`,
  substack: (n, s) => `https://${n}.substack.com/p/${s}`, devto: (n, s) => `https://dev.to/${n}/${s}`,
};
const hostOf = (u) => u.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
// demo covers: editorial stock photos, one per demo topic
const COVERS = [
  "photo-1677442136019-21780ecad995", "photo-1460925895917-afdab827c52f", "photo-1556742049-0cfed4f6a45d", "photo-1432888498266-38ffec3eaf0a",
  "photo-1504868584819-f8e8b4b6d7e3", "photo-1551288049-bebda4e38f71", "photo-1519389950473-47ba0277781c", "photo-1555421689-491a97ff2040",
].map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`);
const RIVALS = ["g2.com", "reddit.com", "capterra.com", "forbes.com", "hubspot.com", "producthunt.com", "techcrunch.com"];
const ENGINES = ["chatgpt", "perplexity", "gemini", "claude"];

function series(before, after, weeks) {
  const n = Math.max(2, weeks + 1);
  return Array.from({ length: n }, (_, i) => Math.round((before + (after - before) * Math.pow(i / (n - 1), 0.7)) * 10) / 10);
}

export async function seedDemo(context, workspace, site) {
  const e=db(context);
  await clearDemo(context,workspace);
  const {contents,prompts,publications:pubs,sources}=await buildSamples(workspace,site,rows=>e.Content.bulkCreate(rows));
  await Promise.all([e.ContentPrompt.bulkCreate(prompts),e.Publication.bulkCreate(pubs),sources.length?e.ScanSource.bulkCreate(sources):null]);
  await ensureExampleFolder(context,workspace,contents);
}
async function buildSamples(workspace,site,create,plan=PLAN){
  const ws=workspace.id,now=Date.now();
  const domain=String(site||'').replace(/^https?:\/\//i,'').replace(/\/.*$/,'').toLowerCase()||`${slugify(workspace.name)||'brand'}.com`;
  const contents = await create(TOPICS.map(([title, keywords, slice], i) => {
    const [status, off, before, after] = plan[i], at = iso(now + off * DAY);
    const live = status === "published";
    return {
      workspace_id: ws, title, kind: i % 3 === 2 ? "post" : "article", status, keywords, slice, image_url: COVERS[i] || "",
      body: demoBody(TOPICS[i], i, i % 3 === 2 ? "post" : "article"),
      primary_platform: "blog", scheduled_at: live ? null : at, published_at: live ? at : null,
      presence_before: before, presence_after: after, presence_series: live ? series(before, after, Math.round(-off / 7)) : [],
      first_cited_at: live && after > before ? iso(Math.min(now - DAY / 4, now + (off + 2) * DAY)) : null, is_demo: true,
    };
  }));
  const prompts = [], pubs = [], sources = [];
  contents.forEach((c, i) => {
    const [, off] = plan[i], live = c.status === "published", at = now + off * DAY, slug = slugify(c.title);
    TOPICS[i][3].forEach((p) => prompts.push({ workspace_id: ws, content_id: c.id, prompt: p, is_demo: true }));
    if (c.status === "planned") return;
    const status = live ? "live" : "scheduled";
    const name = slugify(workspace.name) || "brand", pages = [`https://${domain}/blog/${slug}`];
    pubs.push({ workspace_id: ws, content_id: c.id, platform: "blog", url: pages[0], canonical: true, status, published_at: iso(at), is_demo: true });
    EXTRA[i].forEach((p, k) => {
      const url = PLATFORM_URL[p](name, slug);
      pubs.push({ workspace_id: ws, content_id: c.id, platform: p, status, published_at: iso(at + (k + 1) * DAY / 2), is_demo: true, url });
      pages.push(url);
    });
    if (!live) return;
    // AI answers cite the content where it lives: the blog post or one of its copies, so each platform
    // becomes a source with its own history; other websites are cited for the same prompts
    TOPICS[i][3].forEach((p, k) => {
      for (let w = 0; w < 30; w++) {
        const t = at + (2 + w * 6 + k * 2 + (w % 3)) * DAY, engine = ENGINES[(i + w + k) % ENGINES.length];
        if (t > now) break;
        if ((w + k) % 4 !== 3) {
          const url = pages[(w + k + i) % pages.length];
          sources.push({ workspace_id: ws, content_id: c.id, engine, prompt: p, url, domain: hostOf(url), is_own: true, scanned_at: iso(t), is_demo: true });
        }
        if (w % 2 === 0) {
          const rival = RIVALS[(i + w + k) % RIVALS.length];
          sources.push({ workspace_id: ws, engine, prompt: p, url: `https://${rival}/`, domain: rival, is_own: false, scanned_at: iso(t - DAY), is_demo: true });
        }
      }
    });
  });
  return {contents,prompts,publications:pubs,sources};
}

export async function sampleStrategy(workspace,params,audits){
 const plan=PLAN.map(([state,offset,...rest],i)=>[state,[-26,-19,-12,-5][i]??offset,...rest]);
 const sample=await buildSamples(workspace,'example.com',rows=>rows.map((row,i)=>{
  const created=iso(Date.now()-[28,21,15,8,6,4,2,1][i]*DAY);
  return {...row,id:`sample-${i}`,created_date:created,updated_date:row.published_at||created,words:wordsOf(row),visuals:visualsOf(row),visual_total:visualsOf(row).length};
 }),plan);
 const {contents}=sample;
 if(params.has('content')){const doc=contents.find(c=>c.id===params.get('content'));return doc?{id:doc.id,body:doc.body}:null;}
 if(params.has('bodies'))return {bodies:Object.fromEntries(contents.map(c=>[c.id,c.body]))};
 const folders=['Editorial roadmap','Buyer research','AI visibility','Product guides','Social posts','Published work'].map((name,i)=>({id:`demo-${i}`,name,icon:'folder',favorite:i<2,content_ids:contents.filter((c,j)=>i===4?c.kind==='post':i===5?c.status==='published':(j+i)%3!==0).map(c=>c.id),edited:iso(Date.now()-i*DAY)}));
 return {...sample,contents:contents.map(({body,...row})=>row),folders,canManage:false,preview:true,review:true,review_hours:48,audits:audits.map(auditSummary)};
}