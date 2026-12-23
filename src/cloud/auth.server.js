// Accounts on Lovable Cloud, behind the same addresses the saved pages and the sign-in screens already call.
// Identity is checked by the Cloud auth service (email code, password, Google); the app then works with its own
// session: a random token the browser keeps, of which only a fingerprint is stored.
import { bearerOf, cloudAdmin, createClientFromRequest, httpError, tokenHash, SITE_ORIGIN } from "@/cloud/server-client";

// Accounts stay signed in until they sign out: the session is renewed for a year each time it is used.
const SESSION_DAYS = 365;
const NO_STORE = { "cache-control": "no-store" };

let publicClient;
async function cloudAuth() {
  if (publicClient) return publicClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw httpError(503, "Sign-in is not configured.");
  const { createClient } = await import("@supabase/supabase-js");
  publicClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  return publicClient;
}

export async function issueSession(userId) {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = "uw_" + btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const db = await cloudAdmin();
  const { error } = await db.from("app_sessions").insert({ token_hash: await tokenHash(token), user_id: userId, expires_at: new Date(Date.now() + SESSION_DAYS * 86400000).toISOString() });
  if (error) throw httpError(500, "Unable to finish sign-in right now.");
  return token;
}

async function endAllSessions(userId) {
  const db = await cloudAdmin();
  await db.from("app_sessions").delete().eq("user_id", userId);
}

const OWN_HOSTS = new Set(["usewok.com", "www.usewok.com", "usewok-2-0.lovable.app", "id-preview--3aa57a5d-21bd-4c4c-9b6a-fc32fbd447c8.lovable.app"]);

// Where the reset link comes back to: the site the request came from when it is one of ours.
function siteOrigin(request) {
  try {
    const origin = new URL(request.headers.get("origin") || request.headers.get("referer") || "").origin;
    const host = new URL(origin).hostname;
    if (OWN_HOSTS.has(host)) return origin;
  } catch { /* not a browser request */ }
  return SITE_ORIGIN;
}

const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
const refuse = (status, message, headers) => json({ error: { message }, detail: message, message }, status, headers);

async function body(request) {
  const text = await request.text();
  if (text.length > 20000) throw httpError(413, "Request too large.");
  try { return text ? JSON.parse(text) : {}; } catch { throw httpError(400, "Invalid request."); }
}

function claims(token) {
  try { return JSON.parse(atob(String(token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch { return {}; }
}

async function sendCode(request) {
  const otp = await import("@/lib/server/auth-otp.server");
  const { email } = await body(request);
  await otp.requestEmailCode(otp.normalizeEmail(email));
  return json({ ok: true });
}

const ROUTES = {
  "POST auth/register": sendCode,
  "POST auth/resend-otp": sendCode,

  "POST auth/verify-otp": async (request) => {
    const otp = await import("@/lib/server/auth-otp.server");
    const input = await body(request);
    const { user } = await otp.verifyEmailCodeSession(otp.normalizeEmail(input.email), otp.normalizeToken(String(input.otp_code ?? input.otpCode ?? "").replace(/\D/g, "")));
    return json({ access_token: await issueSession(user.id), id: user.id, email: user.email });
  },

  "POST auth/login": async (request) => {
    const input = await body(request);
    const email = String(input.email || "").trim().toLowerCase();
    const password = String(input.password || "");
    if (!email || !password || email.length > 254 || password.length > 128) return refuse(400, "Enter your email and password.");
    const { data, error } = await (await cloudAuth()).auth.signInWithPassword({ email, password });
    if (error || !data?.user) return refuse(error?.status === 429 ? 429 : 401, error?.status === 429 ? "Too many attempts. Try again in a moment." : /confirm/i.test(error?.message || "") ? "Confirm your email address first." : "Invalid email or password.");
    return json({ access_token: await issueSession(data.user.id), id: data.user.id, email: data.user.email });
  },

  // After Google: the browser shows the Cloud sign-in it just received and gets the app's own session.
  "POST auth/exchange": async (request) => {
    const input = await body(request);
    const proof = String(input.access_token || "");
    if (!proof || proof.length > 5000) return refuse(400, "Invalid request.");
    const { data, error } = await (await cloudAuth()).auth.getUser(proof);
    if (error || !data?.user) return refuse(401, "Sign-in could not be confirmed.");
    return json({ access_token: await issueSession(data.user.id), id: data.user.id, email: data.user.email });
  },

  // Always the same answer, whether or not the address has an account.
  "POST auth/reset-password-request": async (request) => {
    const input = await body(request);
    const email = String(input.email || "").trim().toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254) {
      const { error } = await (await cloudAuth()).auth.resetPasswordForEmail(email, { redirectTo: `${siteOrigin(request)}/reset-password` });
      if (error) console.error("[auth] reset request:", error.message);
    }
    return json({ ok: true });
  },

  // The link in the reset email carries a one-time recovery sign-in: only that may choose a new password here.
  "POST auth/reset-password": async (request) => {
    const input = await body(request);
    const proof = String(input.reset_token || input.resetToken || "");
    const password = String(input.new_password || input.newPassword || "");
    if (password.length < 6 || password.length > 128) return refuse(400, "Use at least 6 characters.");
    const { data, error } = proof ? await (await cloudAuth()).auth.getUser(proof) : { data: null, error: true };
    const recovery = (claims(proof).amr || []).some((entry) => (entry?.method || entry) === "recovery");
    if (error || !data?.user || !recovery) return refuse(400, "This reset link has expired. Request a new one.");
    const db = await cloudAdmin();
    const saved = await db.auth.admin.updateUserById(data.user.id, { password });
    if (saved.error) return refuse(400, saved.error.message);
    await endAllSessions(data.user.id);
    await db.auth.admin.signOut(proof).catch(() => {});
    return json({ ok: true });
  },

  "POST auth/change-password": async (request) => {
    const input = await body(request);
    const client = createClientFromRequest(request);
    await client.auth.changePassword({ userId: input.user_id, newPassword: String(input.new_password || "") });
    return json({ ok: true });
  },

  "POST auth/logout": async (request) => {
    const token = bearerOf(request);
    if (token) await (await cloudAdmin()).from("app_sessions").delete().eq("token_hash", await tokenHash(token));
    return json({ ok: true });
  },

  "GET entities/User/me": async (request) => json(await createClientFromRequest(request).auth.me()),
};

export async function handleAccountRequest(request, splat) {
  const path = String(splat || "").replace(/^\/+|\/+$/g, "");
  // The sign-in screens ask which methods exist: no second factor is configured on this app.
  if (request.method === "GET" && path.startsWith("public/login-info/")) return json({ auth_config: { mfa_policy: "none" } }, 200, { "cache-control": "public, max-age=300" });
  const route = ROUTES[`${request.method} ${path.replace(/^[^/]+\//, "")}`];
  if (!route) return refuse(404, "Not found");
  try {
    return await route(request);
  } catch (error) {
    const status = Number(error?.status) || 500;
    if (status >= 500) console.error("[auth]", error?.message);
    const headers = error?.retryAfter ? { "retry-after": String(error.retryAfter) } : undefined;
    return refuse(status, status >= 500 ? "Something went wrong. Please try again." : error.message, headers);
  }
}
