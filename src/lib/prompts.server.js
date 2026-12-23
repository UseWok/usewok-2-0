// Every buyer question the assistants answered on the period, and for one question each assistant's latest answer
// with its exact text and sources. Plain reads of the stored answers (ScanObservation); nothing is estimated.
import { normalise, topicOf } from "@/lib/results-ai.server";
import { ENGINES } from "@/lib/market.server";

const DAY = 864e5;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
const scope = (ws, days, sample) => ({
  workspace_id: ws.id, is_demo: sample ? true : { $ne: true },
  observed_at: { $gte: new Date(Math.floor(Date.now() / DAY) * DAY - (days - 1) * DAY).toISOString() },
});
const rate = (h, n) => (n ? Math.round((h / n) * 1000) / 10 : null);
const items = (page) => page.items || page;

export async function promptList(e, ws, days, sample) {
  const rows = normalise(items(await e.ScanObservation.filter(scope(ws, days, sample),
    { sort: "-observed_at", limit: 3000, fields: ["prompt", "model", "mentions_brand", "status", "observed_at"] })));
  const by = new Map();
  for (const r of rows) {
    if (!r.prompt) continue;
    let x = by.get(r.prompt);
    if (!x) by.set(r.prompt, (x = { k: r.prompt, topic: topicOf(r.prompt), n: 0, h: 0, at: r.observed_at, eng: {} }));
    x.n++; if (r.mentions_brand) x.h++;
    if (ENGINES[r.e]) { const g = (x.eng[r.e] ||= [0, 0]); g[0]++; if (r.mentions_brand) g[1]++; }
  }
  return [...by.values()].map((x) => ({
    k: x.k, topic: x.topic, n: x.n, rate: rate(x.h, x.n), at: x.at,
    engines: Object.entries(x.eng).map(([k, [n, h]]) => ({ k, name: ENGINES[k].n, logo: ENGINES[k].logo, named: h > 0, n })),
  })).sort((a, b) => b.n - a.n || b.rate - a.rate);
}

export async function promptAnswers(e, ws, days, sample, prompt, brand) {
  const rows = normalise(items(await e.ScanObservation.filter({ ...scope(ws, days, sample), prompt }, { sort: "-observed_at", limit: 120 })));
  const own = (h) => h && (h === brand || h.endsWith(`.${brand}`));
  const by = new Map();
  for (const r of rows) {
    if (!ENGINES[r.e]) continue;
    const x = by.get(r.e);
    if (x) { x.n++; if (r.mentions_brand) x.h++; } else by.set(r.e, { r, n: 1, h: r.mentions_brand ? 1 : 0 });
  }
  return [...by].map(([k, { r, n, h }]) => {
    const flagged = new Set((r.citations || []).filter((c) => c?.brand === true).map((c) => c.url));
    const urls = [...new Set((r.citations || []).map((c) => (typeof c === "string" ? c : c?.url)).filter((u) => typeof u === "string" && /^https?:\/\//.test(u)))];
    return {
      k, name: ENGINES[k].n, logo: ENGINES[k].logo, model: r.model, at: r.observed_at,
      named: r.mentions_brand, position: r.position > 0 ? r.position : null,
      sentiment: typeof r.sentiment === "number" ? Math.round(r.sentiment) : null, evidence: r.sentiment_evidence || "",
      text: String(r.response_text || "").slice(0, 16000), n, rate: rate(h, n),
      sources: urls.slice(0, 24).map((url) => ({ url, domain: host(url), own: own(host(url)) || flagged.has(url) })),
    };
  }).sort((a, b) => Number(b.named) - Number(a.named) || (a.position ?? 99) - (b.position ?? 99) || a.name.localeCompare(b.name));
}