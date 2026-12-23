// The account and data client the app's code imports, on Lovable Cloud.
// In the browser it keeps the app's session token and calls the app's own server; on the server,
// `createClientFromRequest` (src/cloud/server-client.js) acts as the caller of the request.
export { createClientFromRequest } from "./server-client";

const TOKEN = "base44_access_token";
const APP = import.meta.env.VITE_BASE44_APP_ID;
const PENDING = "uw.oauth.pending";
const DESTINATION = "uw.oauth.to";

function storage(name) {
  try { return globalThis[name] || null; } catch { return null; }
}

export function getAccessToken() {
  try { return storage("localStorage")?.getItem(TOKEN) || null; } catch { return null; }
}

function setToken(token) {
  const store = storage("localStorage");
  if (!store) return;
  try {
    if (token) { store.setItem(TOKEN, token); store.setItem("token", token); }
    else { store.removeItem(TOKEN); store.removeItem("token"); }
  } catch { /* storage unavailable */ }
}

async function request(path, { method = "POST", body, token, form } = {}) {
  const headers = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(path, { method, headers, cache: "no-store", body: form || (body === undefined ? undefined : JSON.stringify(body)) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = result.error?.message || (typeof result.error === "string" ? result.error : "") || result.detail || result.message || "Something went wrong. Try again.";
    throw Object.assign(new Error(message), { status: response.status, data: result });
  }
  return result;
}

// Only a path on this site is ever a destination.
function ownPath(value, fallback = "/workspace") {
  try {
    const url = new URL(String(value || ""), window.location.origin);
    const path = url.pathname + url.search;
    if (url.origin !== window.location.origin || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return fallback;
    return path;
  } catch { return fallback; }
}

// Turns the Cloud sign-in Google just returned into the app's session, then opens the requested page.
async function adopt(cloudToken) {
  const result = await request(`/api/apps/${APP}/auth/exchange`, { body: { access_token: cloudToken } });
  setToken(result.access_token);
  const session = storage("sessionStorage");
  const to = ownPath(session?.getItem(DESTINATION));
  session?.removeItem(DESTINATION);
  session?.removeItem(PENDING);
  // the Cloud sign-in was only the proof: the app's own session is the one that stays
  import("@/integrations/supabase/client").then(({ supabase }) => supabase.auth.signOut({ scope: "local" })).catch(() => {});
  window.location.replace(to);
}

async function loginWithProvider(provider, returnTo) {
  if (provider !== "google") throw new Error("This sign-in method is not available.");
  const [{ lovable }, { supabase }] = await Promise.all([import("@/integrations/lovable/index"), import("@/integrations/supabase/client")]);
  const session = storage("sessionStorage");
  session?.setItem(DESTINATION, ownPath(returnTo));
  session?.setItem(PENDING, "1");
  // a sign-in left in this browser by another Google account is never reused
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth/callback` });
  if (result.error) { session?.removeItem(PENDING); throw result.error; }
  if (result.redirected) return new Promise(() => {}); // the browser is leaving for Google
  const { data } = await supabase.auth.getSession();
  if (!data.session?.access_token) { session?.removeItem(PENDING); throw new Error("Google sign-in failed. No session was created."); }
  await adopt(data.session.access_token);
}

// On /auth/callback: Google sent the visitor back with the Cloud sign-in in the address.
export async function completeProviderSignIn() {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(window.location.search);
  const refused = hash.get("error_description") || query.get("error_description");
  if (refused) throw new Error(refused);
  const direct = hash.get("access_token");
  if (direct) {
    window.history.replaceState(null, "", window.location.pathname);
    return adopt(direct);
  }
  const { supabase } = await import("@/integrations/supabase/client");
  const token = await new Promise((resolve) => {
    let done = false;
    const finish = (value) => { if (done || !value) return; done = true; listener.data.subscription.unsubscribe(); clearTimeout(timer); resolve(value); };
    const listener = supabase.auth.onAuthStateChange((_event, current) => finish(current?.access_token));
    const timer = setTimeout(() => { done = true; listener.data.subscription.unsubscribe(); resolve(null); }, 10000);
    supabase.auth.getSession().then(({ data }) => finish(data.session?.access_token));
  });
  if (!token) throw new Error("Google sign-in failed. No session was created.");
  return adopt(token);
}

function records(tokenOf) {
  const call = (entity, op, args) => request("/api/cloud/entities", { body: { entity, op, args }, token: tokenOf() }).then((r) => r.result);
  return new Proxy({}, {
    get: (cache, entity) => (typeof entity !== "string" ? undefined : (cache[entity] ||= {
      list: (...args) => call(entity, "list", args),
      filter: (...args) => call(entity, "filter", args),
      get: (id) => call(entity, "get", [id]),
      count: (query) => call(entity, "count", [query]),
      create: (data) => call(entity, "create", [data]),
      update: (id, data) => call(entity, "update", [id, data]),
      delete: (id) => call(entity, "delete", [id]),
      // No live channel: pages re-check when they come back into view.
      subscribe: () => () => {},
    })),
  });
}

export function createClient(options = {}) {
  const tokenOf = () => options.token || getAccessToken();
  const auth = (path, body, token) => request(`/api/apps/${APP}/auth/${path}`, { body, token });
  return {
    auth: {
      hasToken: () => !!tokenOf(),
      setToken,
      me: () => request(`/api/apps/${APP}/entities/User/me`, { method: "GET", token: tokenOf() }),
      getUser: () => request(`/api/apps/${APP}/entities/User/me`, { method: "GET", token: tokenOf() }),
      logout: (redirectUrl) => {
        const token = tokenOf();
        setToken(null);
        const leave = () => { if (redirectUrl !== false && typeof window !== "undefined") window.location.href = typeof redirectUrl === "string" ? redirectUrl : "/"; };
        return (token ? auth("logout", {}, token).catch(() => {}) : Promise.resolve()).then(leave);
      },
      redirectToLogin: (from) => { window.location.href = `/login?returnTo=${encodeURIComponent(ownPath(from, "/"))}`; },
      loginWithProvider,
      loginViaEmailPassword: async (email, password) => { const result = await auth("login", { email, password }); setToken(result.access_token); return result; },
      register: ({ email, password }) => auth("register", { email, password }),
      resendOtp: (email) => auth("resend-otp", { email }),
      verifyOtp: ({ email, otpCode }) => auth("verify-otp", { email, otp_code: otpCode }),
      resetPasswordRequest: (email) => auth("reset-password-request", { email }),
      resetPassword: ({ resetToken, newPassword }) => auth("reset-password", { reset_token: resetToken, new_password: newPassword }),
      changePassword: ({ userId, newPassword }) => auth("change-password", { user_id: userId, new_password: newPassword }, tokenOf()),
    },
    entities: records(tokenOf),
    integrations: {
      Core: {
        UploadPublicFile: ({ file }) => {
          const form = new FormData();
          form.append("file", file);
          return request("/api/cloud/upload", { form, token: tokenOf() });
        },
      },
    },
    // No connected assistants on this app: the consent screen has nothing to approve.
    mcp: {
      getConsentInfo: async () => { throw new Error("This connection is not available."); },
      respondToConsent: async () => { throw new Error("This connection is not available."); },
    },
  };
}
