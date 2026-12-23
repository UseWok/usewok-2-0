// "Test my URL": asks one address as each of the 54 AI crawlers does (real requests with each crawler's identity),
// reads robots.txt for that path, and returns who gets through. Limited to 2 runs per workspace every 2 hours;
// the limit is enforced here, so the AI assistant can only report it, never bypass it.
import { AI_BOTS } from "@/lib/ai-bots.server";
import { fetchSite, publicUrl } from "@/lib/site-fetch.server";
import { parseRobots, robotsAllows } from "@/lib/site-audit-checks.server";
import { pool } from "@/lib/readiness-probe.server";

export const BOT_TEST_LIMIT = 2, BOT_TEST_WINDOW = 2 * 36e5;
const REFUSED = [401, 403, 406, 429, 451, 503];
const agentOf = (ua) => `Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ${ua}/1.0)`;

// → { ok: true } or { ok: false, next_at }
export async function botTestQuota(e, wsId) {
  const since = new Date(Date.now() - BOT_TEST_WINDOW).toISOString();
  const runs = await e.ToolRun.filter({ workspace_id: wsId, tool: "bot_test", ran_at: { $gte: since } }, "ran_at", 10);
  if (runs.length < BOT_TEST_LIMIT) return { ok: true, left: BOT_TEST_LIMIT - runs.length };
  return { ok: false, next_at: new Date(Date.parse(runs[0].ran_at) + BOT_TEST_WINDOW).toISOString() };
}

export async function runBotTest(value) {
  const u = publicUrl(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  if (!u) return { error: "invalid_url" };
  const started = Date.now();
  const [robotsRes, browser] = await Promise.all([fetchSite(u.origin + "/robots.txt", "browser", "text/plain,*/*"), fetchSite(u.href)]);
  const robotsBody = robotsRes.ok && robotsRes.status === 200 && !/<html|<!doctype/i.test(String(robotsRes.body || "").slice(0, 600)) ? robotsRes.body : "";
  const robots = parseRobots(robotsBody), path = u.pathname || "/";
  const live = await pool(AI_BOTS, 9, (b) => fetchSite(u.href, agentOf(b.ua)));
  const bots = AI_BOTS.map((b, i) => {
    const r = live[i], code = r && r.ok ? r.status : 0, closed = !robotsAllows(robots, b.ua, path);
    const refused = !!code && REFUSED.includes(code) && browser.ok && browser.status < 400;
    const status = closed ? "blocked_robots" : refused ? "refused" : !code ? "no_answer" : code >= 400 ? "error" : "ok";
    return { ua: b.ua, type: b.type, platform: b.platform, logo: b.logo, code, status, ms: r && r.ms ? r.ms : null };
  });
  const n = (s) => bots.filter((b) => b.status === s).length;
  return {
    url: u.href, checked_at: new Date().toISOString(), duration_ms: Date.now() - started, robots: !!robotsBody,
    browser: browser.ok ? browser.status : 0,
    counts: { ok: n("ok"), blocked_robots: n("blocked_robots"), refused: n("refused"), error: n("error"), no_answer: n("no_answer") },
    bots,
  };
}

const LABEL = { ok: "Gets the page", blocked_robots: "Blocked by robots.txt", refused: "Refused by the server", error: "Server error", no_answer: "No answer" };
export const botLabel = (s) => LABEL[s] || s;

// the full table, used in the answer
export function botTable(t) {
  const order = ["refused", "blocked_robots", "error", "no_answer", "ok"];
  const rows = t.bots.slice().sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  return "| Crawler | Platform | Result | HTTP |\n|---|---|---|---|\n" + rows.map((b) => `| ${b.ua} | ${b.platform} | ${botLabel(b.status)} | ${b.code || "–"} |`).join("\n");
}