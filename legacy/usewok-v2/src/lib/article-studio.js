// Publication-readiness rules for the Write → Review → Send studio.
// Errors block publishing; recommendations never do.

/** Images in markdown must carry meaningful alt text. */
export function imagesLackAlt(content = "") {
  const matches = [...String(content).matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g)];
  return matches.filter((m) => !m[1].trim()).length;
}

/** http(s) links that are syntactically valid. */
export function invalidLinks(content = "") {
  const matches = [...String(content).matchAll(/(?<!!)\[[^\]]+\]\(([^)\s]+)\)/g)].map((m) => m[1]);
  return matches.filter((href) => {
    if (href.startsWith("#") || href.startsWith("/")) return false;
    try { return !["http:", "https:"].includes(new URL(href).protocol); } catch { return true; }
  }).length;
}

export const DESTINATIONS = [
  { id: "usewok_blog", label: "UseWok Blog", connected: true },
  { id: "medium", label: "Medium", connected: false },
  { id: "hashnode", label: "Hashnode", connected: false },
  { id: "linkedin_articles", label: "LinkedIn Articles", connected: false },
  { id: "x_articles", label: "X Articles", connected: false },
];

export const SOCIAL_CHANNELS = [
  { id: "x", label: "X", connected: true },
  { id: "linkedin", label: "LinkedIn", connected: true },
];

/**
 * Builds the readiness checklist for a deliverable.
 * Each item: { id, label, ok, blocking }.
 */
export function readinessChecks(item = {}, { destinations = [] } = {}) {
  const content = String(item.content || "");
  const missingAlt = imagesLackAlt(content);
  const badLinks = invalidLinks(content);
  const approved = item.status === "approved" || (item.approved_version != null && item.approved_version === item.version);
  return [
    { id: "content", label: "Article content present", ok: content.trim().length >= 200, blocking: true },
    { id: "images", label: missingAlt ? `${missingAlt} image${missingAlt > 1 ? "s" : ""} missing alt text` : "Images loaded and appropriately described", ok: missingAlt === 0, blocking: false },
    { id: "links", label: badLinks ? `${badLinks} link${badLinks > 1 ? "s" : ""} look invalid` : "Links valid", ok: badLinks === 0, blocking: false },
    { id: "claims", label: "Required product claims reviewed", ok: Boolean(item.claims_reviewed), blocking: false },
    { id: "destination", label: "Destination selected", ok: destinations.length > 0, blocking: true },
    { id: "approval", label: "Customer approval obtained", ok: approved, blocking: false },
  ];
}

export function canPublish(checks = []) {
  return checks.every((c) => c.ok || !c.blocking);
}
