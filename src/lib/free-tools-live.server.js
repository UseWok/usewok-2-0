// The two free tools that read live answers: what Google's AI answer says today, which sites it cites, and whether a
// brand is in it. Read through Bright Data; nothing here is estimated or generated.
import { secrets } from "base44:runtime";
import { fallbackPrompts, readSite } from "@/lib/live-scan.server";

let zone = "";
async function serpZone(key) {
  if (zone) return zone;
  zone = secrets.get("BRIGHT_DATA_SERP_ZONE")?.trim() || "";
  if (!zone) {
    const r = await fetch("https://api.brightdata.com/zone/get_active_zones", { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(6000) });
    const list = r.ok ? await r.json() : [];
    zone = (Array.isArray(list) && list.find((z) => z.type === "serp")?.name) || "";
  }
  if (!zone) throw new Error("no search zone");
  return zone;
}

const host = (u) => {
  try { return new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; }
};
// some results arrive behind a google.com redirect: the address Google displays tells the real site
const siteOf = (x) => {
  const d = host(x.link);
  if (!/(^|\.)google\.[a-z.]+$/.test(d)) return d;
  const shown = String(x.display_link || "").split(/[\s›]/)[0];
  return shown.includes(".") ? host(shown) || d : d;
};
// the source chips Google glues to a sentence ("⁠PromptRush +4") are not part of the sentence
const clean = (s) => String(s || "").split("\u2060")[0].replace(/\[Highlight (start|end)\]/g, "").replace(/\s+/g, " ").trim().slice(0, 900);
// a comparison table reaches us as one glued line ("PlatformBest forPrice..."): searched for brands, never displayed
const isTable = (s) => (s.match(/[a-z)][A-Z]/g) || []).length > 4;

/** The answer's blocks, and whether a part of it is missing (a heading that arrived without its content). */
function readBlocks(texts) {
  const all = [];
  for (const t of Array.isArray(texts) ? texts : []) {
    if (Array.isArray(t.list)) {
      const items = t.list.map((x) => clean(x.snippet || x.title)).filter(Boolean).slice(0, 12);
      if (t.title) all.push({ h: clean(t.title) });
      if (items.length) all.push({ items });
    } else if (t.snippet) {
      const s = clean(t.snippet);
      all.push(t.type === "title" ? { h: s } : isTable(s) ? { table: s } : { p: s });
    }
  }
  const blocks = all.filter((b, i) => !b.h || (all[i + 1] && !all[i + 1].h)).slice(0, 24);
  return { blocks, partial: blocks.length < all.length };
}

/** One question asked to Google: its AI answer (when it gives one), the sites cited, and the first results. */
export async function askGoogle(question, country = "us", lang = "en") {
  const key = secrets.get("BRIGHT_DATA_API_KEY")?.trim();
  if (!key) throw new Error("not configured");
  const url = `https://www.google.com/search?${new URLSearchParams({ q: question, hl: lang, gl: country, brd_json: "1", brd_ai_overview: "2" })}`;
  const body = JSON.stringify({ zone: await serpZone(key), url, format: "raw" }), signal = AbortSignal.timeout(80000);
  let j = null;
  // the provider sometimes answers with an empty body when its own connection drops: asked again, within the time limit
  for (let i = 0; i < 4 && !j; i++) {
    const r = await fetch("https://api.brightdata.com/request", { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, body, signal, redirect: "manual" });
    if (!r.ok) throw new Error(`search ${r.status}`);
    try { j = JSON.parse(await r.text()); } catch { j = null; }
  }
  if (!j) throw new Error("empty answer");
  const seen = new Set();
  const refs = (j.ai_overview?.references || []).map((x) => ({ domain: host(x.domain), title: clean(x.title).slice(0, 160) })).filter((x) => x.domain && !/(^|\.)google\.[a-z.]+$/.test(x.domain) && !seen.has(x.domain) && seen.add(x.domain)).slice(0, 14);
  const organic = (j.organic || []).map((x) => ({ domain: siteOf(x), url: String(x.link || "").slice(0, 600), title: clean(x.title).slice(0, 160) })).filter((x) => x.domain).slice(0, 8);
  const { blocks, partial } = readBlocks(j.ai_overview?.texts);
  if (!blocks.length && !organic.length) throw new Error("empty answer");
  return { q: question, blocks, partial, refs, organic };
}

const fold = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const names = (text, brand) => brand.length > 1 && ` ${fold(text)} `.includes(` ${fold(brand)} `);

/** Three buyer questions about a website: is the brand in Google's AI answer, and who is there instead? */
export async function visibility({ url, topic, country }) {
  const read = await readSite(url), { site, lang, domain } = read;
  const root = domain.split(".")[0], brand = (site.name || root.charAt(0).toUpperCase() + root.slice(1)).split(/\s[|–—\-:]\s/)[0].trim();
  const t = topic.trim().replace(/^(the\s+)?best\s+/i, "").replace(/[.?!]+$/, "");
  const questions = t ? [`What is the best ${t}?`, `Which ${t} would you recommend for a small team?`, `Best ${t} alternatives compared`] : fallbackPrompts(read, brand).filter((_, i) => i === 0 || i === 2 || i === 3);
  const settled = await Promise.allSettled(questions.map((q) => askGoogle(q, country, t ? "en" : lang)));
  const answers = settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  if (!answers.length) throw new Error("no answer");
  const own = (d) => d === domain || d.endsWith(`.${domain}`);
  const checked = answers.map((a) => {
    const text = a.blocks.flatMap((b) => [b.h, b.p, ...(b.items || [])]).filter(Boolean).join(" ");
    const tables = a.blocks.map((b) => b.table || "").join(" ");
    return { ...a, answered: a.blocks.length > 0, named: names(text, brand) || names(text, root) || (brand.length > 3 && tables.includes(brand)), cited: a.refs.some((x) => own(x.domain)), rank: a.organic.findIndex((x) => own(x.domain)) + 1 };
  });
  const tally = {};
  checked.forEach((a) => a.refs.filter((x) => !own(x.domain)).forEach((x) => { tally[x.domain] = (tally[x.domain] || 0) + 1; }));
  const answered = checked.filter((a) => a.answered);
  return {
    brand, domain, answers: checked, asked: checked.length, tried: questions.length, answered: answered.length,
    // an answer read only in part cannot prove an absence: it counts only when the brand was found in it
    judged: answered.filter((a) => a.named || a.cited || !a.partial).length,
    present: answered.filter((a) => a.named || a.cited).length,
    sources: Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([d, n]) => ({ domain: d, n })),
  };
}