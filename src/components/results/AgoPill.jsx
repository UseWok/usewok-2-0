import "@/styles/chart-tip.css";

const DAY = 864e5;
/** "Today", "Yesterday", "16 days ago" for a day of the chart (UTC days, like the date labels). */
export function ago(iso) {
  const n = Math.round((Math.floor(Date.now() / DAY) * DAY - Math.floor(Date.parse(iso) / DAY) * DAY) / DAY);
  return n <= 0 ? "Today" : n === 1 ? "Yesterday" : `${n} days ago`;
}

// DataFast's pill under the hovered day, over the date labels, kept 3rem inside each edge.
export default function AgoPill({ x, w, top, label }) {
  return <div className="ago" style={{ left: Math.min(Math.max(x, 48), w - 48), top }} aria-hidden="true">{label}</div>;
}