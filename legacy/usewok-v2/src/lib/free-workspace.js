// Free accounts see the real shape of a pack, clearly marked: nothing here is produced or published.
import { CLIENT_DIRECTORIES } from "./directory-catalog.js";
const PLAN = [
  ["Article", "article", "AI-ready article", 9],
  ["Article", "article", "SEO article", 9],
  ["Article", "article", "Long-term SEO article", 1, "long_term_seo"],
  ["Social", "social", "LinkedIn & X post", 18],
  ["Video", "video", "YouTube showcase video", 1],
];

/** Every item of the Bundle pack, all "Not started", with no dates and no links.
 *  Generic slot names only — real researched titles replace them after purchase. */
export function previewWork() {
  return [...PLAN.flatMap(([kind, icon, title, count, type]) => Array.from({ length: count }, (_, i) => ({
    id: `preview-${title}-${i + 1}`, title: count > 1 ? `${title} ${i + 1}` : title, kind, icon,
    type, phase: "not_started", planned: null, done: null, extra: false, preview: true,
    ...(kind === "Social" ? { destinations: [{ platform: "linkedin" }, { platform: "x" }] } : kind === "Video" ? { destinations: [{ platform: "youtube" }] } : {}),
  }))), ...CLIENT_DIRECTORIES.map((d, n) => {
    let site = "";
    try { site = new URL(d.url).hostname.replace(/^www\./, ""); } catch { site = ""; }
    return { id: `preview-directory-${n + 1}`, title: "Directory", site, kind: "Directory", icon: "link", phase: "not_started", planned: null, done: null, url: null, extra: false, preview: true };
  })];
}
