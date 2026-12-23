import { getAccessToken } from "@base44/sdk";

// Calls the app's own account API with the signed-in session, like the original workspace does.
export async function ws2Api(path, { method = "GET", body } = {}) {
  const token = getAccessToken();
  const headers = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (body) headers["content-type"] = "application/json";
  const res = await fetch(path, { method, headers, cache: "no-store", body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

export const WS2_LANGS = [
  ["en", "English"], ["fr", "Français"], ["es", "Español"], ["de", "Deutsch"],
  ["it", "Italiano"], ["pt", "Português"], ["nl", "Nederlands"], ["zh", "中文"],
];

export const initials = (s) =>
  String(s || "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";