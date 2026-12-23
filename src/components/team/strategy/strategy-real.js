import { brandName } from "@/components/team/team-format";
import { strategyDoc } from "@/components/team/strategy/strategy-doc";

const n = (v) => (v == null ? "–" : Number(v).toLocaleString("en-US"));
const items = (L) => ({ type: "kpis", items: L.map(([label, value, unit = ""]) => ({ label, value: value == null ? "–" : `${n(value)}${unit}`, delta: null })) });

// The strategy of a website with its own data: every figure and sentence comes from what the team measured. The agents
// then rewrite, extend and illustrate it.
function realDoc(team) {
  const B = brandName(team.brand), f = team.figures || {}, P = team.strategy || [];
  const viz = [
    f.rivals?.length ? { type: "share", title: "AI answers naming each brand", sub: `Last 30 days · ${n(f.answers)} answers`, foot: "AI answer scan", rows: [{ name: B, domain: team.brand, v: f.vis || 0, you: true }, ...f.rivals].sort((a, b) => b.v - a.v) } : null,
    f.audit ? { ...items([["Site health", f.audit.health], ["AI health", f.audit.ai], ["To fix", f.audit.open]]), title: "Website health", foot: "Site audit" } : null,
    { ...items([["Live", f.live || 0], ["Scheduled", f.planned || 0], ["Published", f.published || 0]]), title: "Distribution", foot: "Publications" },
  ];
  return {
    brand: B,
    title: ["How ", B, " becomes the answer buyers get from AI"],
    lede: "Prepared from what your team measured on your website, and rewritten as the results come in.",
    kpis: items([["Named in AI answers", f.vis, "%"], ["Buyer questions", f.prompts], ["Answers read", f.answers], ["Pages checked", f.audit?.pages]]).items,
    hero: (f.weeks || []).filter((w) => w.v != null).length > 1 ? { type: "trend", h: 300, labels: f.weeks.map((w) => w.label), line: f.weeks.map((w) => w.v) } : null,
    sections: P.map((p, i) => ({
      id: `p${i}`, kicker: `Priority ${i + 1}`, title: p.title, by: p.agents, verb: "Handled by", body: [[p.objective], [p.why], [p.results]].filter(([t]) => t), viz: viz[i] || null,
    })),
  };
}

/** The strategy on screen: what the agents wrote, otherwise the one built from the website's data. */
export const currentDoc = (team) => team.doc || (team.sample ? strategyDoc(team) : realDoc(team));