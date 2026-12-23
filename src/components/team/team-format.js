// Small display helpers of the Team page.
/** "acme-labs.com" → "Acme-labs": the brand as people say it. */
export const brandName = (domain) => { const b = String(domain || "").replace(/\.[a-z.]{2,}$/i, ""); return b ? b[0].toUpperCase() + b.slice(1) : "Your brand"; };
export const clock = (iso) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function dayOf(iso) {
  const d = new Date(iso), today = new Date();
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(today) - start(d)) / 864e5);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// every status of the page and how it reads: ok (green), warn (amber), off (grey), v (violet), live (the agent's hue)
const TONE = {
  Working: "live", Planning: "live", Monitoring: "live", Verifying: "live", Scheduled: "v", Waiting: "off",
  "In progress": "v", Done: "ok", Planned: "off",
  Enabled: "ok", Authorized: "ok", "Limited access": "warn", "Not connected": "off", Paused: "off",
};
export const toneOf = (s) => TONE[s] || "off";
export const isLive = (s) => TONE[s] === "live";