import { ChevronLeft, ChevronRight } from "lucide-react";
import NumberRoll from "@/components/results/NumberRoll";
import { monthTitle } from "@/components/results/calendar/calendar-grid";

const FILTERS = [["all", "All"], ["article", "Articles"], ["post", "Posts"]];

// The landing's section head: the mono [ calendar ] label, the month as the heading, the month's figures, then the
// content filter and the month switcher with the violet "Today" button.
export default function CalendarHeader({ month, stats, filter, onFilter, onMonth, isNow, plan }) {
  return (
    <header className="cal-hd">
      <div className="cal-hd-l">
        <h2 className="cal-h">{monthTitle(month)}</h2>
        <p className="cal-sub">
          <span><NumberRoll value={stats.all} /> contents</span><i />
          <span><NumberRoll value={stats.live} /> live</span><i />
          <span><NumberRoll value={stats.next} /> to come</span>
        </p>
      </div>
      <div className="cal-hd-r">
        {plan}
        <div className="cal-seg" role="group" aria-label="Content type">
          {FILTERS.map(([k, l]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => onFilter(k)}>{l}</button>)}
        </div>
        <div className="cal-nav">
          <button type="button" className="cal-ic" onClick={() => onMonth(month - 1)} aria-label="Previous month"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="cal-today" onClick={() => onMonth(null)} disabled={isNow}>Today</button>
          <button type="button" className="cal-ic" onClick={() => onMonth(month + 1)} aria-label="Next month"><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
    </header>
  );
}