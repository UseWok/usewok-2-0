async function hash(kind, value) {
  if (!value) return "";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`uw-${kind}|${value}`));
  return Array.from(new Uint8Array(bytes).slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

// One-way fingerprints of the caller's network and browser, stored on sessions and compared at referral time.
export async function networkPrints(request) {
  const device = String(request.headers.get("x-uw-device") || "").slice(0, 80);
  return {
    ip_hash: await hash("ip", request.headers.get("cf-connecting-ip") || ""),
    device_hash: /^[\w-]{16,80}$/.test(device) ? await hash("device", device) : "",
  };
}

// Derive the session key from the authenticated credential, never from a caller-chosen ID.
const STALE_MS = 30 * 24 * 3600 * 1000;
const TOUCH_MS = 2 * 60 * 1000;

export async function sidOf(request) {
  const token = /^Bearer +([^\s]+)$/i.exec(request.headers.get("authorization") || "")?.[1];
  if (!token) return "";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return `v2-${Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export function describe(ua) {
  const os = /iPad/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /CrOS/.test(ua) ? "Chromebook"
    : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "Unknown device";
  const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\/|FxiOS/.test(ua) ? "Firefox"
    : /CriOS|Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const kind = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "tablet" : /iPhone|Mobile|Android/.test(ua) ? "mobile" : "desktop";
  return { device: `${os} · ${br}`, kind };
}

// Shown only to the account's owner in Settings → Security: the full IPv4 address, the network part of an IPv6 one.
export function maskIp(ip) {
  if (!ip) return "";
  if (ip.includes(":")) return ip.split(":").slice(0, 4).join(":") + ":…";
  const p = ip.split(".");
  return p.length === 4 ? ip : "";
}

// The fingerprint of the caller's sign-in, as kept in app_sessions: revoking a device deletes that sign-in itself.
async function signInHash(request) {
  const { bearerOf, tokenHash } = await import("@/cloud/server-client");
  const token = bearerOf(request);
  return token ? tokenHash(token) : "";
}

const db = (context) => context.getBase44().asServiceRole.entities.AccountSession;

async function find(context, user, sid) {
  const rows = await db(context).filter({ user_id: user.id, sid }, "created_date", 10);
  return rows.find((row) => row.revoked) || rows[0] || null;
}

// Records this browser's activity. Returns false when the session was revoked from another device.
export async function touchSession(context, user, request) {
  const sid = await sidOf(request);
  if (!sid) return false;
  const row = await find(context, user, sid);
  if (row?.revoked) return false;
  const { device, kind } = describe(request.headers.get("user-agent") || "");
  const ip = maskIp(request.headers.get("cf-connecting-ip") || "");
  // only the visitor's own location header: the worker's network location is the platform proxy's, not the visitor's
  const city = String(request.headers.get("cf-ipcity") || "").slice(0, 80);
  const prints = await networkPrints(request);
  const now = new Date().toISOString();
  const token_hash = await signInHash(request);
  if (!row) return (await db(context).create({ user_id: user.id, sid, token_hash, device, kind, ip, city, ...prints, last_active: now, revoked: false })).id;
  if (!row.token_hash && token_hash) await db(context).update(row.id, { token_hash });
  const moved = row.ip !== ip || row.device !== device || (city && row.city !== city) || (prints.ip_hash && row.ip_hash !== prints.ip_hash) || (prints.device_hash && row.device_hash !== prints.device_hash);
  if (Date.now() - Date.parse(row.last_active || 0) > TOUCH_MS || moved) {
    await db(context).update(row.id, { device, kind, ip, ...(city ? { city } : {}), ...(prints.ip_hash ? { ip_hash: prints.ip_hash } : {}), ...(prints.device_hash ? { device_hash: prints.device_hash } : {}), last_active: now });
  }
  return row.id;
}

export async function sessionRevoked(context, user, request) {
  const sid = await sidOf(request);
  return !!sid && !!(await db(context).filter({ user_id: user.id, sid, revoked: true }, "-created_date", 1))[0];
}

export async function listSessions(context, user, request) {
  const sid = await sidOf(request);
  const since = new Date(Date.now() - STALE_MS).toISOString();
  const rows = await db(context).filter({ user_id: user.id, revoked: false, last_active: { $gte: since } }, "-last_active", 50);
  const keys = new Set();
  const list = rows.filter((r) => {
    if (!r.sid?.startsWith("v2-") || keys.has(r.sid)) return false;
    keys.add(r.sid);
    return true;
  }).map((r) => ({ id: r.id, current: r.sid === sid, device: r.device, kind: r.kind, ip: r.ip, city: r.city || "", signedIn: r.created_date, lastActivity: r.last_active }));
  return list.sort((a, b) => (b.current ? 1 : 0) - (a.current ? 1 : 0));
}

export async function revokeSessions(context, user, request, target) {
  const sid = await sidOf(request);
  if (!sid) return false;
  if (target === "others") {
    await revokeSignIn(context, user, { $ne: sid });
    return true;
  }
  if (typeof target !== "string" || target.length > 64) return false;
  const row = await db(context).get(target).catch(() => null);
  if (!row || row.user_id !== user.id || row.sid === sid) return false;
  await revokeSignIn(context, user, row.sid);
  return true;
}

async function revokeSignIn(context, user, sid) {
  if (!sid) return;
  const sessions = db(context);
  // the revoked sign-ins stop working everywhere at once, not only where the revoked flag is read
  const hashes = (await sessions.filter({ user_id: user.id, sid, revoked: false }, "-created_date", 500)).map((row) => row.token_hash).filter(Boolean);
  if (hashes.length) {
    const { cloudAdmin } = await import("@/cloud/server-client");
    const { error } = await (await cloudAdmin()).from("app_sessions").delete().eq("user_id", user.id).in("token_hash", hashes);
    if (error) throw new Error("The session could not be revoked.");
  }
  let more;
  do {
    const result = await sessions.updateMany({ user_id: user.id, sid, revoked: false }, { $set: { revoked: true }, $unset: { ip: '', city: '' } });
    more = result.has_more;
  } while (more);
}

export async function endSession(context, user, request) {
  const sid = await sidOf(request);
  if (!sid) return;
  await touchSession(context, user, request);
  await revokeSignIn(context, user, sid);
}