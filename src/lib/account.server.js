import { getRequest } from "@tanstack/react-start/server";
import { sessionRevoked } from "@/lib/sessions.server";

// Shared by the account endpoints the saved UseWok pages call (/api/access, /api/onboarding, /api/account,
// /api/ai-chat, /api/ai-chats, /api/support). Every caller sends its Base44 token as a Bearer header.

export async function currentUser(context) {
  const request = getRequest();
  if (!/^Bearer +\S+$/i.test(request.headers.get("authorization") || "")) return null;
  try {
    const user = await context.getBase44().auth.me();
    const path = new URL(request.url).pathname;
    if (user && path !== "/api/access" && path !== "/api/account/sessions" && await sessionRevoked(context, user, request)) return null;
    return user;
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) return null;
    throw error;
  }
}

export const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });
export const badRequest = (error = "Invalid request.") => Response.json({ error }, { status: 400 });

export async function readJson(request, maxBytes = 200000) {
  const text = await request.text();
  if (text.length > maxBytes) return null;
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return null;
  }
}

function signInPicture(user) {
  const identities = Array.isArray(user.identities) ? user.identities : [];
  const sources = [...identities.filter(i => i?.provider === 'google').map(i => i.identity_data), user.user_metadata, user.provider_data?.google, user.metadata, user.profile, user.provider_data, user];
  for (const source of sources) {
    for (const field of ['picture','avatar_url','profile_picture','profile_picture_url','photoURL','photo_url','image_url','avatar','image']) {
      const value = source?.[field];
      if (typeof value !== 'string' || value.length > 2048 || !URL.canParse(value)) continue;
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
    }
  }
  return '';
}

// Use a public Gravatar only when the sign-in did not supply a photo.
async function gravatar(email) {
  const value = String(email || '').trim().toLowerCase();
  if (!value) return '';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  const hash = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
  const url = `https://gravatar.com/avatar/${hash}?s=160&d=404`;
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(3000) });
    return res.ok ? url : '';
  } catch {
    return '';
  }
}

export async function profileFor(context, user) {
  const db = context.getBase44().asServiceRole.entities.AccountProfile;
  // Two first requests can each create a profile. The same row must win on every read, or the questionnaire
  // saved to one row is read back from the other and restarts at question one: a finished row first,
  // then the furthest step, then the oldest row.
  const rows = await db.filter({ user_id: user.id }, "created_date", 25);
  const found = rows.find((row) => row.completed) || rows.reduce((best, row) => (!best || (row.step || 0) > (best.step || 0) ? row : best), null);
  const saved = found?.avatar;
  if (found && (found.answers?.avatar === '' || (saved && !saved.startsWith('https://gravatar.com/avatar/')))) return found;
  const avatar = signInPicture(user) || saved || (found?.avatar === '' ? '' : await gravatar(user.email));
  if (found) {
    if (avatar && avatar !== saved) await db.update(found.id, {avatar});
    return {...found, avatar};
  }
  return db.create({ user_id: user.id, email: user.email, name: user.full_name || "", ...(avatar ? {avatar} : {}), answers: {}, step: 0, completed: false });
}

export function updateProfile(context, id, patch) {
  return context.getBase44().asServiceRole.entities.AccountProfile.update(id, patch);
}

// The session user shape the saved pages read (id, email, metadata). Accounts sign up with a password,
// so the onboarding password step never shows.
export function sessionUser(user, profile) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    user_metadata: { full_name: profile.name || user.full_name || "", avatar_url: profile.avatar || "", has_password: true },
    app_metadata: { providers: ["base44"] },
  };
}

export function cleanName(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 64);
}