// OAuth 2.0 for the one-click integrations. Each provider app is owned by UseWok: its client id and secret are
// app secrets named <KEY>_CLIENT_ID / <KEY>_CLIENT_SECRET. Redirect URI to register in each developer console:
// Use callbackFor(provider); LinkedIn requires the public-routes path.
import { secrets } from "base44:runtime";

import { integrationOrigin, callbackFor } from '@/lib/integration-origin';
export const APP_URL = integrationOrigin;
export const redirectUri = id => callbackFor(id);

const GOOGLE = {
  key: "GOOGLE",
  auth: "https://accounts.google.com/o/oauth2/v2/auth",
  token: "https://oauth2.googleapis.com/token",
  extra: { access_type: "offline", prompt: "consent", include_granted_scopes: "true" },
  async profile(t) {
    const j = await getJson("https://openidconnect.googleapis.com/v1/userinfo", t);
    return { account: j.email || j.name || "Google account", info: { email: j.email, name: j.name, picture: j.picture } };
  },
};
const META = {
  key: "META",
  auth: "https://www.facebook.com/v21.0/dialog/oauth",
  token: "https://graph.facebook.com/v21.0/oauth/access_token",
  sep: ",",
  async profile(t) {
    const me = await getJson("https://graph.facebook.com/v21.0/me?fields=id,name", t);
    const pages = await getJson("https://graph.facebook.com/v21.0/me/accounts?fields=id,name,instagram_business_account{id,username}&limit=50", t).catch(() => ({ data: [] }));
    const list = (pages.data || []).map((p) => ({ id: p.id, name: p.name, instagram: p.instagram_business_account || null }));
    return { account: me.name || "Meta account", info: { id: me.id, name: me.name, pages: list } };
  },
};

export const PROVIDERS = {
  gsc: { ...GOOGLE, scope: "openid email profile https://www.googleapis.com/auth/webmasters.readonly" },
  ga4: { ...GOOGLE, scope: "openid email profile https://www.googleapis.com/auth/analytics.readonly" },
  facebook: { ...META, scope: "public_profile,pages_show_list,pages_read_engagement,pages_manage_posts,read_insights" },
  instagram: { ...META, scope: "public_profile,pages_show_list,business_management,instagram_basic,instagram_content_publish,instagram_manage_insights,instagram_manage_comments" },
  linkedin: {
    key: "LINKEDIN",
    auth: "https://www.linkedin.com/oauth/v2/authorization",
    token: "https://www.linkedin.com/oauth/v2/accessToken",
    scope: "openid profile email w_member_social",
    async profile(t) {
      const j = await getJson("https://api.linkedin.com/v2/userinfo", t);
      return { account: j.name || j.email || "LinkedIn member", info: { sub: j.sub, name: j.name, email: j.email, picture: j.picture } };
    },
  },
  x: {
    key: "X",
    auth: "https://twitter.com/i/oauth2/authorize",
    token: "https://api.twitter.com/2/oauth2/token",
    scope: "tweet.read tweet.write users.read like.read like.write offline.access",
    pkce: true,
    basic: true,
    async profile(t) {
      const j = await getJson("https://api.twitter.com/2/users/me?user.fields=public_metrics,profile_image_url,name", t);
      const u = j.data || {};
      return { account: u.username ? `@${u.username}` : "X account", info: { id: u.id, username: u.username, name: u.name, metrics: u.public_metrics } };
    },
  },
  pinterest: {
    key: "PINTEREST",
    auth: "https://www.pinterest.com/oauth/",
    token: "https://api.pinterest.com/v5/oauth/token",
    scope: "user_accounts:read,boards:read,boards:write,pins:read,pins:write",
    basic: true,
    async profile(t) {
      const j = await getJson("https://api.pinterest.com/v5/user_account", t);
      return { account: j.username ? `@${j.username}` : "Pinterest account", info: { username: j.username, type: j.account_type, followers: j.follower_count } };
    },
  },
  tiktok: {
    key: "TIKTOK",
    auth: "https://www.tiktok.com/v2/auth/authorize/",
    token: "https://open.tiktokapis.com/v2/oauth/token/",
    scope: "user.info.basic,user.info.stats,video.list,video.upload,video.publish",
    clientParam: "client_key",
    pkce: true,
    async profile(t) {
      const j = await getJson("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url,follower_count,video_count", t);
      const u = j.data?.user || {};
      return { account: u.display_name || "TikTok account", info: u };
    },
  },
};

export function credentials(p) {
  const id = secrets.get(`${p.key}_CLIENT_ID`), secret = secrets.get(`${p.key}_CLIENT_SECRET`);
  if (p.key === 'PINTEREST' && !/^\d+$/.test(id?.trim() || '')) return null;
  return id && secret ? { id:id.trim(), secret:secret.trim() } : null;
}

async function getJson(url, token) {
  const r = await fetch(url, { headers: { authorization: `Bearer ${token}`, "user-agent": "UseWok" }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`Profile request failed (${r.status})`);
  return r.json();
}

const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
export const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));

export async function authorizeUrl(id, p, cred, state, verifier) {
  const q = new URLSearchParams({
    [p.clientParam || "client_id"]: cred.id,
    redirect_uri: redirectUri(id),
    response_type: "code",
    scope: p.scope,
    state,
    ...(p.extra || {}),
  });
  if (p.pkce) {
    q.set("code_challenge", b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
    q.set("code_challenge_method", "S256");
  }
  return `${p.auth}?${q}`;
}

async function tokenRequest(p, cred, params) {
  const body = new URLSearchParams(params);
  const headers = { "content-type": "application/x-www-form-urlencoded", accept: "application/json" };
  if (p.basic) headers.authorization = "Basic " + btoa(`${cred.id}:${cred.secret}`);
  else {
    body.set(p.clientParam || "client_id", cred.id);
    body.set("client_secret", cred.secret);
  }
  const r = await fetch(p.token, { method: "POST", headers, body, signal: AbortSignal.timeout(12000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.error_description || j.error?.message || j.message || `Token request failed (${r.status})`);
  return {
    access_token: j.access_token,
    refresh_token: j.refresh_token || params.refresh_token || null,
    expires_at: j.expires_in ? Date.now() + Number(j.expires_in) * 1000 : null,
    scope: j.scope || p.scope,
  };
}

export function exchangeCode(id, p, cred, code, verifier, originalUri) {
  const params = { grant_type: "authorization_code", code, redirect_uri: originalUri || redirectUri(id) };
  if (p.pkce) params.code_verifier = verifier;
  return tokenRequest(p, cred, params);
}

// A valid access token for a stored connection, refreshed and saved when it is about to expire.
export async function accessToken(db, row) {
  const p = PROVIDERS[row.provider], cred = p && credentials(p);
  const tok = JSON.parse(row.secret || "{}");
  if (!tok.expires_at || tok.expires_at - Date.now() > 120000 || !tok.refresh_token || !cred) return tok.access_token;
  const next = await tokenRequest(p, cred, { grant_type: "refresh_token", refresh_token: tok.refresh_token });
  await db.update(row.id, { secret: JSON.stringify(next) });
  return next.access_token;
}