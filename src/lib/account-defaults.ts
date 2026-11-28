// Defaults made from the email, per account: "support@x.com" → display name "Support", username "support"
// (support1, support2… when taken) and workspace title "Support workspace".
export function emailLocal(email: string): string {
  return (email.split("@")[0] ?? "").trim();
}

export function prettyName(email: string): string {
  const words = emailLocal(email).replace(/\+.*$/, "").split(/[._\-\s]+/).filter(Boolean);
  const name = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  return (name || "UseWok user").slice(0, 32);
}

export function usernameBase(email: string): string {
  const base = emailLocal(email).replace(/\+.*$/, "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 28);
  return base.length >= 3 ? base : (base + "user").slice(0, 28);
}

export function nextUsername(base: string, taken: Iterable<string>): string {
  const set = new Set([...taken].map((t) => t.toLowerCase()));
  if (!set.has(base)) return base;
  for (let i = 1; ; i++) if (!set.has(`${base}${i}`)) return `${base}${i}`;
}

export function workspaceTitle(email: string): string {
  return `${prettyName(email)} workspace`;
}
