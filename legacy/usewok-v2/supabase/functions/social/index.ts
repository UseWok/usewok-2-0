// Per-user social accounts: each signed-in customer connects their own X, LinkedIn or Mastodon account
// and publishes their Brand Studio posts there. X/LinkedIn go through App User Connectors (gateway, per-user key);
// Mastodon has no connector, so each instance gets a public OAuth app registered on the fly (no keys needed).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { appUserReconnectRequired, authorizeAppUserOAuth, callAsAppUser, disconnectAppUser, exchangeAppUserOAuthCode } from '../_shared/appUserConnector.ts';
import { decryptConnectionKey, encryptConnectionKey } from '../_shared/connectionKeyCrypto.ts';
import { LINKEDIN_SCOPES, X_SCOPES } from '../_shared/appUserScopes.ts';
import { fetchPublic } from '../_shared/public-fetch.ts';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { dueCalendarItem } from '../_shared/calendar-due.ts';

const GATEWAY = 'https://connector-gateway.lovable.dev';
const NETWORKS = ['x', 'linkedin', 'mastodon'] as const;
type Net = typeof NETWORKS[number];
const SCOPES: Record<string, string[]> = { x: X_SCOPES, linkedin: LINKEDIN_SCOPES };
const CLIENT_ENV: Record<string, string> = { x: 'X_APP_USER_CONNECTOR_CLIENT_API_KEY', linkedin: 'LINKEDIN_APP_USER_CONNECTOR_CLIENT_API_KEY' };
const SECRET = (n: Net) => n === 'mastodon' ? 'SOCIAL_TOKEN_SECRET' : 'APP_USER_CONNECTION_KEY_SECRET';
const MASTODON_SCOPES = 'read:accounts write:statuses write:media';
const LIMIT: Record<Net, number> = { x: 280, linkedin: 3000, mastodon: 500 };

const Body = z.object({
  action: z.enum(['status', 'start', 'complete', 'disconnect', 'publish']),
  network: z.enum(NETWORKS).optional(),
  origin: z.string().url().max(200).optional(),
  code: z.string().min(1).max(2000).optional(),
  state: z.string().max(300).optional(),
  instance: z.string().max(253).optional(),
  item_id: z.string().uuid().optional(),
}).strict();

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const fail = (error: string, code: string, status = 400, details?: unknown) => json({ error, code, details }, status);
const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

const ALLOWED_ORIGIN = /^https:\/\/((www\.)?usewok\.com|[a-z0-9-]+\.lovable\.app|[a-z0-9-]+\.lovableproject\.com)$|^http:\/\/localhost:\d+$/;
const returnUrl = (origin: string, n: Net) => `${new URL(origin).origin}/oauth/social/${n}`;

// Mastodon instance: a plain public hostname that resolves only to public addresses.
const HOST = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const privateIp = (ip: string) => /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip) || /^(::1|f[cd]|fe80)/i.test(ip);
async function publicInstance(raw: string) {
  const host = String(raw || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^@?[^@]*@/, '').replace(/\/.*$/, '');
  if (!HOST.test(host)) return null;
  const ips: string[] = [];
  try { ips.push(...await Deno.resolveDns(host, 'A')); } catch { /* none */ }
  try { ips.push(...await Deno.resolveDns(host, 'AAAA')); } catch { /* none */ }
  if (!ips.length || ips.some(privateIp)) return null;
  return host;
}
const mfetch = (host: string, path: string, init: RequestInit = {}) => fetch(`https://${host}${path}`, { ...init, redirect: 'error', signal: AbortSignal.timeout(20000) });

function postText(body: string) { return String(body || '').replace(/^\s*#\s+[^\n]+(?:\r?\n|$)\s*/, '').trim(); }
// LinkedIn "little text": reserved characters are escaped, hashtags use the documented template.
function linkedinText(t: string) {
  const esc = (s: string) => s.replace(/[\\|{}@[\]()<>#*_~]/g, (c) => `\\${c}`);
  return t.split(/(#[\p{L}\p{N}_]+)/u).map((p) => /^#[\p{L}\p{N}_]+$/u.test(p) ? `{hashtag|\\#|${p.slice(1)}}` : esc(p)).join('');
}
const liVersion = () => { const d = new Date(); d.setUTCMonth(d.getUTCMonth() - 2); return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}`; };

async function providerError(res: Response, n: Net) {
  const text = await res.text().catch(() => '');
  console.error(`[social] ${n} ${res.status}: ${text.slice(0, 800)}`);
  return { status: res.status, details: text.slice(0, 600) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    let input: any = await req.json().catch(() => ({})), user: any = null;
    if (input?.tick === 'share') {
      // Cron: the first due written X post of a launched paid workspace goes out on the admin-connected UseWok X account.
      const denied = authenticateCronRequest(req); if (denied) return denied;
      const sdb = admin();
      // One due written post per run, on the UseWok media account of its calendar network (X, LinkedIn or Mastodon).
      const { data: admins } = await sdb.from('user_roles').select('user_id').eq('role', 'admin');
      const { data: houses } = await sdb.from('social_connections').select('user_id,network,updated_at').in('network', ['x', 'linkedin', 'mastodon']).eq('reconnect_required', false).in('user_id', (admins || []).map((r: any) => r.user_id)).order('updated_at', { ascending: false });
      const house: Record<string, string> = {}; for (const h of houses || []) if (!house[h.network]) house[h.network] = h.user_id;
      if (!Object.keys(house).length) return json({ ok: true, idle: true, reason: 'no_house_account' });
      const due: any = await dueCalendarItem(sdb, async (e: any) => e.kind === 'post' && Boolean(house[e.platform]) && e.item.status === 'ready' && (e.item.settings?.channel || 'x') === e.platform && !(await sdb.from('social_posts').select('id').eq('item_id', e.item.id).maybeSingle()).data);
      if (!due) return json({ ok: true, idle: true });
      user = { id: house[due.calendar_platform] }; input = { action: 'publish', network: due.calendar_platform, item_id: due.id };
      console.log('[social] house share', due.id, due.calendar_platform);
    } else {
      const auth = req.headers.get('Authorization') || '';
      const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
      user = (await userClient.auth.getUser()).data.user;
      if (!user) return fail('Sign in required', 'auth_required', 401);
    }
    const parsed = Body.safeParse(input);
    if (!parsed.success) return fail('Invalid request', 'invalid_request', 400, parsed.error.flatten().fieldErrors);
    const b = parsed.data, db = admin();
    const n = b.network as Net | undefined;

    const row = async (net: Net) => (await db.from('social_connections').select('*').eq('user_id', user.id).eq('network', net).maybeSingle()).data;
    const save = async (net: Net, key: string, extra: Record<string, unknown>) => {
      const { error } = await db.from('social_connections').upsert({ user_id: user.id, network: net, key_ciphertext: await encryptConnectionKey(key, SECRET(net)), reconnect_required: false, updated_at: new Date().toISOString(), ...extra }, { onConflict: 'user_id,network' });
      if (error) throw error;
    };

    if (b.action === 'status') {
      const { data: rows } = await db.from('social_connections').select('network, handle, display_name, instance, reconnect_required').eq('user_id', user.id);
      const posts = b.item_id ? (await db.from('social_posts').select('network, url, posted_at').eq('user_id', user.id).eq('item_id', b.item_id)).data || [] : [];
      return json({
        networks: NETWORKS.map((net) => {
          const r = (rows || []).find((x) => x.network === net);
          return { network: net, available: net === 'mastodon' || Boolean(Deno.env.get(CLIENT_ENV[net])), connected: Boolean(r) && !r!.reconnect_required, reconnect: Boolean(r?.reconnect_required), handle: r?.handle || null, name: r?.display_name || null, instance: r?.instance || null };
        }),
        posts,
      });
    }

    if (!n) return fail('Choose a network', 'network_required');

    if (b.action === 'start') {
      if (!b.origin || !ALLOWED_ORIGIN.test(new URL(b.origin).origin)) return fail('Unknown app address', 'bad_origin');
      const ret = returnUrl(b.origin, n);
      if (n === 'mastodon') {
        const host = await publicInstance(b.instance || 'mastodon.social');
        if (!host) return fail('This Mastodon server address is not valid.', 'bad_instance');
        let { data: app } = await db.from('social_mastodon_apps').select('client_id').eq('instance', host).eq('redirect_uri', ret).maybeSingle();
        if (!app) {
          const r = await mfetch(host, '/api/v1/apps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_name: 'UseWok', redirect_uris: ret, scopes: MASTODON_SCOPES, website: 'https://usewok.com' }) });
          if (!r.ok) { const e = await providerError(r, n); return fail('This Mastodon server refused the connection.', 'provider_error', 502, e); }
          const a = await r.json();
          if (!a.client_id || !a.client_secret) return fail('This Mastodon server refused the connection.', 'provider_error', 502);
          await db.from('social_mastodon_apps').upsert({ instance: host, redirect_uri: ret, client_id: a.client_id, client_secret: a.client_secret }, { onConflict: 'instance,redirect_uri' });
          app = { client_id: a.client_id };
        }
        const u = new URL(`https://${host}/oauth/authorize`);
        u.search = new URLSearchParams({ client_id: app.client_id, redirect_uri: ret, response_type: 'code', scope: MASTODON_SCOPES, state: host, force_login: 'false' }).toString();
        return json({ authorizationUrl: u.toString() });
      }
      const clientKey = Deno.env.get(CLIENT_ENV[n]);
      if (!clientKey) return fail(`${n === 'x' ? 'X' : 'LinkedIn'} connection is not set up yet on UseWok.`, 'network_unavailable', 503);
      const { authorizationUrl } = await authorizeAppUserOAuth({ gatewayBaseUrl: GATEWAY, connectorId: n, appUserId: user.id, clientAPIKey: clientKey, returnUrl: ret, credentialsConfiguration: { scopes: SCOPES[n] } });
      return json({ authorizationUrl });
    }

    if (b.action === 'complete') {
      if (!b.code) return fail('Missing code', 'code_required');
      if (n === 'mastodon') {
        const host = await publicInstance(b.state || '');
        if (!host || !b.origin || !ALLOWED_ORIGIN.test(new URL(b.origin).origin)) return fail('Connection could not be finished.', 'bad_state');
        const ret = returnUrl(b.origin, n);
        const { data: app } = await db.from('social_mastodon_apps').select('client_id, client_secret').eq('instance', host).eq('redirect_uri', ret).maybeSingle();
        if (!app) return fail('Connection could not be finished.', 'bad_state');
        const t = await mfetch(host, '/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ grant_type: 'authorization_code', code: b.code, client_id: app.client_id, client_secret: app.client_secret, redirect_uri: ret, scope: MASTODON_SCOPES }) });
        if (!t.ok) { const e = await providerError(t, n); return fail('Mastodon did not accept the connection.', 'provider_error', 502, e); }
        const token = (await t.json()).access_token as string;
        const me = await mfetch(host, '/api/v1/accounts/verify_credentials', { headers: { Authorization: `Bearer ${token}` } });
        const acct = me.ok ? await me.json() : {};
        await save(n, token, { handle: acct.acct ? `@${acct.acct}@${host}` : null, display_name: acct.display_name || null, instance: host, account_ref: acct.id || null });
        return json({ ok: true });
      }
      const { connectionAPIKey, connectorId } = await exchangeAppUserOAuthCode(GATEWAY, b.code);
      if (connectorId !== n) return fail('The connection returned the wrong network.', 'connector_mismatch');
      let handle: string | null = null, name: string | null = null, ref: string | null = null;
      if (n === 'x') {
        const r = await callAsAppUser({ gatewayBaseUrl: GATEWAY, connectionAPIKey, connectorId: n, path: '/users/me?user.fields=name,username', requiredScopes: SCOPES[n] });
        if (r.ok) { const d = (await r.json()).data || {}; handle = d.username ? `@${d.username}` : null; name = d.name || null; ref = d.id || null; } else await providerError(r, n);
      } else {
        const r = await callAsAppUser({ gatewayBaseUrl: GATEWAY, connectionAPIKey, connectorId: n, path: '/v2/userinfo', requiredScopes: SCOPES[n] });
        if (r.ok) { const d = await r.json(); name = d.name || null; handle = d.name || null; ref = d.sub || null; } else await providerError(r, n);
      }
      await save(n, connectionAPIKey, { handle, display_name: name, account_ref: ref, instance: null });
      return json({ ok: true });
    }

    const conn = await row(n);

    if (b.action === 'disconnect') {
      if (!conn) return json({ ok: true });
      const key = await decryptConnectionKey(conn.key_ciphertext, SECRET(n)).catch(() => null);
      if (key && n !== 'mastodon') { try { await disconnectAppUser({ gatewayBaseUrl: GATEWAY, connectionAPIKey: key, connectorId: n }); } catch (e) { console.error('[social] gateway disconnect', String(e)); } }
      if (key && n === 'mastodon' && conn.instance) {
        const app = (await db.from('social_mastodon_apps').select('client_id, client_secret').eq('instance', conn.instance).limit(1).maybeSingle()).data;
        if (app) await mfetch(conn.instance, '/oauth/revoke', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: app.client_id, client_secret: app.client_secret, token: key }) }).catch(() => null);
      }
      await db.from('social_connections').delete().eq('user_id', user.id).eq('network', n);
      return json({ ok: true });
    }

    // publish
    if (!b.item_id) return fail('Choose a post', 'item_required');
    const { data: item } = await db.from('brand_studio_items').select('id, user_id, kind, title, body, seo').eq('id', b.item_id).maybeSingle();
    if (!item) return fail('Post not found', 'not_found', 404);
    // House account: posts go out only on the UseWok media account connected by an admin; clients never publish posts.
    const { data: isAdmin } = await db.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!isAdmin) return fail('Posts are shared by the UseWok media account on their scheduled day.', 'house_account_only', 403);
    if (item.kind !== 'post') return fail('Only posts are shared on social networks.', 'not_a_post');
    const already = (await db.from('social_posts').select('url').eq('item_id', item.id).eq('network', n).maybeSingle()).data;
    if (already) return json({ ok: true, url: already.url, already: true });
    if (!conn || conn.reconnect_required) return json({ connected: false, reconnectRequired: Boolean(conn?.reconnect_required) }, 409);
    const text = postText(item.body);
    if (!text) return fail('This post is empty.', 'empty');
    if ([...text].length > LIMIT[n]) return fail(`This post has ${[...text].length} characters; ${n === 'x' ? 'X' : n === 'linkedin' ? 'LinkedIn' : 'Mastodon'} allows ${LIMIT[n]}. Shorten it, then publish.`, 'too_long');
    const key = await decryptConnectionKey(conn.key_ciphertext, SECRET(n));
    // Image: the post's own featured image, fetched as public data.
    let image: { bytes: Uint8Array; type: string } | null = null;
    const imgUrl = (item.seo as Record<string, unknown> | null)?.image;
    if (typeof imgUrl === 'string' && /^https:\/\//.test(imgUrl)) {
      const r = await fetchPublic(imgUrl, { timeoutMs: 15000, maxBytes: 5_000_000, accept: 'image/*' }).catch(() => null);
      const type = r?.headers.get('content-type')?.split(';')[0] || '';
      if (r?.ok && /^image\/(png|jpe?g|webp|gif)$/.test(type)) image = { bytes: r.bytes, type };
    }
    let url: string | null = null, remote: string | null = null, imageSkipped = false;
    const gw = (path: string, init: RequestInit) => callAsAppUser({ gatewayBaseUrl: GATEWAY, connectionAPIKey: key, connectorId: n, path, init, requiredScopes: SCOPES[n] });
    const reconnect = async () => { await db.from('social_connections').update({ reconnect_required: true }).eq('id', conn.id); return json({ connected: false, reconnectRequired: true }, 409); };

    if (n === 'x') {
      let mediaId: string | null = null;
      if (image) {
        const fd = new FormData();
        fd.append('media', new Blob([image.bytes], { type: image.type }), 'image');
        fd.append('media_category', 'tweet_image');
        fd.append('media_type', image.type);
        const m = await gw('/media/upload', { method: 'POST', body: fd });
        if (await appUserReconnectRequired(m)) return reconnect();
        if (m.ok) mediaId = (await m.json()).data?.id || null; else { await providerError(m, n); imageSkipped = true; }
      }
      const r = await gw('/tweets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, ...(mediaId ? { media: { media_ids: [mediaId] } } : {}) }) });
      if (await appUserReconnectRequired(r)) return reconnect();
      if (!r.ok) { const e = await providerError(r, n); return fail('X refused the post.', 'provider_error', r.status >= 500 ? 502 : r.status, e); }
      remote = (await r.json()).data?.id || null;
      url = remote ? `https://x.com/${String(conn.handle || '').replace(/^@/, '') || 'i'}/status/${remote}` : null;
    } else if (n === 'linkedin') {
      const author = `urn:li:person:${conn.account_ref}`;
      if (!conn.account_ref) return reconnect();
      const H = { 'Content-Type': 'application/json', 'LinkedIn-Version': liVersion(), 'X-Restli-Protocol-Version': '2.0.0' };
      let imageUrn: string | null = null;
      if (image) {
        const i = await gw('/rest/images?action=initializeUpload', { method: 'POST', headers: H, body: JSON.stringify({ initializeUploadRequest: { owner: author } }) });
        if (await appUserReconnectRequired(i)) return reconnect();
        if (i.ok) {
          const v = (await i.json()).value || {};
          const up = v.uploadUrl ? await fetch(v.uploadUrl, { method: 'PUT', headers: { 'Content-Type': image.type }, body: image.bytes }).catch(() => null) : null;
          if (up?.ok) imageUrn = v.image; else { if (up) await providerError(up, n); imageSkipped = true; }
        } else { await providerError(i, n); imageSkipped = true; }
      }
      const r = await gw('/rest/posts', { method: 'POST', headers: H, body: JSON.stringify({ author, commentary: linkedinText(text), visibility: 'PUBLIC', distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] }, lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false, ...(imageUrn ? { content: { media: { id: imageUrn, altText: item.title || '' } } } : {}) }) });
      if (await appUserReconnectRequired(r)) return reconnect();
      if (!r.ok) { const e = await providerError(r, n); return fail('LinkedIn refused the post.', 'provider_error', r.status >= 500 ? 502 : r.status, e); }
      remote = r.headers.get('x-restli-id') || r.headers.get('x-linkedin-id');
      url = remote ? `https://www.linkedin.com/feed/update/${remote}/` : null;
    } else {
      const host = conn.instance!;
      const A = { Authorization: `Bearer ${key}` };
      let mediaId: string | null = null;
      if (image) {
        const fd = new FormData();
        fd.append('file', new Blob([image.bytes], { type: image.type }), 'image');
        if (item.title) fd.append('description', String(item.title).slice(0, 1400));
        const m = await mfetch(host, '/api/v2/media', { method: 'POST', headers: A, body: fd });
        if (m.ok) mediaId = (await m.json()).id || null; else { await providerError(m, n); imageSkipped = true; }
      }
      const r = await mfetch(host, '/api/v1/statuses', { method: 'POST', headers: { ...A, 'Content-Type': 'application/json', 'Idempotency-Key': item.id }, body: JSON.stringify({ status: text, visibility: 'public', ...(mediaId ? { media_ids: [mediaId] } : {}) }) });
      if (r.status === 401) return reconnect();
      if (!r.ok) { const e = await providerError(r, n); return fail('Mastodon refused the post.', 'provider_error', r.status >= 500 ? 502 : r.status, e); }
      const s = await r.json(); remote = s.id || null; url = s.url || null;
    }
    await db.from('social_posts').insert({ user_id: item.user_id, item_id: item.id, network: n, url, remote_id: remote });
    // The post is now live: the list shows Published with its arrow and the editor's Share becomes View (first network's link).
    const now = new Date().toISOString();
    const { data: live } = await db.from('brand_studio_items').update({ status: 'published', ...(url ? { public_url: url } : {}), published_at: now, updated_at: now })
      .eq('id', item.id).or(url ? 'public_url.is.null,status.neq.published' : 'status.neq.published').select('*').maybeSingle();
    const current = live || (await db.from('brand_studio_items').select('*').eq('id', item.id).maybeSingle()).data;
    return json({ ok: true, url, imageSkipped, item: current });
  } catch (e) {
    console.error('[social] failed', e instanceof Error ? e.message : String(e));
    return fail(e instanceof Error ? e.message : 'Something went wrong', 'internal', 500);
  }
});
