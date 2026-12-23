import { useState } from "react";
import CalendarChip from "@/components/results/calendar/CalendarChip";

const MAX = 3;

// One day of the month: its number (today in the violet pill), up to three contents, then "+N more" to open the rest.
export default function CalendarDay({ cell, items, today, brand, k }) {
  const [open, setOpen] = useState(false);
  const shown = open ? items : items.slice(0, MAX);
  return (
    <div className="cal-day" data-out={!cell.inMonth || undefined} data-today={today || undefined} data-busy={items.length > 0 || undefined} style={{ "--k": k }}>
      <div className="cal-day-hd">
        <span className="cal-num">{cell.day}</span>
        {items.length > 0 && <span className="cal-count">{items.length}</span>}
      </div>
      <div className="cal-chips">
        {shown.map((c) => <CalendarChip key={c.id} c={c} brand={brand} />)}
        {items.length > MAX && (
          <button type="button" className="cal-more" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Show less" : `+${items.length - MAX} more`}</button>
        )}
      </div>
    </div>
  );
}