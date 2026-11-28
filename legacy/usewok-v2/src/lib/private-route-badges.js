// index.html is frozen and carries hundreds of third-party launch badges for the public site.
// On private surfaces (workspace, admin) they only slow navigation, so they are detached at boot
// and their pending downloads cancelled. They stay in index.html for the public pages and crawlers.
const PRIVATE = /^\/(app|dashboard|admin|mcp)(\/|$)/;

export function suspendBadgesOnPrivateRoutes(doc = typeof document !== "undefined" ? document : null, path = typeof window !== "undefined" ? window.location.pathname : "/") {
  if (!doc || !PRIVATE.test(path)) return 0;
  const root = doc.getElementById("root");
  let removed = 0;
  for (const node of Array.from(doc.body?.children || [])) {
    if (node === root || node.tagName === "SCRIPT" || node.tagName === "NOSCRIPT" || node.tagName === "STYLE") continue;
    if (!node.querySelector?.("img,iframe,a") && !node.classList?.contains("sf-root")) continue;
    node.remove();
    removed += 1;
  }
  return removed;
}
