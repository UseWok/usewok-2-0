// What the agents can really do. Each tool obeys the website's own rules: the member's rights, the suspended
// capabilities, human review before anything is published.
import { researchEvent } from "@/lib/research-event.server";
import { illustrateFor, searchKey } from "@/lib/ai-connect.server";
import { profiles } from "@/lib/operation-events.server";
import { profileFor } from "@/lib/account.server";
import { workspaceExplorer } from "@/lib/ai-inspect.server";
import { searchTrends, vocabularyOf } from "@/lib/search-trends.server";
import { canManage } from "@/lib/workspace.server";
import { publishArticle } from "@/lib/cms-publish.server";
import { runSiteAudit } from "@/lib/site-audit.server";
import { saveSiteTexts } from "@/lib/site-pages.server";
import { byId } from "@/lib/integrations-catalog";
import { editStrategy, readStrategy } from "@/lib/strategy-edit.server";
import { KNOWLEDGE_KEYS } from "@/components/team/team-model";
import { vizSpec } from "@/components/team/viz/inventory";

const str = (x, max) => (typeof x === "string" ? x.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");
const own = async ({ E, ws }, id) => {
  const [c] = await E.Content.filter({ workspace_id: ws.id, id: str(id, 80), is_demo: { $ne: true } }, "-created_date", 1);
  if (!c) throw new Error("No such content on this website.");
  return c;
};

const READ = {
  contents: async ({ E, ws }) => (await E.Content.filter({ workspace_id: ws.id, is_demo: { $ne: true } }, "-updated_date", 30)).map((c) => ({ id: c.id, title: c.title, kind: c.kind, status: c.status, keywords: c.keywords })),
  site: async ({ E, ws }) => (await E.SitePage.filter({ workspace_id: ws.id }, "-crawled_at", 10)).map((p) => ({ url: p.url, title: p.title, text: String(p.text || "").slice(0, 900) })),
  audit: async ({ E, ws }) => {
    const [a] = await E.SiteAudit.filter({ workspace_id: ws.id, status: "ok" }, "-checked_at", 1);
    return a ? { checked_at: a.checked_at, health: a.health, ai_health: a.ai_health, pages: a.pages_crawled, issues: (a.issues || []).slice(0, 20).map((i) => ({ name: i.name, sev: i.sev, count: i.count, urls: (i.urls || []).slice(0, 5) })) } : "No audit yet.";
  },
  answers: async ({ E, ws }) => (await E.ScanObservation.filter({ workspace_id: ws.id, is_demo: { $ne: true } }, "-observed_at", 25)).map((o) => ({ at: o.observed_at, model: o.model, question: o.prompt, names_us: !!o.mentions_brand, position: o.position, excerpt: String(o.response_text || "").slice(0, 300) })),
  strategy: async ({ team }) => readStrategy(team),
};

export const TOOLS = {
  web_search: { cap: "research", icon: "globe", label: (a) => `Searched the web: ${a.query}`, args: '{ "query": string }',
    use: "Search the live web. Returns an answer and its source links. Never put private information in the query.",
    run: async ({ E, settings }, a) => { const r = await researchEvent(str(a.query, 500), settings.search_context, await searchKey(E)); return { answer: r.answer.slice(0, 6000), sources: r.sources.slice(0, 15).map(({ url, title }) => ({ url, title })) }; } },
  trends: { cap: "research", agents: ["atlas"], icon: "globe", label: () => "Read the trends", args: "{}",
    use: "Read today's trending Google searches in the priority countries, and the topics and sources that rose in the stored AI answers over the last 7 days. The Google searches cover today only.",
    run: async ({ context, ws, user }) => {
      const explorer = await workspaceExplorer(context, ws, await profileFor(context, user), user.role === "admin");
      const { items, countries } = await searchTrends(ws.priority_countries, vocabularyOf(ws, explorer));
      const top = items.slice(0, 12);
      return {
        google_today: { countries, searches: top.map(({ title, traffic, geo, relevant, matches }) => ({ title, traffic, geo, relevant, matches })) },
        ai_answers_last_7_days: explorer?.trends || null,
        sources: top.flatMap((x) => x.news.filter((n) => n.url).slice(0, 1)).slice(0, 8).map(({ url, title }) => ({ url, title })),
      };
    } },
  read: { icon: "doc", label: (a) => `Read the ${{ contents: "existing contents", site: "website's pages", audit: "latest site audit", answers: "latest AI answers", strategy: "strategy" }[a.what] || "data"}`, args: '{ "what": "contents" | "site" | "audit" | "answers" | "strategy" }',
    use: "Read the website's own records. Read the strategy before editing it, and the contents before writing a new one.",
    run: async (ctx, a) => { if (!Object.hasOwn(READ, a.what)) throw new Error("Unknown record type."); return READ[a.what](ctx); } },
  remember: { write: true, kind: "memory", icon: "check", label: (a) => `Updated the memory: ${a.key}`, args: `{ "key": ${KNOWLEDGE_KEYS.map((k) => `"${k}"`).join(" | ")}, "text": string }`,
    use: "Save a verified fact about the company to the shared memory: the full updated text of that category, 600 characters at most. Never replace a memory a member confirmed.",
    run: async ({ E, ws, user, auto }, a) => {
      if (!KNOWLEDGE_KEYS.includes(a.key) || !str(a.text, 800)) throw new Error("Unknown memory or empty text.");
      const fresh = await E.Workspace.get(ws.id);
      if (auto && fresh.knowledge?.[a.key]?.text) throw new Error("A member confirmed this memory; only they can change it.");
      ws.knowledge = { ...(fresh.knowledge || {}), [a.key]: { text: str(a.text, 800), by: user.id, at: new Date().toISOString() } };
      await E.Workspace.update(ws.id, { knowledge: ws.knowledge });
      return { saved: a.key };
    } },
  edit_strategy: { write: true, kind: "strategy", icon: "pen", label: (a) => `Edited the strategy${a.section?.title ? `: ${a.section.title}` : ""}`,
    args: '{ "title"?, "lede"?, "kpis"?: [{label,value,delta}], "section"?: { "id": string, "kicker"?, "title"?, "body"?: [paragraphs], "sources"?: [{title,url,note}], "viz"?: visual, "image"?: {url,alt}, "position"?: number, "remove"?: true } }',
    use: `Change the strategy document: texts, figures, visuals and their data, order. Only the given fields change. In a paragraph, write [[claim|1,2]] to link a claim to the sources of that numbers. A visual is { "type", "title", "sub", "foot", ...data } with exactly one of:\n${vizSpec()}`,
    run: editStrategy },
  write_content: { write: true, cap: "articles", agents: ["nova", "pulse", "aura"], kind: "article", icon: "pen", label: (a) => `Wrote "${str(a.title, 90)}"`,
    args: '{ "kind": "article" | "post", "title": string, "body": Markdown, "keywords": [string], "prompts": [buyer questions it answers], "platform"?: string }',
    use: "Create a complete, ready to publish article or social post. It goes to human review when review is on.",
    run: async ({ E, ws }, a) => {
      const title = str(a.title, 200), body = str(a.body, 60000), kind = a.kind === "post" ? "post" : "article";
      if (!title || body.length < (kind === "post" ? 60 : 900)) throw new Error("The text is too short to be published.");
      const review = ws.human_review !== false;
      const c = await E.Content.create({ workspace_id: ws.id, title, body, kind, status: review ? "in_review" : "scheduled", ...(review ? {} : { scheduled_at: new Date(Date.now() + 864e5).toISOString() }),
        keywords: (Array.isArray(a.keywords) ? a.keywords : []).slice(0, 8).map((k) => str(k, 60)).filter(Boolean), primary_platform: str(a.platform, 30).toLowerCase() || (kind === "post" ? "linkedin" : "blog"), is_demo: false });
      const prompts = (Array.isArray(a.prompts) ? a.prompts : []).slice(0, 5).map((p) => str(p, 200)).filter(Boolean);
      if (prompts.length) await E.ContentPrompt.bulkCreate(prompts.map((prompt) => ({ workspace_id: ws.id, content_id: c.id, prompt })));
      return { id: c.id, status: c.status, kind };
    } },
  update_content: { write: true, cap: "website", agents: ["nova", "orbit", "pulse"], kind: "article", icon: "pen", label: () => "Improved a content", args: '{ "id": string, "title"?: string, "body"?: Markdown }',
    use: "Rewrite an unpublished content. Read its id with read contents.",
    run: async (ctx, a) => {
      const c = await own(ctx, a.id), patch = {};
      if (!["planned", "in_review"].includes(c.status)) throw new Error("This content was already approved or published.");
      if (str(a.title, 200)) patch.title = str(a.title, 200);
      if (str(a.body, 60000).length > 60) patch.body = str(a.body, 60000);
      if (!Object.keys(patch).length) throw new Error("Nothing to change was given.");
      await ctx.E.Content.update(c.id, patch);
      return { id: c.id, updated: Object.keys(patch) };
    } },
  create_image: { write: true, cap: "articles", agents: ["nova", "pulse"], icon: "image", label: () => "Created a cover image", args: '{ "content_id": string, "description": string }',
    use: "Create the cover image of one of the website's contents.",
    run: async (ctx, a) => {
      const c = await own(ctx, a.content_id), slot = c.kind === "post" ? "postImage" : "cover", p = (await profiles(ctx.E, [slot]))[slot];
      if (!p.enabled) throw new Error("Image creation is paused.");
      const { src } = await illustrateFor(ctx.E, p, [p.instructions, str(a.description, 1200)].filter(Boolean).join("\n"));
      const blob = await (await fetch(src, { signal: AbortSignal.timeout(30000) })).blob();
      const { file_url } = await ctx.context.getBase44().asServiceRole.integrations.Core.UploadPublicFile({ file: new File([blob], "cover.png", { type: blob.type }) });
      await ctx.E.Content.update(c.id, { image_url: file_url });
      return { image_url: file_url };
    } },
  publish_content: { write: true, cap: "articles", agents: ["nova", "pulse"], kind: "publish", icon: "send", label: () => "Sent an approved article to the blog", args: '{ "id": string }',
    use: "Publish an approved (scheduled) article on the connected blog. Refused while it still waits for review.",
    run: async (ctx, a) => {
      const c = await own(ctx, a.id), rows = await ctx.E.Integration.filter({ workspace_id: ctx.ws.id }, "-connected_at", 100);
      const cms = rows.find((r) => byId(r.provider)?.group === "cms");
      if (!cms) throw new Error("No blog is connected.");
      const r = await publishArticle(ctx.context, ctx.m, { id: c.id, provider: cms.provider });
      if (r.error) throw new Error(r.error);
      return r;
    } },
  run_audit: { write: true, cap: "technical", agents: ["orbit"], kind: "audit", icon: "bolt", label: () => "Checked the whole website", args: "{}",
    use: "Audit every page of the website again. Once an hour at most.",
    run: async ({ E, ws, team }) => {
      const [last] = await E.SiteAudit.filter({ workspace_id: ws.id }, "-checked_at", 1);
      if (last && Date.now() - Date.parse(last.checked_at) < 36e5) return READ.audit({ E, ws });
      const { _texts, ...run } = await runSiteAudit(team.brand);
      await E.SiteAudit.create({ workspace_id: ws.id, ...run });
      await saveSiteTexts(E, ws.id, _texts, run.checked_at);
      if (run.status !== "ok") throw new Error("The website could not be reached.");
      return READ.audit({ E, ws });
    } },
};

/** The tools this agent may use right now on this website. */
export function allowedTools({ ws, m, agent, auto }) {
  const off = new Set(ws.capabilities_off || []);
  return Object.keys(TOOLS).filter((k) => {
    const t = TOOLS[k];
    return (!t.agents || t.agents.includes(agent.key)) && (!t.cap || !off.has(t.cap)) && (!t.write || (canManage(m.role) && !(auto && ws.autopilot_paused)));
  });
}