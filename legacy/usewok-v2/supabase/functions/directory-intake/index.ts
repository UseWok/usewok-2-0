// Directory intake: the simplest possible API for saving a client's live directory listings.
// One private key per paid workspace (uwd_…, only its SHA-256 is stored). Any assistant can call it:
//   GET  …/directory-intake?key=uwd_…&url=<live listing URL>&name=<directory name>
//   POST …/directory-intake  {"key":"uwd_…","listings":[{"url":"…","name":"…"}]}   (or Authorization: Bearer uwd_…)
// GET with only the key returns the client's current directory list, so the caller can check its work.
// Admins create/replace a key with their session: POST {"action":"create_key","order_id":"…"}.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';

const headers = { ...corsHeaders, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body, null, 2), { status, headers });
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
const sha256 = async (v: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

/** Public http(s) URL without credentials or local hosts; a bare domain gets https://. */
export function publicUrl(raw: unknown): URL | null {
  const s = String(raw ?? '').trim().replace(/^<|>$/g, '');
  if (!s || s.length > 2000) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return null;
    const h = u.hostname.toLowerCase();
    if (!h.includes('.') || h === 'localhost' || h.endsWith('.local') || /^(\d+\.){3}\d+$/.test(h) || h.includes(':')) return null;
    return u;
  } catch { return null; }
}

const Listing = z.object({ url: z.string().min(3).max(2000), name: z.string().trim().max(120).optional(), site: z.string().max(2000).optional(), status: z.string().max(20).optional() });
const Admin = z.object({ action: z.enum(['create_key', 'status']), order_id: z.string().uuid() });

const USAGE = {
  how_to_save_one: 'GET this same address with &url=<the live listing page>&name=<directory name>',
  how_to_save_many: 'POST JSON {"key":"<key>","listings":[{"url":"<live listing page>","name":"<directory name>"}]} (max 50)',
  optional: 'status=submitted when the listing is sent but not online yet; site=<directory homepage> when the listing is on another domain',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (!['GET', 'POST'].includes(req.method)) return json({ ok: false, error: 'Use GET or POST.' }, 405);
  const backend = Deno.env.get('SUPABASE_URL'), serverKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!backend || !serverKey) return json({ ok: false, error: 'Directory API unavailable.' }, 503);
  const db = createClient(backend, serverKey, { auth: { persistSession: false } });
  const q = new URL(req.url).searchParams;
  let body: any = null;
  if (req.method === 'POST') { const text = await req.text(); try { body = text ? JSON.parse(text) : {}; } catch { body = Object.fromEntries(new URLSearchParams(text)); } }
  const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const key = String(q.get('key') || body?.key || req.headers.get('x-api-key') || (bearer.startsWith('uwd_') ? bearer : '')).trim();

  // Admin: create or replace a workspace key (shown once), or read whether one exists.
  if (!key && body?.action) {
    if (!bearer) return json({ ok: false, error: 'Sign in to continue.' }, 401);
    const { data: who } = await db.auth.getUser(bearer);
    if (!who?.user) return json({ ok: false, error: 'Your session expired.' }, 401);
    const { data: isAdmin } = await db.rpc('has_role', { _user_id: who.user.id, _role: 'admin' });
    if (!isAdmin) return json({ ok: false, error: 'Administrator access required.' }, 403);
    const a = Admin.safeParse(body);
    if (!a.success) return json({ ok: false, error: 'Invalid request.' }, 400);
    const { data: order } = await db.from('orders').select('id,status,archived_at').eq('id', a.data.order_id).maybeSingle();
    if (!order || order.status !== 'paid' || order.archived_at) return json({ ok: false, error: 'Choose an active paid workspace.' }, 404);
    if (a.data.action === 'status') {
      const { data } = await db.from('directory_intake_keys').select('key_prefix,created_at,last_used_at').eq('order_id', order.id).maybeSingle();
      return json({ ok: true, key: data ? { prefix: data.key_prefix, created_at: data.created_at, last_used_at: data.last_used_at } : null });
    }
    const secret = `uwd_${hex(crypto.getRandomValues(new Uint8Array(24)))}`;
    const { error } = await db.from('directory_intake_keys').upsert({ order_id: order.id, key_prefix: secret.slice(0, 16), key_hash: await sha256(secret), created_by: who.user.id, created_at: new Date().toISOString(), last_used_at: null }, { onConflict: 'order_id' });
    if (error) return json({ ok: false, error: 'The key could not be created.' }, 500);
    await db.from('audit_logs').insert({ actor_id: who.user.id, actor_type: 'admin', action: 'directory_intake.key_created', entity_type: 'order', entity_id: order.id }).then(() => null, () => null);
    return json({ ok: true, key: secret });
  }

  if (!/^uwd_[0-9a-f]{48}$/.test(key)) return json({ ok: false, error: 'Missing or invalid key. Add ?key=uwd_… to the address.', usage: USAGE }, 401);
  const { data: row } = await db.from('directory_intake_keys').select('id,order_id,key_hash').eq('key_prefix', key.slice(0, 16)).maybeSingle();
  if (!row || !same(await sha256(key), row.key_hash)) return json({ ok: false, error: 'Unknown key. Ask for a new link.' }, 401);
  const { data: order } = await db.from('orders').select('id,status,archived_at,organizations(name)').eq('id', row.order_id).maybeSingle();
  if (!order || order.status !== 'paid' || order.archived_at) return json({ ok: false, error: 'This workspace is not active.' }, 403);
  await db.from('directory_intake_keys').update({ last_used_at: new Date().toISOString() }).eq('id', row.id);
  const client = (order as any).organizations?.name || 'this client';

  const raw: unknown[] = Array.isArray(body?.listings) ? body.listings : body?.url ? [body] : q.getAll('url').map((url) => ({ url, name: q.get('name') || undefined, site: q.get('site') || undefined, status: q.get('status') || undefined }));
  if (!raw.length) {
    const { data } = await db.from('order_delivery_items').select('title,status,proof_url,resource_snapshot').eq('order_id', order.id).neq('status', 'cancelled').order('sort_order').limit(500);
    const list = (data || []).filter((r: any) => (r.resource_snapshot?.feature_type || r.resource_snapshot?.type) === 'directory').map((r: any) => ({ name: r.title, status: r.status, listing_url: r.proof_url || null }));
    return json({ ok: true, client, directories: list, usage: USAGE });
  }
  if (raw.length > 50) return json({ ok: false, error: 'Send at most 50 listings per call.' }, 400);

  const saved: any[] = [], errors: any[] = [];
  for (const [index, item] of raw.entries()) {
    const p = Listing.safeParse(item);
    const listing = p.success ? publicUrl(p.data.url) : null;
    if (!p.success || !listing) { errors.push({ index, url: (item as any)?.url ?? null, error: 'A public http(s) listing URL is required.' }); continue; }
    const site = (p.data.site && publicUrl(p.data.site)) || new URL(listing.origin);
    const name = (p.data.name || '').trim() || site.hostname.replace(/^www\./, '');
    const status = /^(submitted|pending|sent|review)/i.test(p.data.status || '') ? 'submitted' : 'delivered';
    const { data, error } = await db.rpc('record_intake_directory', { _order_id: order.id, _name: name, _website_url: site.origin, _listing_url: listing.href, _status: status });
    if (error) errors.push({ index, url: listing.href, error: error.message }); else saved.push(data);
  }
  const ok = saved.length > 0;
  return json({ ok, client, saved, ...(errors.length ? { errors } : {}), message: ok ? `Saved ${saved.length} director${saved.length === 1 ? 'y' : 'ies'} for ${client}.` : 'Nothing was saved.' }, ok ? 200 : 400);
});
