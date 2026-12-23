import { useEffect, useMemo, useState } from "react";
import AgentCursor from "@/components/team/strategy/AgentCursor";
import { AGENT } from "@/components/team/team-model";
import { isLive } from "@/components/team/team-format";

const TURN = 2600;
const TIP_X = (4.5 / 24) * 20, TIP_Y = (2.8 / 24) * 20;

// The agents actually at work, drawn as cursors on the strategy: only the agents whose workspace status is live get
// one (read from the team data, no model call), labelled with what they are doing right now. Each cursor visits the
// visuals of the sections its agent owns. Off on small screens, for reduced motion and while the team is paused.
export default function LiveCursors({ rootRef, team }) {
  const live = useMemo(() => (team?.paused ? [] : Object.entries(team?.agents || {})
    .filter(([k, a]) => AGENT[k] && isLive(a.state))
    .map(([k, a]) => ({ key: k, name: AGENT[k].name, label: a.current }))), [team]);
  const [pos, setPos] = useState({});

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !live.length || window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 760px)").matches) return;
    let turn = 0;
    const onScreen = (sel) => [...root.querySelectorAll(sel)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 120 && r.top < window.innerHeight - 120;
    });
    // the agent's own sections first, otherwise whatever is on screen (the hero curve belongs to the whole team)
    const targets = (k) => { const mine = onScreen(`[data-agents~="${k}"] .tm-viz`); return mine.length ? mine : onScreen(".tm-viz, .tm-hero2-chart"); };
    const step = () => {
      if (document.hidden) return;
      const a = live[turn++ % live.length], seen = targets(a.key), box = root.getBoundingClientRect();
      root.querySelector(`[data-editing="${a.key}"]`)?.removeAttribute("data-editing");
      if (!seen.length) return setPos((p) => ({ ...p, [a.key]: p[a.key] && { ...p[a.key], on: false } }));
      const el = seen[Math.floor(Math.random() * seen.length)], r = el.getBoundingClientRect();
      el.setAttribute("data-editing", a.key);
      setPos((p) => ({ ...p, [a.key]: { on: true, x: r.left - box.left + r.width * (0.25 + Math.random() * 0.5) - TIP_X, y: r.top - box.top + r.height * (0.3 + Math.random() * 0.45) - TIP_Y } }));
    };
    const first = setTimeout(step, 900);
    const id = setInterval(step, TURN / Math.min(live.length, 3));
    return () => { clearTimeout(first); clearInterval(id); root.querySelectorAll("[data-editing]").forEach((el) => el.removeAttribute("data-editing")); };
  }, [rootRef, live]);

  return live.map((a) => pos[a.key] && <AgentCursor key={a.key} c={{ ...a, ...pos[a.key] }} />);
}