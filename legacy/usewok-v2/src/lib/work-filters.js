export const WORK_CATEGORIES = { articles: "Article", directories: "Directory", social: "Social", authority: "Backlink", videos: "Video", seo: "Article" };
export function workFilterParams(previous, id) {
  const next = new URLSearchParams(previous);
  if (id && id !== "live" && !Object.hasOwn(WORK_CATEGORIES, id)) throw new Error("Unknown work filter");
  id ? next.set("filter", id) : next.delete("filter");
  return next;
}
export function filterWork(work, id) {
  if (id === "live") return work.filter((w) => ["live", "published", "verified"].includes(w.phase) && w.url);
  if (id === "seo") return work.filter(w => w.type === "long_term_seo");
  if (id === "articles") return work.filter(w => w.kind === "Article" && w.type !== "long_term_seo");
  return WORK_CATEGORIES[id] ? work.filter((w) => w.kind === WORK_CATEGORIES[id]) : work;
}