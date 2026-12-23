// What the platform does for a chat message before the model writes: the bot test (real requests, quota enforced
// here, never by the model) and the fact-check context (the site's stored pages and the stored AI answers).
import { botLabel, botTable, botTestQuota, runBotTest } from "@/lib/bot-test.server";
import { answersAbout, relevantPages } from "@/lib/site-pages.server";
import { siteDomain } from "@/lib/home-metrics-payload.server";

const TEST = /\b(test|teste|tester|testez|testes|check|v[ée]rifie|v[ée]rifier|scan|scanne|scanner|lance|run)\b/i;
const BOTS = /\b(bots?|robots?|crawlers?|user[- ]?agents?)\b/i;
const URLW = /\b(url|lien|link|adresse|address)\b/i;
const URL_IN = /\bhttps?:\/\/[^\s)<>"']+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s)<>"']*)?/i;
const FILES = /\.(txt|xml|json|md|js|css|png|jpe?g)$/i;

export function urlIn(text) {
  const m = String(text || "").match(URL_IN);
  return m && !FILES.test(m[0]) ? m[0].replace(/[.,;:!?]+$/, "") : "";
}
export const wantsBotTest = (t) => TEST.test(t) && (BOTS.test(t) || URLW.test(t) || !!urlIn(t));
const host = (u) => { try { return new URL(u).hostname; } catch { return ""; } };

export async function botTool(e, ws, profile, user, text) {
  const target = urlIn(text) || siteDomain(profile, ws);
  const quota = await botTestQuota(e, ws.id);
  if (!quota.ok) return { status: "quota_exceeded", target, next_at: quota.next_at };
  const result = await runBotTest(target);
  if (result.error) return { status: "invalid_url", target };
  await e.ToolRun.create({ workspace_id: ws.id, user_id: user.id, tool: "bot_test", target: result.url, ran_at: result.checked_at });
  return { status: "done", target: result.url, result };
}

const mins = (iso) => Math.max(1, Math.ceil((Date.parse(iso) - Date.now()) / 60000));

// what the model is told about the tool run
export function toolPrompt(t) {
  if (t.status === "quota_exceeded") return `Platform tool "bot test" was requested but NOT run: this workspace already used its 2 bot tests of the last 2 hours (a platform limit you cannot lift). The next test is possible in ${mins(t.next_at)} minutes. Say so plainly in one or two sentences; never pretend you ran it and never invent results.`;
  if (t.status === "invalid_url") return `Platform tool "bot test" could not run: "${t.target}" is not a public web address. Ask for a valid address.`;
  const r = t.result;
  return `Platform tool "bot test" just ran for real on ${r.url}: one request per AI crawler identity (54), plus robots.txt (${r.robots ? "found" : "missing"}). A browser got HTTP ${r.browser || "no answer"}.
Counts: ${JSON.stringify(r.counts)}.
Results: ${JSON.stringify(r.bots.map((b) => [b.ua, b.platform, b.status, b.code]))}.
Explain what this means for AI visibility (which assistants can read the page, which cannot and why, what to fix first). Do NOT write the full table of the 54 crawlers: it is appended under your answer.`;
}

export function toolSteps(t) {
  if (t.status !== "done") return [{ kind: "step", text: t.status === "quota_exceeded" ? "Checked the bot test quota: 2 tests every 2 hours" : "Checked the address" }];
  const r = t.result, h = host(r.url), bad = r.bots.filter((b) => b.status !== "ok");
  return [
    { kind: "step", text: `Read robots.txt on ${h}${r.robots ? "" : " (missing)"}` },
    { kind: "step", text: `Sent 54 requests to ${r.url}, one per AI crawler identity` },
    { kind: "inspect", text: bad.length ? `${bad.length} of 54 crawlers do not get the page` : "All 54 crawlers get the page", rows: (bad.length ? bad : r.bots).slice(0, 6).map((b) => ({ logo: b.logo, t: b.ua, sub: b.platform, v: b.code ? `${botLabel(b.status)} · ${b.code}` : botLabel(b.status) })) },
  ];
}

export function toolAppendix(t) {
  return t && t.status === "done" ? `\n\n### All 54 crawlers\n\n${botTable(t.result)}` : "";
}

// the answer written by the platform when the model cannot answer
export function toolFallback(t) {
  if (t.status === "quota_exceeded") return `**The bot test was not run.** This workspace already used its 2 tests of the last 2 hours. The next one is possible in ${mins(t.next_at)} minutes.`;
  if (t.status === "invalid_url") return `**"${t.target}" is not a public web address.** Send a full address, for example https://example.com/pricing.`;
  const c = t.result.counts;
  return `**Bot test of ${t.result.url}**\n\n- ${c.ok} of 54 AI crawlers get the page\n- ${c.blocked_robots} blocked by robots.txt\n- ${c.refused} refused by the server\n- ${c.error + c.no_answer} with an error or no answer${toolAppendix(t)}`;
}

// fact-check context: the site's current words and what the assistants said
export async function factContext(e, ws, text) {
  const [pages, answers] = await Promise.all([relevantPages(e, ws.id, text).catch(() => []), answersAbout(e, ws.id, text).catch(() => [])]);
  return { pages, answers };
}
export function factPrompt(f) {
  if (!f.pages.length && !f.answers.length) return "";
  return `Fact check material. The site's own pages, as crawled by UseWok every day (current truth, with crawl and last-change dates):
${JSON.stringify(f.pages).slice(0, 12000)}
Stored AI answers that mention the same subject (model, date, excerpt):
${JSON.stringify(f.answers).slice(0, 8000)}
When the user asks whether assistants have up-to-date information (prices, plans, features, names), compare both: name each assistant that quotes the current information and each one that still quotes old or wrong information, quoting both sides with dates. If an answer predates the page's last change, say the next scan will show whether it caught up.`;
}
export function factSteps(f) {
  if (!f.pages.length) return [];
  const d = f.pages[0].crawled_at ? new Date(f.pages[0].crawled_at).toISOString().slice(0, 10) : "";
  return [{ kind: "inspect", text: `Read ${f.pages.length} pages of your site${d ? " crawled on " + d : ""}`, rows: f.pages.slice(0, 6).map((p) => ({ logo: `/api/logo?domain=${encodeURIComponent(host(p.url))}`, t: p.title || p.url, sub: (() => { try { return new URL(p.url).pathname; } catch { return p.url; } })(), v: p.changed_at && p.changed_at !== p.crawled_at ? "changed " + String(p.changed_at).slice(0, 10) : "" })) }];
}