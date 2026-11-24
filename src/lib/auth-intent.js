// Where a visitor should land after authentication. Every auth surface reads
// the destination from here so no flow ever falls back to the landing page.

/** Resolve an arbitrary value to a safe, same-origin internal path. */
export function safePath(raw, fallback = "/app") {
  if (!raw || typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(raw)) return fallback;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    const path = url.pathname + url.search + url.hash;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return fallback;
    return path;
  } catch {
    return fallback;
  }
}

/** The `next` parameter of the current URL, validated. */
export function nextFromUrl(fallback = "/app") {
  try {
    return safePath(new URLSearchParams(window.location.search).get("next"), fallback);
  } catch {
    return fallback;
  }
}

export function loginPath(next) {
  return `/login?next=${encodeURIComponent(safePath(next))}`;
}

export function signupPath(next) {
  return `/signup?next=${encodeURIComponent(safePath(next))}`;
}

/** Destination that finishes a paid checkout for a not-yet-authenticated buyer. */
export function purchaseClaimPath(sessionId) {
  return `/purchase/complete?session_id=${encodeURIComponent(sessionId || "")}`;
}
