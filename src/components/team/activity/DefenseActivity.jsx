import { useMemo } from "react";
import LegacyShadow from "@/components/legacy/LegacyShadow";
import { openDfFlow, teamOf, useDfRaw } from "@/components/legacy/useDfRaw";
import { useWs2 } from "@/components/ws2/Ws2Provider";
import ActivityRow from "@/components/team/activity/ActivityRow";

const STATE = { live: "Working now", waiting: "Waiting for your approval", failed: "Stopped on an error", scheduled: "Planned", done: "Done" };

// Every mission of the team, in the original Defense briefing's own markup: what runs now, what comes next, then
// what was done, day by day. Each line opens the original workflow window.
export default function DefenseActivity({ sample }) {
  const { current, dark } = useWs2() || {};
  const { raw, err } = useDfRaw(current?.id, sample);
  const data = useMemo(() => {
    if (!raw || !window.ttDfModel) return null;
    const model = window.ttDfModel.build(raw), H = window.ttDfCard.h;
    const all = model.agents.flatMap((base) => {
      const t = teamOf(base.k);
      if (!t) return [];
      const a = { ...base, n: t.name, role: t.role };
      return a.missions.map((m) => ({ m, a }));
    });
    const by = (s) => all.filter((x) => x.m.status === s);
    const days = [];
    all.filter((x) => ["done", "failed", "waiting"].includes(x.m.status)).sort((x, y) => (y.m.end || y.m.start) - (x.m.end || x.m.start)).slice(0, 40)
      .forEach((x) => { const d = H.day(x.m.end || x.m.start); let g = days.find((v) => v.d === d); if (!g) days.push((g = { d, rows: [] })); g.rows.push(x); });
    const next = by("scheduled").sort((x, y) => x.m.start - y.m.start).slice(0, 5);
    return { model, H, groups: [["Working now", by("live")], ["Up next", next], ...days.map((g) => [g.d, g.rows])].filter(([, r]) => r.length) };
  }, [raw]);

  if (err) return <p className="tm-dfw-err">{err}</p>;
  return (
    <LegacyShadow dark={dark} hostClass="tm-dfw">
      {data && (
        <div className="tt-dfs"><div className="tt-dfs-col tm-dfa">
          {data.groups.map(([title, rows]) => (
            <section key={title} className="tt-dfs-brief">
              <div className="tt-dfs-bh"><b>{title}</b></div>
              <div className="tt-dfs-bl">
                {rows.map(({ m, a }) => (
                  <ActivityRow key={m.id} m={m} a={a} H={data.H} state={STATE[m.status]} onOpen={() => openDfFlow(a, m, data.model, dark)} />
                ))}
              </div>
            </section>
          ))}
          {!data.groups.length && <p className="tt-dfs-lead">No mission yet. The team's work appears here as soon as it starts.</p>}
        </div></div>
      )}
    </LegacyShadow>
  );
}