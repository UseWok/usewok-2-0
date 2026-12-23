import { useState } from "react";
import OvTabs from "@/components/results/OvTabs";
import InterventionRow from "@/components/results/InterventionRow";
import { AGENTS } from "@/components/team/team-model";
import "@/styles/results-cards.css";
import "@/styles/results-overview.css";
import "@/styles/results-iv.css";

const BY_NAME = Object.fromEntries(AGENTS.map((a) => [a.name, a]));

// What the team shipped and what comes next, one line each.
export default function InterventionsCard({ rows, brand }) {
  const [t, setT] = useState(0);
  const done = rows.filter((r) => r.status === "Completed"), next = rows.filter((r) => r.status !== "Completed");
  const tabs = [{ key: "done", label: "Shipped", n: done.length }, { key: "next", label: "Coming up", n: next.length }];
  const list = t === 0 ? done : next;
  return (
    <section className="mk-card rs-rank df-card ov-card iv" aria-label="Recent interventions">
      <OvTabs label="Recent interventions" tabs={tabs} t={t} setT={setT} />
      <div className="df-body" key={t}>
        {!list.length ? <p className="mk-empty">{t === 0 ? "Published articles, posts and verified fixes will line up here." : "Nothing waiting: every planned action has shipped."}</p> : (
          <ul className="iv-list">
            {list.map((r) => <li key={r.id}><InterventionRow r={r} agent={BY_NAME[r.agent] || BY_NAME.Nova} next={t === 1} brand={brand} /></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}