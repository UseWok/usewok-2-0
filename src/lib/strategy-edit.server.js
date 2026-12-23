import { currentDoc } from "@/components/team/strategy/strategy-real";
import { sanitizeViz } from "@/components/team/viz/inventory";
import { AGENT } from "@/components/team/team-model";

const str = (x, max) => (typeof x === "string" ? x.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, max) : "");
const https = (u) => { try { const x = new URL(u); return x.protocol === "https:" && !x.username ? x.href.slice(0, 1500) : ""; } catch { return ""; } };

function sourcesOf(raw) {
  return (Array.isArray(raw) ? raw : []).slice(0, 12).map((s) => {
    const url = https(s?.url);
    return { title: str(s?.title, 120), url: url || undefined, domain: url ? new URL(url).hostname.replace(/^www\./, "") : "usewok.com", at: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }), note: str(s?.note, 240) };
  }).filter((s) => s.title);
}

// "[[a claim|1,2]]" in a paragraph becomes an underlined claim that opens its sources
function paragraph(text, sources) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(/\[\[([^\]|]+)\|([\d,\s]+)\]\]/g)) {
    const s = m[2].split(",").map((i) => sources[Number(i) - 1]).filter(Boolean);
    if (m.index > at) out.push(text.slice(at, m.index));
    out.push(s.length ? { t: m[1], s } : m[1]);
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/** One change to the strategy: its head, or one section (added, edited, moved or removed). Only what is given changes. */
export async function editStrategy({ E, ws, team, agent }, a) {
  const [row] = await E.StrategyDoc.filter({ workspace_id: ws.id }, "-updated_date", 1);
  const doc = structuredClone(row?.content || currentDoc(team)), done = [];
  if (a.title) { doc.title = [str(a.title, 120)]; done.push("title"); }
  if (a.lede) { doc.lede = str(a.lede, 320); done.push("introduction"); }
  if (a.kpis) {
    const v = sanitizeViz({ type: "kpis", items: a.kpis });
    if (!v) throw new Error("The headline figures do not fit the expected shape.");
    doc.kpis = v.items; done.push("headline figures");
  }
  const s = a.section;
  if (s && typeof s === "object") {
    const id = str(s.id, 40).toLowerCase().replace(/[^a-z0-9-]+/g, "-") || `s${Date.now().toString(36)}`;
    let i = doc.sections.findIndex((x) => x.id === id);
    if (s.remove) {
      if (i < 0) throw new Error(`No section "${id}".`);
      doc.sections.splice(i, 1); done.push(`removed ${id}`);
    } else {
      if (i < 0) {
        if (!s.title || !s.body || doc.sections.length >= 12) throw new Error("A new section needs a title and a body, 12 sections at most.");
        doc.sections.push({ id, kicker: "Insight", title: "", by: [agent.key], verb: "Written by", body: [], viz: null });
        i = doc.sections.length - 1;
      }
      const x = doc.sections[i];
      if (s.title) x.title = str(s.title, 120);
      if (s.kicker) x.kicker = str(s.kicker, 30);
      if (Array.isArray(s.body)) { const src = sourcesOf(s.sources); x.body = s.body.slice(0, 5).map((p) => paragraph(str(p, 900), src)).filter((p) => p.length); }
      if (s.viz) { const v = sanitizeViz(s.viz); if (!v) throw new Error("This visual does not fit the inventory. Nothing was changed."); x.viz = { ...v, foot: str(s.viz.foot, 60) || undefined }; }
      if (s.image?.url) { const url = https(s.image.url); if (url) x.image = { url, alt: str(s.image.alt, 120) }; }
      if (!x.by.includes(agent.key)) x.by = [...x.by.filter((k) => AGENT[k]), agent.key].slice(-3);
      if (Number.isInteger(s.position)) { doc.sections.splice(i, 1); doc.sections.splice(Math.max(0, Math.min(doc.sections.length, s.position)), 0, x); }
      done.push(x.title);
    }
  }
  if (!done.length) throw new Error("Nothing to change was given.");
  const data = { workspace_id: ws.id, content: doc, edited_by: agent.key };
  if (row) await E.StrategyDoc.update(row.id, data); else await E.StrategyDoc.create(data);
  team.doc = doc;
  return { changed: done, sections: doc.sections.map((x) => ({ id: x.id, title: x.title })) };
}

/** The strategy as an agent reads it before changing it. */
export const readStrategy = (team) => {
  const d = currentDoc(team);
  return { title: d.title.join(""), lede: d.lede, kpis: d.kpis, sections: d.sections.map((s) => ({ id: s.id, kicker: s.kicker, title: s.title, body: s.body.map((p) => p.map((x) => (typeof x === "string" ? x : x.t)).join("")), viz: s.viz })) };
};