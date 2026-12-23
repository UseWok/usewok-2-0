import { KNOWLEDGE } from "@/components/team/team-model";

// How complete the team's memory is: a missing memory is worth 0, one filled in automatically 1, one you confirmed 2.
export const memState = (v) => (!v?.text ? "missing" : v.edited ? "confirmed" : "auto");
const PTS = { missing: 0, auto: 1, confirmed: 2 };
const TOTAL = KNOWLEDGE.length * 2;
const LEVELS = [[100, "Expert"], [75, "Sharp"], [40, "Solid"], [0, "Getting to know you"]];

/** Share of the score one memory adds when you confirm it. */
export const gainOf = (v) => Math.round(((2 - PTS[memState(v)]) / TOTAL) * 100);
/** How rich a text is, 0 to 1: about 300 characters makes a memory every agent can really use. */
export const richness = (text) => Math.min(1, (text || "").trim().length / 300);

export function memScore(items) {
  const by = Object.fromEntries((items || []).map((k) => [k.key, k]));
  const states = KNOWLEDGE.map((k) => memState(by[k.key]));
  const pts = states.reduce((n, s) => n + PTS[s], 0);
  const pct = Math.round((pts / TOTAL) * 100);
  const count = (s) => states.filter((x) => x === s).length;
  const next = KNOWLEDGE.find((k, i) => states[i] === "missing") || KNOWLEDGE.find((k, i) => states[i] === "auto") || null;
  return { pct, level: LEVELS.find(([min]) => pct >= min)[1], confirmed: count("confirmed"), auto: count("auto"), missing: count("missing"), next, by };
}