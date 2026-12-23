import NumberRoll from "@/components/results/NumberRoll";

const SPARK = <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.5l1.5 4.1 4 1.4-4 1.4L8 12.5 6.5 8.4l-4-1.4 4-1.4zM12.6 10.6l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" /></svg>;

// The landing's month pill (tt-warroom.js "November plan"): one tick per day, dark where something goes out,
// violet and taller on today, then days covered / days in the month.
export default function CalendarPlan({ name, days, busy, today }) {
  return (
    <div className="cal-plan" aria-label={`${busy.size} of ${days.length} days with a content`}>
      <span className="cal-plan-ic">{SPARK}</span>
      <span className="cal-plan-t">{name} plan</span>
      <span className="cal-ticks" aria-hidden="true">
        {days.map((k, i) => <i key={k} className={k === today ? "is-now" : busy.has(k) ? "is-set" : undefined} style={{ "--k": i }} />)}
      </span>
      <span className="cal-plan-n"><NumberRoll value={`${busy.size}/${days.length}`} /></span>
    </div>
  );
}