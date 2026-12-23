import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import AgentMark from "@/components/team/AgentMark";
import { AGENT } from "@/components/team/team-model";
import { wordOf } from "@/components/team/tech/tech-words";

const page = (u) => { try { return new URL(u, "https://x.co").pathname.replace(/\/$/, "").split("/").pop().replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase()) || "Home"; } catch { return u; } };

// One thing to improve: its picture, its plain name, how far the fix is, and the agent on it. A click shows the pages.
export default function TechIssue({ it, k }) {
  const [open, setOpen] = useState(false);
  const a = AGENT[it.agent] || AGENT.orbit, [Icon, todo, fixed] = wordOf(it), done = it.state === "resolved";
  const where = it.bots.length ? it.bots : it.urls.map(page), all = it.fixed + it.count;
  const Head = !done && where.length ? "button" : "div";
  return (
    <li className="tq-it" data-s={done ? "ok" : it.sev} style={{ "--k": k }}>
      <Head className="tq-it-b" {...(Head === "button" && { type: "button", "aria-expanded": open, onClick: () => setOpen(!open) })}>
        <span className="tq-ic"><Icon aria-hidden="true" /></span>
        <span className="tq-tx">
          <b>{done ? fixed : todo}</b>
          {!done && <span className="tq-bar" role="img" aria-label={`${it.fixed} of ${all} fixed`}><i style={{ width: `${all ? (it.fixed / all) * 100 : 0}%` }} /></span>}
        </span>
        {done ? <Check className="tq-ck" aria-label="Fixed" /> : <span className="tq-n">{it.count}</span>}
        <span className="tq-ag" title={a.name}><AgentMark k={a.glyph} /></span>
        {Head === "button" ? <ChevronDown className="tq-cv" aria-hidden="true" /> : <span />}
      </Head>
      {open && !done && <p className="tq-where">{where.map((w) => <span key={w}>{w}</span>)}</p>}
    </li>
  );
}