// Directory engine (admin cockpit → Directory engine). Research every paid client first, then run only the
// directories an admin turned green, one Browserbase session at a time on the master profile.
// Auth: admin session for every action; the scheduler (cron secret) may only call "tick".
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.24.2';
import { completeInference } from '../_shared/cheaper-inference.ts';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { DIRECTORY_PROMPTS } from '../_shared/directory-prompts.js';
import { directoryLogin } from '../_shared/directory-credentials.js';
import { checkInbox, findMail } from '../_shared/imap-mail.ts';
import { ENGINE_MODEL, MANUAL_NAMES, MAX_CONCURRENT_SESSIONS, REASONING, fitDescription, inventoryReport, launchGate, listingFacts, validSocial, SOCIAL_KEYS } from '../_shared/directory-engine.js';
import { advanceInventory } from './inventory.ts';
import { liveUrl, releaseSession, runChunk } from './engine.ts';
import { masterProfileBusy } from '../_shared/browserbase.ts';

// Catalog names (delivery_resources) → owner prompt names and credential keys.
const PROMPT_NAME: Record<string, string> = { 'HUNT0': 'Hunt0', 'Slashdot': 'Slashdot (annuaire logiciel)', 'What Launched Today': 'WhatLaunched' };
const LOGIN_KEY: Record<string, string> = { 'AppRater': 'APPRAISER', 'Indie Hacker': 'INDIEHACKERS', 'What Launched Today': 'WHATLAUNCHEDTODAY', 'WhatLaunched': 'WHATLAUNCHEDTODAY' };
const loginKey = (name: string) => LOGIN_KEY[name] || name.toUpperCase().replace(/[^A-Z0-9]/g, '');
/** The owner texts exactly as saved, one labelled block per stored field. */
function ownerTask(name: string) {
  const c: any = (DIRECTORY_PROMPTS as any)[PROMPT_NAME[name] || name];
  if (!c) return null;
  return [['PROMPT', c.prompt_template], ['LOGIN INSTRUCTIONS', c.login_instructions], ['CATEGORY RULES', c.category_rules], ['WORKFLOW NOTES', c.workflow_notes]]
    .filter(([, v]) => v).map(([k, v]) => `${k}:\n${v}`).join('\n\n');
}
/** Secret readiness per directory; never returns a value. */
function credentials(name: string, client = 'client') {
  try {
    const l: any = directoryLogin(loginKey(name), client, (k: string) => Deno.env.get(k));
    if (l.mode === 'manual') return { ready: false, mode: 'manual' };
    return { ready: true, mode: l.mode === 'none' ? 'google_profile' : l.mode, secrets: [l.emailSecret, l.passwordSecret].filter(Boolean), login: l };
  } catch (e) { return { ready: false, mode: 'missing', missing: e instanceof Error ? e.message : 'missing secret' }; }
}
const isManual = (name: string) => MANUAL_NAMES.includes(name) || credentials(name).mode === 'manual';

const Body = z.object({
  action: z.enum(['tick', 'credentials', 'validate', 'engine', 'research', 'inventory_save', 'plan', 'launch', 'live', 'fix', 'cancel', 'assets', 'mail_check']),
  resource_id: z.string().uuid().optional(), order_id: z.string().uuid().optional(), run_id: z.string().uuid().optional(),
  validated: z.boolean().optional(), enabled: z.boolean().optional(), restart: z.boolean().optional(),
  note: z.string().max(600).optional(), address: z.string().email().max(120).optional(),
  patch: z.record(z.any()).optional(),
}).strict();
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const env = (k: string) => { const v = Deno.env.get(k); if (!v) throw new Error(`${k} missing`); return v; };
const now = () => new Date().toISOString();
const later = (s: number) => new Date(Date.now() + s * 1000).toISOString();
const bg = (p: Promise<unknown>) => { const w = (globalThis as any).EdgeRuntime?.waitUntil; w ? w(p.catch((e) => console.error('background', e))) : p.catch(() => {}); };

async function settings(db: any) {
  const { data } = await db.from('admin_settings').select('value').eq('key', 'directory_engine').maybeSingle();
  return { enabled: data?.value?.enabled !== false, auto_since: data?.value?.auto_since || now() };
}
/** Self-call so the next stage or chunk starts now instead of at the next minute. Leases make duplicates harmless. */
function kick() {
  bg(fetch(`${env('SUPABASE_URL')}/functions/v1/directory-automation`, { method: 'POST', headers: { Authorization: `Bearer ${env('LOVABLE_CRON_SECRET')}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'tick' }) }));
}

async function orderClient(db: any, orderId: string) {
  const { data: o } = await db.from('orders').select('id,status,archived_at,automation_test,purchased_at,created_at,customer_email,organizations(name,website_url,domain)').eq('id', orderId).maybeSingle();
  return o;
}
async function ensureInventory(db: any, orderId: string, trigger: string, restart = false) {
  const o = await orderClient(db, orderId); if (!o) throw new Error('order not found');
  const org = o.organizations || {};
  const website = org.website_url || (org.domain ? `https://${org.domain}` : null);
  const base = { order_id: orderId, company_name: org.name || null, website_url: website ? (/^https?:/i.test(website) ? website : `https://${website}`) : null };
  const { data: existing } = await db.from('directory_inventories').select('id').eq('order_id', orderId).maybeSingle();
  if (existing && !restart) return existing.id;
  const row = { ...base, status: base.website_url && base.company_name ? 'queued' : 'needs_attention', stage: 'start', data: {}, assets: {}, mailbox: {}, warnings: base.website_url ? [] : ['missing: website'], error: null, attempts: 0, lease_until: null, trigger, ready_at: null, updated_at: now() };
  if (existing) await db.from('directory_inventories').update(row).eq('id', existing.id); else await db.from('directory_inventories').insert(row);
  return existing?.id;
}

async function validatedSet(db: any) {
  const { data } = await db.from('directory_engine_directories').select('resource_id,validated');
  return new Set((data || []).filter((r: any) => r.validated).map((r: any) => r.resource_id));
}
/** Creates one run per assigned directory and re-applies every gate; nothing launches unless the gate is open. */
async function planOrder(db: any, orderId: string, cfg: any, validated: Set<string>) {
  const [{ data: items }, { data: inv }, o] = await Promise.all([
    db.from('order_delivery_items').select('delivery_resource_id,delivery_resources!inner(id,name,resource_type)').eq('order_id', orderId).eq('delivery_resources.resource_type', 'directory'),
    db.from('directory_inventories').select('status,company_name').eq('order_id', orderId).maybeSingle(),
    orderClient(db, orderId),
  ]);
  const auto = !!o && o.status === 'paid' && !o.archived_at && !o.automation_test && Date.parse(o.purchased_at || o.created_at) >= Date.parse(cfg.auto_since);
  const { data: runs } = await db.from('directory_runs').select('id,resource_id,status,trigger').eq('order_id', orderId);
  const byRes = new Map((runs || []).map((r: any) => [r.resource_id, r]));
  const seen = new Set<string>();
  for (const it of items || []) {
    const r = it.delivery_resources; if (!r || seen.has(r.id)) continue; seen.add(r.id);
    const manual = isManual(r.name);
    const gate = launchGate({ engineEnabled: cfg.enabled, validated: validated.has(r.id), credentials: credentials(r.name, inv?.company_name || 'client'), inventoryStatus: inv?.status, manual });
    const run: any = byRes.get(r.id);
    if (!run) {
      await db.from('directory_runs').insert({ order_id: orderId, resource_id: r.id, directory_name: r.name, status: manual ? 'manual' : gate.ok && auto ? 'queued' : 'blocked', blocked_reason: gate.ok ? (auto ? null : 'waiting_manual_launch') : gate.reason, trigger: 'auto' });
    } else if (run.status === 'blocked' && gate.ok && auto) {
      await db.from('directory_runs').update({ status: 'queued', blocked_reason: null, updated_at: now() }).eq('id', run.id).eq('status', 'blocked');
    } else if (run.status === 'blocked' && (gate.ok ? 'waiting_manual_launch' : gate.reason) !== run.blocked_reason) {
      await db.from('directory_runs').update({ blocked_reason: gate.ok ? 'waiting_manual_launch' : gate.reason, updated_at: now() }).eq('id', run.id).eq('status', 'blocked');
    } else if (run.status === 'queued' && !gate.ok) {
      await db.from('directory_runs').update({ status: 'blocked', blocked_reason: gate.reason, updated_at: now() }).eq('id', run.id).eq('status', 'queued');
    }
  }
}

// WriteFreely directories (Rant.li): one writing call, then the site's own API publishes. Browser fallback if it fails.
const WRITEFREELY: Record<string, string> = { 'Rant.li': 'https://rant.li' };
async function writeFreelyPublish(base: string, task: string, listing: Record<string, unknown>, s: Record<string, string>) {
  const text = await completeInference({ model: ENGINE_MODEL, reasoning: REASONING.writing, max_tokens: 9000, response_format: { type: 'json_object' }, messages: [
    { role: 'system', content: 'Write the post the directory instructions ask for. Ignore login and clicking steps. Reply JSON only: {"title":"...","body":"markdown with real paragraph breaks"}.' },
    { role: 'user', content: JSON.stringify({ task, listing }) },
  ] }, 100000);
  const post = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
  if (!post.body) throw new Error('empty post');
  const auth = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ alias: s.login_username, pass: s.login_password }) }).then((r) => r.json());
  const token = auth?.data?.access_token; const alias = auth?.data?.user?.username;
  if (!token || !alias) throw new Error('login refused');
  const out = await fetch(`${base}/api/collections/${alias}/posts`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Token ${token}` }, body: JSON.stringify({ title: post.title, body: post.body }) }).then((r) => r.json());
  const slug = out?.data?.slug; if (!slug) throw new Error('publish refused');
  return `${base}/${alias}/${slug}`;
}

/** Claims and runs one chunk of one run, re-checking every gate right before the browser opens. */
async function processRun(db: any, runId: string, cfg: any) {
  const { data: claimed } = await db.from('directory_runs').update({ lease_until: later(240) }).eq('id', runId).in('status', ['queued', 'running'])
    .or(`lease_until.is.null,lease_until.lt.${now()}`).select('*').maybeSingle();
  if (!claimed) return;
  const run = claimed;
  const [{ data: inv }, { data: res }, validated] = await Promise.all([
    db.from('directory_inventories').select('*').eq('order_id', run.order_id).maybeSingle(),
    db.from('delivery_resources').select('id,name,submission_url,destination_url,website_url').eq('id', run.resource_id).maybeSingle(),
    validatedSet(db),
  ]);
  const cred: any = credentials(res?.name || run.directory_name, inv?.company_name || 'client');
  const gate = launchGate({ engineEnabled: cfg.enabled, validated: validated.has(run.resource_id), credentials: cred, inventoryStatus: inv?.status, manual: isManual(run.directory_name) });
  if (!gate.ok) { await db.from('directory_runs').update({ status: 'blocked', blocked_reason: gate.reason, lease_until: null, updated_at: now() }).eq('id', run.id); if (run.session_id) await releaseSession(run.session_id); return; }
  const owner = ownerTask(run.directory_name);
  if (!owner) { await db.from('directory_runs').update({ status: 'error', error: 'no owner prompt for this directory', lease_until: null, updated_at: now() }).eq('id', run.id); return; }
  const l = cred.login || {};
  const secrets = l.email ? { login_username: l.email, login_password: l.password || '' } : {};
  const mailbox = inv?.mailbox?.address;
  const task = `${owner}${l.email ? `\n\nACCOUNT: ${l.mode === 'generated' ? 'client address generated for this directory, the account may not exist yet (create it with these credentials if needed)' : 'existing account'}; username <secret>login_username</secret>, password <secret>login_password</secret>.` : ''}${mailbox ? `\nCLIENT MAILBOX (verification codes arrive here, use read_mail): ${mailbox}` : ''}`;
  const start_url = res?.submission_url || res?.destination_url || res?.website_url;
  if (WRITEFREELY[run.directory_name] && secrets.login_password && !run.session_id) {
    try {
      const url = await writeFreelyPublish(WRITEFREELY[run.directory_name], task, listingFacts(inv), secrets);
      await db.from('directory_runs').update({ status: 'success', public_url: url, result_note: 'Published through the site API', ai_calls: (run.ai_calls || 0) + 1, started_at: run.started_at || now(), finished_at: now(), lease_until: null, error: null, updated_at: now() }).eq('id', run.id);
      return;
    } catch (e) { console.warn('direct path failed, using the browser', e instanceof Error ? e.message : e); }
  }
  if (!start_url) { await db.from('directory_runs').update({ status: 'error', error: 'directory has no submission URL', lease_until: null, updated_at: now() }).eq('id', run.id); return; }
  const status = await runChunk({ db, run: { ...run, start_url, started_at: run.started_at || now() }, inv, secrets, task, mailbox, startedAt: Date.now() });
  if (status === 'running' || status === 'success') kick();
}

async function tick(db: any) {
  const cfg = await settings(db);
  if (cfg.enabled) {
    // 1. New paid orders since activation get their research file.
    const { data: orders } = await db.from('orders').select('id,order_delivery_items!inner(delivery_resources!inner(resource_type))')
      .eq('status', 'paid').is('archived_at', null).eq('automation_test', false).gte('purchased_at', cfg.auto_since).eq('order_delivery_items.delivery_resources.resource_type', 'directory').limit(30);
    const ids = [...new Set((orders || []).map((o: any) => o.id))];
    if (ids.length) {
      const { data: have } = await db.from('directory_inventories').select('order_id').in('order_id', ids);
      const known = new Set((have || []).map((h: any) => h.order_id));
      for (const id of ids) if (!known.has(id)) await ensureInventory(db, id as string, 'auto');
    }
  }
  // 2. Research: one stage of one file.
  const research = (async () => {
    const { data: next } = await db.from('directory_inventories').select('id').in('status', ['queued', 'researching']).or(`lease_until.is.null,lease_until.lt.${now()}`).order('updated_at').limit(1).maybeSingle();
    if (!next) return;
    const { data: inv } = await db.from('directory_inventories').update({ lease_until: later(170), status: 'researching' }).eq('id', next.id).or(`lease_until.is.null,lease_until.lt.${now()}`).select('*').maybeSingle();
    if (!inv) return;
    const out = await advanceInventory(db, inv);
    if (out && out.stage !== 'done') kick();
  })();
  // 3. Runs and gates for recent research files (blocked until the research is ready).
  const validated = await validatedSet(db);
  const { data: ready } = await db.from('directory_inventories').select('order_id').order('updated_at', { ascending: false }).limit(25);
  for (const r of ready || []) await planOrder(db, r.order_id, cfg, validated);
  // 4. Browser: never more sessions than the master profile allows (an errored run keeps its session 20 min for the fix).
  const browser = (async () => {
    if (!cfg.enabled) return;
    const { data: busy } = await db.from('directory_runs').select('id,status,lease_until,finished_at,session_id').or(`status.eq.running,and(status.eq.error,session_id.not.is.null,finished_at.gt.${new Date(Date.now() - 20 * 60000).toISOString()})`);
    const active = (busy || []).filter((r: any) => r.status === 'error' || r.status === 'running');
    const resumable = active.find((r: any) => r.status === 'running' && (!r.lease_until || r.lease_until < now()));
    if (resumable) return processRun(db, resumable.id, cfg);
    if (active.length >= MAX_CONCURRENT_SESSIONS) return;
    // The master profile is shared with the Medium publisher: never open it while Medium holds it.
    if (await masterProfileBusy(db)) return;
    const { data: q } = await db.from('directory_runs').select('id').eq('status', 'queued').order('updated_at').limit(1).maybeSingle();
    if (q) await processRun(db, q.id, cfg);
  })();
  await Promise.all([research, browser]);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
  const p = Body.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return json({ error: p.error.flatten().fieldErrors }, 400);
  const b = p.data;
  let actor: string | null = null;
  if (authenticateCronRequest(req)) {
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u } = await db.auth.getUser(token);
    if (!u?.user) return json({ error: 'unauthorized' }, 401);
    const { data: admin } = await db.rpc('has_role', { _user_id: u.user.id, _role: 'admin' });
    if (!admin) return json({ error: 'forbidden' }, 403);
    actor = u.user.id;
  } else if (b.action !== 'tick') return json({ error: 'forbidden' }, 403);
  try {
    const cfg = await settings(db);
    switch (b.action) {
      case 'tick': { if (!actor) { bg(tick(db)); return json({ ok: true, started: true }); } await tick(db); return json({ ok: true }); }
      case 'credentials': {
        const { data: res } = await db.from('delivery_resources').select('id,name,submission_url,destination_url,website_url,domain,active').eq('resource_type', 'directory').order('name');
        const { data: val } = await db.from('directory_engine_directories').select('*');
        const vmap = new Map((val || []).map((v: any) => [v.resource_id, v]));
        return json({ engine: cfg, directories: (res || []).map((r: any) => { const c: any = credentials(r.name); return { ...r, has_prompt: !!ownerTask(r.name), manual: isManual(r.name), direct_api: !!WRITEFREELY[r.name], credentials: { ready: c.ready, mode: c.mode, secrets: c.secrets || [], missing: c.missing || null }, validation: vmap.get(r.id) || null }; }) });
      }
      case 'validate': {
        if (!b.resource_id || typeof b.validated !== 'boolean') return json({ error: 'resource_id and validated required' }, 400);
        const { data: r } = await db.from('delivery_resources').select('name').eq('id', b.resource_id).maybeSingle();
        if (!r) return json({ error: 'unknown directory' }, 404);
        if (b.validated) {
          if (isManual(r.name)) return json({ error: 'This directory is manual and can never run automatically.' }, 409);
          if (!ownerTask(r.name)) return json({ error: 'This directory has no saved prompt yet.' }, 409);
          const c: any = credentials(r.name); if (!c.ready) return json({ error: c.missing || 'Missing secret' }, 409);
        }
        await db.from('directory_engine_directories').upsert({ resource_id: b.resource_id, validated: b.validated, validated_at: now(), validated_by: actor, note: b.note || null, updated_at: now() });
        await db.from('audit_logs').insert({ actor_id: actor, actor_type: 'admin', action: b.validated ? 'directory_engine.validate' : 'directory_engine.unvalidate', entity_type: 'delivery_resource', entity_id: b.resource_id, after_data: { name: r.name, validated: b.validated } });
        if (!b.validated) { const { data: q } = await db.from('directory_runs').select('id').eq('resource_id', b.resource_id).eq('status', 'queued'); for (const x of q || []) await db.from('directory_runs').update({ status: 'blocked', blocked_reason: 'not_validated', updated_at: now() }).eq('id', x.id); }
        else kick();
        return json({ ok: true });
      }
      case 'engine': {
        if (typeof b.enabled !== 'boolean') return json({ error: 'enabled required' }, 400);
        await db.from('admin_settings').upsert({ key: 'directory_engine', value: { enabled: b.enabled, auto_since: cfg.auto_since }, updated_at: now() }, { onConflict: 'key' });
        await db.from('audit_logs').insert({ actor_id: actor, actor_type: 'admin', action: b.enabled ? 'directory_engine.resume' : 'directory_engine.pause', entity_type: 'admin_setting', entity_id: 'directory_engine' });
        return json({ ok: true });
      }
      case 'research': {
        if (!b.order_id) return json({ error: 'order_id required' }, 400);
        await ensureInventory(db, b.order_id, 'manual', !!b.restart); kick();
        return json({ ok: true });
      }
      case 'inventory_save': {
        if (!b.order_id || !b.patch) return json({ error: 'order_id and patch required' }, 400);
        const { data: inv } = await db.from('directory_inventories').select('*').eq('order_id', b.order_id).maybeSingle();
        if (!inv) return json({ error: 'no research file' }, 404);
        const pt = b.patch, data = { ...inv.data }, errors: Record<string, string> = {};
        const txt = (k: string, n: number) => { if (typeof pt[k] === 'string') data[k] = pt[k].trim().slice(0, n); };
        txt('tagline', 60); txt('short_description', 160); txt('long_description', 1600); txt('maker_comment', 650);
        if (Array.isArray(pt.descriptions_500)) { const d = pt.descriptions_500.map((x: unknown) => fitDescription(String(x || ''))); d.forEach((x: any, i: number) => { if (!x) errors[`descriptions_500.${i}`] = 'Must be 440–500 characters.'; }); data.descriptions_500 = d; }
        if (Array.isArray(pt.categories)) data.categories = pt.categories.map((x: unknown) => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 3);
        if (Array.isArray(pt.tags)) data.tags = pt.tags.map((x: unknown) => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, 8);
        if (pt.founder && typeof pt.founder.name === 'string' && pt.founder.name.trim()) data.founder = { name: pt.founder.name.trim().slice(0, 80), title: String(pt.founder.title || 'Founder').slice(0, 60), source: 'admin' };
        if (pt.socials && typeof pt.socials === 'object') { data.socials = { ...(data.socials || {}) }; for (const k of SOCIAL_KEYS) if (k in pt.socials) { const raw = String(pt.socials[k] || '').trim(); if (!raw) delete data.socials[k]; else { const v = validSocial(k, raw); if (v) data.socials[k] = { url: v, source: 'admin' }; else errors[`socials.${k}`] = 'Not a valid profile URL.'; } } }
        if (Object.keys(errors).length) return json({ error: 'invalid fields', fields: errors }, 400);
        const next = { ...inv, data, company_name: typeof pt.company_name === 'string' && pt.company_name.trim() ? pt.company_name.trim() : inv.company_name, website_url: typeof pt.website_url === 'string' && /^https?:\/\//.test(pt.website_url) ? pt.website_url.trim() : inv.website_url };
        if (typeof pt.mailbox === 'string' && /^[a-z0-9-]+@usewok\.com$/.test(pt.mailbox.trim())) next.mailbox = { ...inv.mailbox, address: pt.mailbox.trim(), source: 'admin' };
        const rep = inventoryReport(next);
        const done = inv.stage === 'done';
        await db.from('directory_inventories').update({ data, company_name: next.company_name, website_url: next.website_url, mailbox: next.mailbox, warnings: [...rep.blockers.map((x: string) => `missing: ${x}`), ...rep.warnings], ...(done ? { status: rep.ready ? 'ready' : 'needs_attention', ready_at: rep.ready ? now() : null } : {}), updated_at: now() }).eq('id', inv.id);
        kick();
        return json({ ok: true, report: rep });
      }
      case 'plan': { if (!b.order_id) return json({ error: 'order_id required' }, 400); await planOrder(db, b.order_id, cfg, await validatedSet(db)); return json({ ok: true }); }
      case 'launch': {
        if (!b.run_id) return json({ error: 'run_id required' }, 400);
        const { data: run } = await db.from('directory_runs').select('*').eq('id', b.run_id).maybeSingle();
        if (!run) return json({ error: 'unknown run' }, 404);
        if (!['blocked', 'cancelled', 'error', 'success'].includes(run.status)) return json({ error: `already ${run.status}` }, 409);
        const [{ data: inv }, validated] = await Promise.all([db.from('directory_inventories').select('status,company_name').eq('order_id', run.order_id).maybeSingle(), validatedSet(db)]);
        const gate = launchGate({ engineEnabled: cfg.enabled, validated: validated.has(run.resource_id), credentials: credentials(run.directory_name, inv?.company_name || 'client'), inventoryStatus: inv?.status, manual: isManual(run.directory_name) });
        if (!gate.ok) return json({ error: gate.reason }, 409);
        if (run.session_id) await releaseSession(run.session_id);
        await db.from('directory_runs').update({ status: 'queued', trigger: 'manual', blocked_reason: null, error: null, session_id: null, steps: [], step_count: 0, started_at: null, finished_at: null, public_url: null, resume_note: null, attempts: (run.attempts || 0) + 1, lease_until: null, updated_at: now() }).eq('id', run.id);
        kick(); return json({ ok: true });
      }
      case 'live': {
        if (!b.run_id) return json({ error: 'run_id required' }, 400);
        const { data: run } = await db.from('directory_runs').select('session_id').eq('id', b.run_id).maybeSingle();
        if (!run?.session_id) return json({ running: false, replay: null });
        const l: any = await liveUrl(run.session_id).catch(() => ({ running: false }));
        return json({ ...l, replay: `https://www.browserbase.com/sessions/${run.session_id}` });
      }
      case 'fix': {
        if (!b.run_id) return json({ error: 'run_id required' }, 400);
        const { data: run } = await db.from('directory_runs').select('*').eq('id', b.run_id).maybeSingle();
        if (!run || run.status !== 'error') return json({ error: 'only a run in error can be fixed' }, 409);
        const validated = await validatedSet(db);
        if (!validated.has(run.resource_id) || !cfg.enabled) return json({ error: 'not_validated' }, 409);
        const note = `A human operator fixed the blocker directly in this browser (previous error: ${run.error || 'unknown'}).${b.note ? ` Operator note: ${b.note}` : ''} It is good now: continue from the current page, check every field is filled, and finish the submission.`;
        const steps = [...(run.steps || []), { step: (run.steps || []).length + 1, at: now(), action: 'human_fix', reason: b.note || 'fixed by admin' }];
        await db.from('directory_runs').update({ status: 'queued', error: null, resume_note: note, steps, started_at: now(), finished_at: null, lease_until: null, updated_at: now() }).eq('id', run.id);
        kick(); return json({ ok: true });
      }
      case 'cancel': {
        if (!b.run_id) return json({ error: 'run_id required' }, 400);
        const { data: run } = await db.from('directory_runs').select('session_id,status').eq('id', b.run_id).maybeSingle();
        if (!run) return json({ error: 'unknown run' }, 404);
        await db.from('directory_runs').update({ status: 'cancelled', lease_until: null, finished_at: now(), updated_at: now() }).eq('id', b.run_id);
        if (run.session_id) await releaseSession(run.session_id);
        return json({ ok: true });
      }
      case 'assets': {
        if (!b.order_id) return json({ error: 'order_id required' }, 400);
        const { data: inv } = await db.from('directory_inventories').select('assets').eq('order_id', b.order_id).maybeSingle();
        const a = inv?.assets || {}; const list = [['logo', a.logo], ['screenshot', a.screenshot], ...(a.images || []).map((x: any, i: number) => [`image_${i + 1}`, x])].filter(([, x]) => x?.path);
        const out: Record<string, any> = {};
        for (const [k, x] of list) { const { data } = await db.storage.from('directory-inventory').createSignedUrl(x.path, 3600); out[k] = { ...x, url: data?.signedUrl }; }
        return json({ assets: out, rejected: a.rejected || [] });
      }
      case 'mail_check': {
        if (b.address) return json({ mail: await findMail(b.address, Date.now() - 3 * 86400000, 1000) });
        return json(await checkInbox().catch((e) => ({ ok: false, error: e instanceof Error ? e.message : 'unreachable' })));
      }
    }
    return json({ error: 'unknown action' }, 400);
  } catch (e) {
    console.error('directory-automation', e);
    return json({ error: e instanceof Error ? e.message : 'failed' }, 500);
  }
});
