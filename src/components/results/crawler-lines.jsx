import { colorAt } from "@/components/results/palette";

// The assistants' own marks where the crawler list carries a generic one.
const LOGO = { Gemini: "/models/gemini.png" };
const STATUS = { allowed: "Open", partial: "Partly closed", blocked: "Blocked" };

/** LinesCard series for one tab of the crawler card: pages the crawler may fetch, its share revealed on hover. */
export const crawlerLines = (rows) => rows.slice(0, 8).map((c, i) => ({
  k: c.k, label: c.label, color: colorAt(i),
  icon: <img className="rs-bot-ic" src={LOGO[c.brand] || c.logo} alt="" width="16" height="16" loading="lazy" decoding="async" />,
  vals: c.vals, value: c.open != null ? `${c.open} page${c.open === 1 ? "" : "s"}` : STATUS[c.status] || "–",
  share: c.now == null ? "–" : `${Math.round(c.now)}%`, sub: c.brand || c.ua, hint: STATUS[c.status], bar: (c.now || 0) / 100,
}));