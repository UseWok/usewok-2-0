// Month maths for the Calendar view, all in UTC so the server and the browser agree on every day.
const DAY = 864e5;
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const STATUS = {
  published: { label: "Live", color: "#7c5cff" },
  pending_live: { label: "Going live", color: "#8b5df6" },
  scheduled: { label: "Scheduled", color: "#3b82f6" },
  in_review: { label: "In review", color: "#f97316" },
  planned: { label: "Planned", color: "#a1a1aa" },
};
export const LEGEND = ["published", "scheduled", "in_review", "planned"];

export const monthKey = (t) => { const d = new Date(t); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
export const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
export const monthTitle = (m) => new Date(Date.UTC(Math.floor(m / 12), m % 12, 1)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export const hhmm = (iso) => { const d = new Date(iso); return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };

/** The 6 weeks shown for month m (Monday first): { key, day, inMonth } for each of the 42 cells. */
export function monthCells(m) {
  const first = Date.UTC(Math.floor(m / 12), m % 12, 1), lead = (new Date(first).getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const t = first + (i - lead) * DAY, d = new Date(t);
    return { key: dayKey(t), day: d.getUTCDate(), inMonth: d.getUTCMonth() === m % 12 };
  });
}

/** Month to open on: this month when it has contents, else the month of the content closest to now. */
export function startMonth(items, now) {
  const cur = monthKey(now);
  if (!items.length || items.some((c) => monthKey(c.at) === cur)) return cur;
  const near = items.reduce((a, c) => (Math.abs(Date.parse(c.at) - now) < Math.abs(Date.parse(a.at) - now) ? c : a));
  return monthKey(near.at);
}