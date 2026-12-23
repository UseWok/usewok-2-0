import { PenLine, Compass, Send, Check, Radio } from "lucide-react";

const ROWS = [
  ["planned", "Planned", Compass], ["in_review", "In review", PenLine], ["scheduled", "Scheduled", Send], ["published", "Live", Radio],
];

// The landing's data card (tt-warroom.js): one row per stage of the month's contents, each filled to its share in
// the 8% violet, the check when every content of the month reached it.
export default function CalendarStages({ items }) {
  const n = items.length;
  return (
    <div className="cal-data" aria-label="Contents of the month by stage">
      {ROWS.map(([k, label, Icon], i) => {
        const c = items.filter((x) => x.status === k || (k === "scheduled" && x.status === "pending_live")).length;
        const v = n ? Math.round((c / n) * 100) : 0;
        return (
          <div key={k} className="cal-row" style={{ "--k": i }}>
            <i className="cal-fill" style={{ "--v": v / 100 }} />
            <span className="cal-row-ic"><Icon aria-hidden="true" /></span>
            <span className="cal-row-l">{label}</span>
            <span className="cal-row-v">{v === 100 ? <Check aria-label="All" /> : `${c} · ${v}%`}</span>
          </div>
        );
      })}
    </div>
  );
}