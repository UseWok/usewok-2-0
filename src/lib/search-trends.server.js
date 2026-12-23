// Google's own "Trending now" feed (trends.google.com/trending/rss), one per country: the searches rising right now,
// each with Google's approximate search volume and the news articles behind it. Read as published, never estimated.
// A search counts as relevant to a workspace when its words, or its news titles, share a meaningful word with the
// workspace's own vocabulary (tracked prompts, keywords, audience, competitors).
const GEOS = new Set(["us", "gb", "fr", "de", "es", "it", "nl", "be", "ch", "ca", "au", "br", "in", "jp"]);
const STOP = new Set("the and for with that this from your you are what when where which how best top vs new les des une est pour par sur avec dans que qui pas plus".split(" "));
const tag = (s, t) => (s.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)) || [])[1] || "";
const un = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
const httpUrl = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } };
export const tokens = (s) => (String(s || "").toLowerCase().match(/[\p{L}][\p{L}\p{N}-]{3,}/gu) || []).filter((w) => !STOP.has(w));

async function feed(geo) {
  const res = await fetch(`https://trends.google.com/trending/rss?geo=${geo.toUpperCase()}`, { headers: { "user-agent": "Mozilla/5.0 (compatible; UseWok/1.0)" }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) return [];
  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 20).map((m) => {
    const it = m[1], traffic = un(tag(it, "ht:approx_traffic"));
    const news = [...it.matchAll(/<ht:news_item>([\s\S]*?)<\/ht:news_item>/g)].slice(0, 3).map((n) => ({
      title: un(tag(n[1], "ht:news_item_title")).slice(0, 200), url: httpUrl(un(tag(n[1], "ht:news_item_url"))), source: un(tag(n[1], "ht:news_item_source")).slice(0, 80),
    })).filter((n) => n.title);
    return { geo, title: un(tag(it, "title")).slice(0, 120), traffic, volume: Number(traffic.replace(/[^\d]/g, "")) || 0, at: new Date(un(tag(it, "pubDate"))).toISOString(), news };
  }).filter((x) => x.title && !Number.isNaN(Date.parse(x.at)));
}

/** Trending searches in up to 3 countries, the ones sharing words with the workspace first, then by search volume. */
export async function searchTrends(countries, vocabText = "") {
  const geos = [...new Set((countries || []).filter((c) => GEOS.has(c)))].slice(0, 3);
  if (!geos.length) geos.push("us");
  const vocab = new Set(tokens(vocabText));
  const lists = await Promise.all(geos.map((g) => feed(g).catch(() => [])));
  const items = lists.flat().map((x) => {
    const hit = [...new Set(tokens(x.title + " " + x.news.map((n) => n.title).join(" ")))].filter((w) => vocab.has(w));
    return { ...x, relevant: hit.length > 0, matches: hit.slice(0, 4) };
  });
  items.sort((a, b) => Number(b.relevant) - Number(a.relevant) || b.volume - a.volume);
  return { countries: geos, read_at: new Date().toISOString(), source: "Google Trends · Trending now", items: items.slice(0, 24), reachable: lists.some((l) => l.length) };
}

/** The workspace's own words, for the relevance check. */
export function vocabularyOf(ws, explorer) {
  return [ws?.target_audience, ...(ws?.scan_prompts || []), ...(ws?.tracked_competitors || []),
    ...((explorer?.prompts || []).map((p) => p.t)), ...((explorer?.trends?.topics || []).map((t) => t.t))].filter(Boolean).join(" ");
}