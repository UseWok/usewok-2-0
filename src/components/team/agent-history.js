// An agent's history, told as its own messages in the conversation (the workspace AI chat's reasoning, no boxes):
// each past action is an answer with the reasoning behind it, the current mission is the last one.
import { AGENT } from "@/components/team/team-model";
import { PLAY, stepsOf, recap } from "@/components/team/team-steps";
import { clock, dayOf, isLive } from "@/components/team/team-format";

const ICON = { search: "globe", observe: "doc", decide: "list", action: "pen", connector: "bolt", publish: "up", event: "spark", proof: "check" };
const WHERE = { "/workspace/market": "Market", "/workspace/studio": "Studio", "/workspace/results": "Results", "/workspace/results/social": "Results" };
const when = (at) => (dayOf(at) === "Today" ? `Today, ${clock(at)}` : `${dayOf(at)}, ${clock(at)}`);

/** A team step as a chat step: a thought is written in full, a read with its sources shows them as rows. */
export function chatStep(s) {
  if (s.k === "think") return { k: "note", t: s.t };
  if (s.src?.length) return { k: "inspect", t: s.t, rows: s.src.map((d) => ({ t: d })).concat(s.n > s.src.length ? [{ t: `${s.n - s.src.length} more sources`, v: "" }] : []) };
  return { k: "step", i: ICON[s.k] || "spark", t: s.d ? `${s.t} · ${s.d}` : s.t };
}

/** The agent's procedure, shown under any of its messages as its workflow. */
export const flowOf = (key) => PLAY[key] || [];

export function historyMsgs(agent, work, team) {
  const past = team.activity.filter((e) => e.agent === agent.key).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const out = past.map((e) => {
    const steps = [];
    if (e.handoff) steps.push({ k: "step", i: "doc", t: `Read what ${AGENT[e.handoff].name} handed over` });
    if (e.why) steps.push({ k: "note", t: e.why });
    steps.push({ k: "step", i: "check", t: e.to ? `Logged in ${WHERE[e.to] || "the workspace"}` : "Logged the result" });
    return { id: `h-${e.id}`, r: "a", phase: "done", label: when(e.at), steps, t: [`**${e.text}**`, e.detail].filter(Boolean).join("\n\n") };
  });
  const live = isLive(work.state), raw = stepsOf(agent.key, team.sample);
  const steps = (team.sample || !live ? raw : raw.slice(0, -1)).map(chatStep);
  const sum = recap(raw), impact = work.impact.map(([l, v]) => `**${v.toLocaleString("en-US")}** ${l.toLowerCase()}`).join(" · ");
  out.push({
    id: "h-now", r: "a", phase: "done", working: live, label: live ? null : "Latest mission", steps,
    t: [`**${work.current}**`, sum.length ? sum.join(" · ") : null, impact || null].filter(Boolean).join("\n\n"),
  });
  return out;
}