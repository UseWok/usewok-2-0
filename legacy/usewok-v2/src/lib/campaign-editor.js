/** Competitor chip from typed text: only a URL with a real host is accepted. Returns { url, name, logo } or null. */
export function competitorEntry(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  let u;
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`); } catch { return null; }
  const host = u.hostname.toLowerCase();
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) || /\s/.test(raw)) return null;
  const name = host.replace(/^www\./, "");
  return { url: u.href, name, logo: `https://www.google.com/s2/favicons?domain=${host}&sz=64` };
}
