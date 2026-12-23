import { useMemo, useState } from "react";
import CalendarHeader from "@/components/results/calendar/CalendarHeader";
import CalendarPlan from "@/components/results/calendar/CalendarPlan";
import CalendarDay from "@/components/results/calendar/CalendarDay";
import CalendarStages from "@/components/results/calendar/CalendarStages";
import { LEGEND, STATUS, WEEKDAYS, dayKey, monthCells, monthKey, monthTitle, startMonth } from "@/components/results/calendar/calendar-grid";

// The full content calendar in the landing's "Live Calendar & Tactical Dispatch" language: section head with the month
// pill, weekday row, six weeks of day cards holding every scheduled and published article and post, then the stages card.
export default function CalendarCard({ calendar, brand, now }) {
  const items = calendar.items;
  const cur = monthKey(now), first = useMemo(() => startMonth(items, now), [items, now]);
  const [month, setMonth] = useState(first), [filter, setFilter] = useState("all");
  const list = useMemo(() => items.filter((c) => filter === "all" || c.kind === filter), [items, filter]);
  const byDay = useMemo(() => {
    const m = new Map();
    for (const c of list) { const k = dayKey(c.at); m.set(k, [...(m.get(k) || []), c]); }
    return m;
  }, [list]);
  const cells = useMemo(() => monthCells(month), [month]);
  const inMonth = list.filter((c) => monthKey(c.at) === month);
  const stats = { all: inMonth.length, live: inMonth.filter((c) => c.status === "published").length, next: inMonth.filter((c) => Date.parse(c.at) > now).length };
  const today = dayKey(now), days = cells.filter((c) => c.inMonth).map((c) => c.key);
  const busy = new Set(days.filter((k) => byDay.has(k)));
  const plan = <CalendarPlan key={month} name={monthTitle(month).split(" ")[0]} days={days} busy={busy} today={today} />;

  return (
    <section className="cal" aria-label="Content calendar">
      <CalendarHeader month={month} stats={stats} filter={filter} onFilter={setFilter} onMonth={(m) => setMonth(m ?? cur)} isNow={month === cur} sample={calendar.sample} plan={plan} />
      <div className="cal-wd">{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
      <div key={`${month}${filter}`} className="cal-grid">
        {cells.map((cell, k) => <CalendarDay key={cell.key} cell={cell} items={byDay.get(cell.key) || []} today={cell.key === today} brand={brand} k={k} />)}
      </div>
      <footer className="cal-ft">
        <CalendarStages key={`${month}${filter}`} items={inMonth} />
        <div className="cal-ft-r">
          <div className="cal-legend">{LEGEND.map((s) => <span key={s}><i style={{ background: STATUS[s].color }} />{STATUS[s].label}</span>)}</div>
          {!items.length && <span className="cal-empty">No scheduled or published content yet. Planned contents appear here once they get a date.</span>}
        </div>
      </footer>
    </section>
  );
}