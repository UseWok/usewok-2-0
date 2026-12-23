import { useState } from "react";
import AgentMark from "@/components/team/AgentMark";
import TaskRow from "@/components/team/tasks/TaskRow";
import { useTasks } from "@/components/team/tasks/useTasks";
import { AGENTS } from "@/components/team/team-model";

const dayName = (d, today) => {
  const diff = Math.round((Date.parse(today) - Date.parse(d)) / 864e5);
  return diff === 0 ? "Today" : diff === 1 ? "Yesterday" : new Date(d).toLocaleDateString("en-US", { weekday: "short", day: "numeric", timeZone: "UTC" });
};

// The team's day: each agent with its own tasks, day by day. agent: only that agent's tasks (its own page).
export default function DayBoard({ agent }) {
  const { q, plan, run, remove, daily } = useTasks();
  const [day, setDay] = useState(null);
  if (q.error) return <p className="tq-empty">{q.error.message}</p>;
  if (!q.data) return <div className="tk-sk" aria-busy="true" />;
  const { today, tasks } = q.data, shown = day || today;
  const mine = tasks.filter((t) => t.day === shown && (!agent || t.agent === agent.key));
  const days = [today, ...new Set(tasks.map((t) => t.day))].filter((d, i, L) => L.indexOf(d) === i);
  const rows = (L) => <ul className="tk-l">{L.map((t) => <TaskRow key={t.id} t={t} busy={run.isPending} onRun={(id) => run.mutate(id)} onRemove={(id) => remove.mutate(id)} />)}</ul>;
  if (agent) return mine.length ? <section className="tk-one"><h2>Today</h2>{rows(mine)}</section> : null;
  const planned = tasks.some((t) => t.day === today);
  return (
    <section className="tk-bd">
      <header>
        <div className="tk-days" role="tablist" aria-label="Day">{days.length > 1 && days.map((d) => <button key={d} type="button" role="tab" aria-selected={d === shown} onClick={() => setDay(d)}>{dayName(d, today)}</button>)}</div>
        <button type="button" className="tk-sw" role="switch" aria-checked={q.data.daily} disabled={daily.isPending} onClick={() => daily.mutate(!q.data.daily)}><i aria-hidden="true" />Work every day</button>
        {!planned && <button type="button" className="tm-act" data-main="" disabled={plan.isPending} onClick={() => plan.mutate()}>{plan.isPending ? "Aura is planning…" : "Plan today"}</button>}
      </header>
      {mine.length > 0 && (
        <div className="tk-g">
          {AGENTS.map((a) => {
            const L = mine.filter((t) => t.agent === a.key);
            if (!L.length) return null;
            return (
              <article key={a.key}>
                <h2><span className="tq-ag"><AgentMark k={a.glyph} /></span>{a.name}<small>{L.filter((t) => t.status === "done").length} of {L.length}</small></h2>
                {rows(L)}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}