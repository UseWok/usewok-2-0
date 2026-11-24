export function previewNeighbor(rows, id, direction) {
  const queue = rows.filter(row => row.deliverableId && ["Article", "Social", "Video"].includes(row.kind));
  const index = queue.findIndex(row => row.id === id);
  return index < 0 ? null : queue[index + direction] || null;
}
export function videoFinished(work, addons = []) {
  return work.some(row => row.kind === "Video" && row.type !== "youtube_short" && ["live", "published", "verified", "submitted", "approved", "finished"].includes(row.phase))
    || addons.some(row => row.addon === "youtube_video" && row.status === "delivered" && Boolean(row.payload?.video_url));
}
export function destinationPlatforms(row = {}) {
  const known = new Set();
  const add = value => { if (typeof value !== "string") return; const v = value.toLowerCase(); if (/linkedin/.test(v)) known.add("linkedin"); else if (/(^x$|x\.com|twitter)/.test(v)) known.add("x"); else if (/youtube|youtu\.be/.test(v)) known.add("youtube"); };
  (Array.isArray(row.destinations) ? row.destinations : []).forEach(d => { add(d?.platform); add(d?.url); });
  if (known.size) return [...known];
  add(row.publication_source); add(row.public_url || row.url);
  if (!known.size) add(row.channel);
  if (!known.size) add(row.type === "linkedin_post" ? "linkedin" : row.type === "x_post" ? "x" : /youtube/.test(row.type || "") || row.kind === "Video" ? "youtube" : "");
  return [...known];
}
const ARTICLE_HOSTS = { medium: "medium.com", devto: "dev.to", "dev.to": "dev.to", hashnode: "hashnode.com", substack: "substack.com", wordpress: "wordpress.com", ghost: "ghost.org" };
/** Planned article platform host, from recorded destinations or publication source only. */
export function articlePlatformHost(row = {}) {
  if (row.kind !== "Article") return null;
  const values = [...(Array.isArray(row.destinations) ? row.destinations.flatMap(d => [d?.platform, d?.url]) : []), row.publication_source, row.channel].filter(v => typeof v === "string").map(v => v.toLowerCase());
  for (const v of values) for (const [k, h] of Object.entries(ARTICLE_HOSTS)) if (v.includes(k)) return h;
  return null;
}
