// The site's own words, stored once per daily crawl: the AI assistant reads them to fact-check what assistants say
// (a new price, a renamed plan) without crawling the site again. A page whose text changed keeps the date it changed.
const hashOf = async (s) => {
  const b = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
};

export async function saveSiteTexts(e, wsId, texts, at) {
  if (!texts || !texts.length) return;
  const old = await e.SitePage.filter({ workspace_id: wsId }, "-crawled_at", 200);
  const byUrl = new Map(old.map((p) => [p.url, p]));
  const rows = await Promise.all(texts.slice(0, 30).map(async (t) => {
    const hash = await hashOf(t.text), prev = byUrl.get(t.url);
    byUrl.delete(t.url);
    return { prev, data: { workspace_id: wsId, url: t.url, title: t.title, text: t.text, hash, crawled_at: at, changed_at: prev && prev.hash === hash ? prev.changed_at || prev.crawled_at : at } };
  }));
  const updates = rows.filter((r) => r.prev).map((r) => ({ id: r.prev.id, ...r.data }));
  const creates = rows.filter((r) => !r.prev).map((r) => r.data);
  if (updates.length) await e.SitePage.bulkUpdate(updates);
  if (creates.length) await e.SitePage.bulkCreate(creates);
}

const words = (s) => (String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9€$£]{3,}/g) || []);
const PRICE = /pric|tarif|prix|plan|abonn|subscri|cost|cout|offre|month|mois|€|\$/;

// the pages that best match a question, each cut around its first matching words
export async function relevantPages(e, wsId, question, max = 4) {
  const pages = await e.SitePage.filter({ workspace_id: wsId }, "-crawled_at", 60);
  if (!pages.length) return [];
  const q = new Set(words(question)), price = PRICE.test(String(question).toLowerCase());
  const scored = pages.map((p) => {
    const w = words(p.title + " " + p.url + " " + p.text);
    let s = w.reduce((n, x) => n + (q.has(x) ? 1 : 0), 0);
    if (price && /pric|tarif|plan/.test(p.url)) s += 20;
    if (/^https?:\/\/[^/]+\/?$/.test(p.url)) s += 2;
    return { p, s };
  }).sort((a, b) => b.s - a.s).slice(0, max);
  return scored.map(({ p }) => ({ url: p.url, title: p.title, crawled_at: p.crawled_at, changed_at: p.changed_at, text: String(p.text || "").slice(0, 2500) }));
}

// stored AI answers that talk about the same thing as the question, cut around the match
export async function answersAbout(e, wsId, question, max = 10) {
  const rows = await e.ScanObservation.filter({ workspace_id: wsId, status: "ok", is_demo: { $ne: true } }, "-observed_at", 300);
  const q = [...new Set(words(question))].filter((w) => w.length >= 4).slice(0, 12), price = PRICE.test(String(question).toLowerCase());
  const out = [];
  for (const r of rows) {
    const t = String(r.response_text || ""), low = t.toLowerCase();
    let at = q.map((w) => low.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0];
    if (at == null && price) { const m = low.search(/[€$£]\s?\d|\d\s?[€$£]|\/\s?(mo|month|mois)/); if (m >= 0) at = m; }
    if (at == null) continue;
    out.push({ model: r.model, observed_at: r.observed_at, prompt: r.prompt, excerpt: t.slice(Math.max(0, at - 220), at + 380) });
    if (out.length >= max) break;
  }
  return out;
}