// Logo and name of each publishing platform, as on the landing's publishing cards.
const P = {
  medium: ["/ai/medium-logo.svg", "Medium"], substack: ["/models/substack.png", "Substack"], x: ["/models/x.svg", "X"], twitter: ["/models/x.svg", "X"],
  linkedin: ["/models/linkedin.svg", "LinkedIn"], linkedin_article: ["/models/linkedin.svg", "LinkedIn"], hashnode: ["/models/hashnode.png", "Hashnode"],
  mastodon: ["/models/mastodon.svg", "Mastodon"], quora: ["/models/quora.svg", "Quora"], bluesky: ["/ai/bluesky.webp", "Bluesky"], reddit: ["/ai/reddit.webp", "Reddit"],
  tiktok: ["/ai/tiktok.webp", "TikTok"], youtube: ["/ai/youtube.webp", "YouTube"], instagram: ["/api/logo?domain=instagram.com", "Instagram"],
  facebook: ["/api/logo?domain=facebook.com", "Facebook"], pinterest: ["/api/logo?domain=pinterest.com", "Pinterest"], devto: ["/api/logo?domain=dev.to", "dev.to"],
};

export const platformLogo = (k, brand) => P[k]?.[0] || (k === "blog" && brand ? `/api/logo?domain=${brand}` : "/ai/mini.png");
export const platformName = (k) => P[k]?.[1] || (k === "blog" ? "Blog" : String(k || "").replace(/^./, (c) => c.toUpperCase()));

export const STATUS = { published: "Live", scheduled: "Scheduled", in_review: "Review", planned: "Planned", pending_live: "Going live" };

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** "Mon 23 · 09:00", the landing card's date line, in UTC so server and browser agree. */
export function cardDate(iso) {
  if (!iso) return "No date";
  const d = new Date(iso);
  return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })} · ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

// skeleton line widths of the mini article, steady per content (the landing's 92/74/84 family)
export const lines = (id) => { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return [86 + (h % 8), 64 + ((h >> 3) % 14), 76 + ((h >> 7) % 12)]; };