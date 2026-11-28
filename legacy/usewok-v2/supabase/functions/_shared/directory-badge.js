// Free directory listings require this exact dofollow badge on the listed site.
export const badgeHtml = (slug) => `<a href="https://usewok.com/directory/${slug}" target="_blank"><img src="https://usewok.com/directory-badge.svg" alt="Listed on UseWok Directory" width="200" height="48" /></a>`;

/** True when the page links to usewok.com/directory/<slug> without nofollow/sponsored/ugc. */
export function hasValidBadge(html, slug) {
  const re = /<a\b[^>]*>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    const tag = m[0];
    if (!new RegExp(`href=["']https?://(www\\.)?usewok\\.com/directory(/${slug})?/?["']`, "i").test(tag)) continue;
    const rel = /rel=["']([^"']*)["']/i.exec(tag)?.[1] || "";
    if (!/nofollow|sponsored|ugc/i.test(rel)) return true;
  }
  return false;
}
