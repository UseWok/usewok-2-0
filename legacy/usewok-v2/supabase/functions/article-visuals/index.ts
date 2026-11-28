// Background worker for in-article visuals (internal only: LOVABLE_CRON_SECRET bearer, called by brand-studio).
//   {action:'produce', item_id, design, brand, cover, publish?} → after writing: featured cover + body-image plan
//   {action:'cover', item_id}          → featured cover from the stored cover_request
//   {action:'plan', item_id, design}   → plan 2–3 visuals, then render them one after another (chain)
//   {action:'render', item_id, index}  → generate once and keep the image (no AI quality check, owner decision), insert at its section
//   {action:'repair', item_id, ...}    → only the missing cover and the missing/failed body images
// Every call answers 202 and finishes with EdgeRuntime.waitUntil, so each image has its own time budget. Transient
// provider errors (wallet, rate limit, timeout, 5xx: no image came back) retry at most 2 times with backoff in a fresh invocation.
// finalize() is the completeness gate: Auto publish happens only once the cover and every planned image are ready.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { completeInferenceMetered, editImageMetered } from '../_shared/cheaper-inference.ts';
import { COVER_DESIGNS, DEFAULT_COVER_DESIGN } from '../_shared/cover-designs.js';
import { makeCover, CoverRejected, type CoverVerify } from '../_shared/featured-cover.ts';
import { publishArticleToBlog } from '../_shared/blog-publish.ts';
import { enqueueMedium } from '../_shared/medium-queue.ts';
import { calendarPlatformOf } from '../_shared/calendar-due.ts';
import { outline, planMessages, validatePlan, fitPrompt, modulesFor, insertVisuals, type Visual } from '../_shared/article-visuals.ts';
// Static import: a dynamic import racing in parallel workers threw "Cannot access 'Image' before initialization" and left articles without body images.
import { Image } from 'https://deno.land/x/imagescript@1.3.0/mod.ts';

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;
const later = (p: Promise<unknown>) => { const safe = p.catch(e => console.error('article-visuals', e instanceof Error ? e.message : e)); try { EdgeRuntime?.waitUntil(safe); } catch { /* inline */ } };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const Body = z.object({ action: z.enum(['produce', 'cover', 'plan', 'render', 'repair']), item_id: z.string().uuid(), design: z.string().max(40).optional(), brand: z.string().max(120).optional(), index: z.number().int().min(1).max(3).optional(), chain: z.boolean().optional(), retry: z.number().int().min(0).max(4).optional(), next: z.object({ design: z.string().max(40).optional(), brand: z.string().max(120).optional() }).optional(), skip_cover: z.boolean().optional(), cover: z.record(z.any()).optional(), publish: z.object({ scope: z.string().min(1).max(200), user_id: z.string().uuid() }).optional() }).strict();
// Cheaper Inference holds the maximum possible cost of each in-flight request (about $1.7 for one image), so images run
// strictly one at a time per article and a refused hold waits for earlier requests to settle before retrying.
const MAX_RETRIES = 2;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const message = (e: unknown) => e instanceof Error ? e.message.slice(0, 240) : 'failed';
/** Provider errors worth a later retry: empty wallet, rate limit, lost response, timeout, server errors. */
const transient = (e: any) => ['rate_limited', 'payment_required', 'provider_outcome_unknown'].includes(e?.code) || Number(e?.status) >= 500 || /insufficient wallet|timed? ?out|timeout|temporarily|overloaded/i.test(String(e?.message || ''));
const busy = (v: Visual) => v.status === 'generating' || v.status === 'planned';
const stateOf = (seo: any) => (seo?.visuals || []).some(busy) ? 'generating' : 'done';
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;
const MODEL = 'gemini-3.8-flash';
// Single shot (owner decision): every generated image is kept as produced; no AI checker, no regeneration.

const db = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const self = (body: unknown) => fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/article-visuals`, { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('LOVABLE_CRON_SECRET')}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.text());

/** Compare-and-swap on updated_at so parallel image workers never overwrite each other; body changes bump revision. */
async function mutate(admin: any, id: string, fn: (item: any) => { seo?: any; body?: string } | null) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const { data: item } = await admin.from('brand_studio_items').select('*').eq('id', id).maybeSingle();
    if (!item) return null;
    const patch = fn(item); if (!patch) return item;
    const row: any = { updated_at: new Date().toISOString(), ...(patch.seo ? { seo: patch.seo } : {}) };
    if (patch.body != null && patch.body !== item.body) { row.body = patch.body; row.revision = item.revision + 1; }
    let q = admin.from('brand_studio_items').update(row).eq('id', id);
    q = item.updated_at ? q.eq('updated_at', item.updated_at) : q.is('updated_at', null);
    const { data } = await q.select('*').maybeSingle();
    if (data) return data;
    await new Promise(r => setTimeout(r, 150 + Math.random() * 400));
  }
  throw new Error('The article kept changing; visual not saved.');
}
const setVisual = (seo: any, index: number, patch: Partial<Visual>) => ({ ...(seo || {}), visuals: (seo?.visuals || []).map((v: Visual) => v.index === index ? { ...v, ...patch, updated_at: new Date().toISOString() } : v) });

async function plan(admin: any, itemId: string, design: string, brandName: string) {
  const { data: item } = await admin.from('brand_studio_items').select('id,kind,title,body,seo,user_id').eq('id', itemId).maybeSingle();
  if (!item || item.kind !== 'article' || !item.body?.trim()) return;
  const sections = outline(item.body);
  let visuals: Visual[] = [];
  if (sections.length >= 2) {
    const { text } = await completeInferenceMetered({ model: MODEL, reasoning_effort: 'medium', max_tokens: 8000, response_format: { type: 'json_object' }, messages: planMessages({ title: item.title || '', brand: brandName, markdown: item.body, sections, modules: modulesFor(design) }) }, 120000);
    let raw: any = {}; try { raw = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { raw = {}; }
    visuals = validatePlan(raw, sections, `${item.title}\n${item.body}`, modulesFor(design)).map(v => ({ ...v, theme: design })).filter(v => fitPrompt(design, v, { title: item.title || '', brand: brandName, section: (sections.find(s => s.id === v.section_id) || { text: '' }).text }));
  }
  const previous = (item.seo?.visuals || []).map((v: Visual) => v.url).filter(Boolean);
  await mutate(admin, itemId, (cur) => ({ seo: { ...(cur.seo || {}), visuals, visuals_brand: brandName, visuals_state: visuals.length ? 'generating' : 'none', visuals_error: null }, body: previous.length ? insertVisuals(cur.body || '', [], previous) : undefined }));
  // One image at a time: no parallel wallet reservations, and each image keeps its own invocation budget.
  if (visuals.length) await self({ action: 'render', item_id: itemId, index: visuals[0].index, chain: true }); else await finalize(admin, itemId);
}

async function render(admin: any, itemId: string, index: number) {
  const start = await mutate(admin, itemId, (cur) => { const v = (cur.seo?.visuals || []).find((x: Visual) => x.index === index); return v ? { seo: setVisual(cur.seo, index, { status: 'generating' }) } : null; });
  const v: Visual | undefined = (start?.seo?.visuals || []).find((x: Visual) => x.index === index);
  if (!start || !v) return;
  const design = (COVER_DESIGNS as any)[v.theme || ''] ? v.theme! : DEFAULT_COVER_DESIGN;
  const section = (outline(start.body || '').find(s => s.id === v.section_id) || { text: '' }).text;
  const refs = await Promise.all((COVER_DESIGNS as any)[design].references.map(async (u: string, i: number) => { const r = await fetch('https://usewok.com' + u, { signal: AbortSignal.timeout(10000) }); if (!r.ok) throw new Error('Theme reference unavailable'); return { name: `reference-${i + 1}.jpg`, type: 'image/jpeg', bytes: new Uint8Array(await r.arrayBuffer()) }; }));
  const ctx = { title: start.title || '', brand: String(start.seo?.visuals_brand || ''), section };
  // One generation per visual: the first image the engine returns is kept (no AI checker, no regeneration).
  let issues: string[] = [], jpg: Uint8Array | null = null;
  const attempts = (v.attempts || 0) + 1;
  const prompt = fitPrompt(design, v, ctx, '', 0);
  if (!prompt) issues = ['The instruction is too long for the image engine'];
  else {
    try { const r = await editImageMetered(prompt, refs, '1536x1024', 240000); const png = Uint8Array.from(atob(r.data.data[0].b64_json), c => c.charCodeAt(0)); jpg = await (await Image.decode(png)).encodeJPEG(90); }
    catch (e) { if (transient(e)) throw e; issues = [e instanceof Error ? e.message.slice(0, 200) : 'Generation failed']; }
  }
  if (!jpg) {
    await mutate(admin, itemId, (cur) => { const old = (cur.seo?.visuals || []).find((x: Visual) => x.index === index); const seo = setVisual(cur.seo, index, { status: old?.url ? 'ready' : 'rejected', issues, attempts }); return { seo: { ...seo, visuals_state: stateOf(seo) } }; });
    return;
  }
  const path = `${start.user_id}/visual-${itemId}-${index}-${Date.now()}.jpg`;
  const up = await admin.storage.from('user-images').upload(path, jpg, { contentType: 'image/jpeg' });
  if (up.error) throw up.error;
  const { data: signed } = await admin.storage.from('user-images').createSignedUrl(path, TEN_YEARS);
  if (!signed?.signedUrl) throw new Error('Visual upload failed.');
  await mutate(admin, itemId, (cur) => {
    const old = (cur.seo?.visuals || []).find((x: Visual) => x.index === index);
    const seo = setVisual(cur.seo, index, { status: 'ready', url: signed.signedUrl, issues: [], attempts });
    const next = { ...seo, visuals_state: stateOf(seo) };
    return { seo: next, body: insertVisuals(cur.body || '', next.visuals.filter((x: Visual) => x.index === index), old?.url ? [old.url] : []) };
  });
}

/** Featured cover from the stored request; a ready cover is never redrawn here. Returns 'again' when a refused attempt must retry. */
async function cover(admin: any, itemId: string) {
  const start = await mutate(admin, itemId, (cur) => cur.seo?.cover_request && !cur.seo?.image ? { seo: { ...cur.seo, cover_state: 'generating', cover_error: null } } : null);
  if (!start?.seo?.cover_request || start.seo.image) return;
  const req = start.seo.cover_request;
  const attempt = (Number(start.seo.cover_attempts) || 0) + 1;
  const brands = Array.isArray(req.brands) ? req.brands : [];
  try {
    const c = await makeCover(admin, { userId: start.user_id, itemId, design: req.design, title: req.title || start.title || '', brand: req.brand || '', site: req.site || '', color: req.color || '', scene: req.scene || '', context: req.context || '', brands });
    await mutate(admin, itemId, (cur) => ({ seo: { ...(cur.seo || {}), image: c.url, cover: { design: c.design, logos: c.logos, missing: c.missing }, cover_state: 'ready', cover_error: null, cover_attempts: attempt, cover_issues: [] } }));
  } catch (e) {
    const refused = e instanceof CoverRejected ? e.issues : null;
    if (!refused) throw e;
    await mutate(admin, itemId, (cur) => ({ seo: { ...(cur.seo || {}), cover_state: 'retrying', cover_error: refused.join('; ').slice(0, 240), cover_attempts: attempt, cover_issues: refused } }));
    return 'again';
  }
}

/** Social posts: one featured image per creation group, shared with the sibling platform drafts (never one per network). */
async function shareCover(admin: any, itemId: string) {
  const { data: lead } = await admin.from('brand_studio_items').select('id,user_id,kind,settings,seo').eq('id', itemId).maybeSingle();
  const group = lead?.kind === 'post' ? lead.settings?.group : null;
  if (!group || ['generating', 'retrying'].includes(lead.seo?.cover_state)) return;
  const { data: rows } = await admin.from('brand_studio_items').select('id').eq('user_id', lead.user_id).eq('kind', 'post').eq('settings->>group', group).neq('id', itemId);
  for (const r of rows || []) await mutate(admin, r.id, (cur) => ({ seo: { ...(cur.seo || {}), image: lead.seo?.image || cur.seo?.image || '', cover: lead.seo?.cover || null, cover_state: lead.seo?.cover_state || 'failed' } }));
}

/** Completeness gate: records the production state and runs the pending Auto publish only when every image is ready. */
async function finalize(admin: any, itemId: string) {
  const { data: item } = await admin.from('brand_studio_items').select('*').eq('id', itemId).maybeSingle();
  if (!item || item.kind !== 'article') return;
  const seo = item.seo || {}, visuals: Visual[] = seo.visuals || [];
  if (['generating', 'retrying'].includes(seo.cover_state) || seo.visuals_state === 'generating' || visuals.some(busy)) return;
  const complete = Boolean(seo.image) && (seo.visuals_state === 'none' || (visuals.length >= 2 && visuals.every(v => v.status === 'ready' && v.url)));
  const publish = complete && seo.publish_when_ready && item.status !== 'published' ? seo.publish_when_ready : null;
  // Claim the publication once (CAS), so two workers finishing together never publish twice.
  const claimed = await mutate(admin, itemId, (cur) => cur.seo?.production === (complete ? 'complete' : 'incomplete') && !(publish && cur.seo?.publish_when_ready) ? null : { seo: { ...(cur.seo || {}), production: complete ? 'complete' : 'incomplete', ...(publish ? { publish_when_ready: null } : {}) } });
  if (publish && claimed) { try { if (claimed.order_id && (claimed.settings?.destination === 'medium' || (!claimed.settings?.destination && await calendarPlatformOf(admin, claimed.order_id, claimed.id) === 'medium'))) await enqueueMedium(admin, claimed, 'auto'); else await publishArticleToBlog(admin, claimed, publish.scope, publish.user_id); } catch (e) { console.error('auto publish', message(e)); await mutate(admin, itemId, (cur) => ({ seo: { ...(cur.seo || {}), publish_when_ready: publish, publish_error: message(e) } })); } }
}

/** Runs one step; transient failures come back later (bounded), everything else is recorded on the article. */
async function step(admin: any, d: z.infer<typeof Body>) {
  const retry = d.retry || 0, id = d.item_id;
  const again = async (e: unknown, mark: () => Promise<unknown>, fail: () => Promise<unknown>) => {
    if (transient(e) && retry < MAX_RETRIES) { await mark(); await sleep(45000 * (retry + 1)); await self({ ...d, retry: retry + 1 }); return; }
    await fail();
  };
  if (d.action === 'produce') {
    await mutate(admin, id, (cur) => ({ seo: { ...(cur.seo || {}), ...(d.cover ? { cover_request: d.cover } : {}), cover_state: cur.seo?.image ? 'ready' : 'generating', visuals_state: 'generating', publish_when_ready: d.publish || null, production: 'images_pending' } }));
    // Featured cover first, then the body-image plan and its images one by one.
    await step(admin, { action: 'cover', item_id: id, next: { design: d.design, brand: d.brand } });
    return;
  }
  if (d.action === 'cover') {
    try { if (await cover(admin, id) === 'again') { await self({ ...d, retry: 0 }); return; } }
    catch (e) { await again(e, () => mutate(admin, id, (cur) => ({ seo: { ...(cur.seo || {}), cover_state: 'retrying', cover_error: message(e) } })), () => mutate(admin, id, (cur) => ({ seo: { ...(cur.seo || {}), cover_state: 'failed', cover_error: message(e) } }))); if (transient(e) && retry < MAX_RETRIES) return; }
    await shareCover(admin, id);
    if (d.next) { await self({ action: 'plan', item_id: id, design: d.next.design, brand: d.next.brand }); return; }
    if (d.skip_cover) { await self({ action: 'repair', item_id: id, design: d.design, brand: d.brand, skip_cover: true }); return; }
    await finalize(admin, id); return;
  }
  if (d.action === 'plan') {
    try { await plan(admin, id, d.design || DEFAULT_COVER_DESIGN, d.brand || ''); }
    catch (e) { await again(e, async () => {}, async () => { await mutate(admin, id, (cur) => ({ seo: { ...(cur.seo || {}), visuals_state: 'failed', visuals_error: message(e) } })); await finalize(admin, id); }); }
    return;
  }
  if (d.action === 'repair') {
    const item = await mutate(admin, id, (cur) => {
      const seo = { ...(cur.seo || {}) };
      if (!d.skip_cover && !seo.image && (d.cover || seo.cover_request)) { seo.cover_request = seo.cover_request || d.cover; seo.cover_state = 'generating'; seo.cover_attempts = 0; seo.cover_issues = []; }
      seo.visuals = (seo.visuals || []).map((v: Visual) => v.status === 'ready' && v.url ? v : { ...v, status: 'planned', issues: [], attempts: 0 });
      if (seo.visuals.length) seo.visuals_state = stateOf(seo);
      return { seo: { ...seo, production: 'images_pending' } };
    });
    if (!item) return;
    // Cover first; the same repair then resumes for the body images (skip_cover prevents a loop on a failed cover).
    if (!d.skip_cover && item.seo?.cover_state === 'generating' && !item.seo?.image) { await self({ action: 'cover', item_id: id, design: d.design, brand: d.brand, skip_cover: true }); return; }
    const todo = (item.seo?.visuals || []).find((v: Visual) => v.status === 'planned');
    if (todo) await self({ action: 'render', item_id: id, index: todo.index, chain: true });
    else if (!(item.seo?.visuals || []).length) await step(admin, { action: 'plan', item_id: id, design: d.design, brand: d.brand });
    else await finalize(admin, id);
    return;
  }
  const index = d.index!;
  try { if (await render(admin, id, index) === 'again') { await self({ ...d, retry: 0 }); return; } }
  catch (e) {
    const mark = () => mutate(admin, id, (cur) => { const seo = setVisual(cur.seo, index, { status: 'planned', issues: [message(e)] }); return { seo: { ...seo, visuals_state: 'generating' } }; });
    const fail = () => mutate(admin, id, (cur) => { const old = (cur.seo?.visuals || []).find((x: Visual) => x.index === index); const seo = setVisual(cur.seo, index, { status: old?.url ? 'ready' : 'failed', issues: [message(e)] }); return { seo: { ...seo, visuals_state: stateOf(seo) } }; });
    await again(e, mark, fail);
    if (transient(e) && retry < MAX_RETRIES) return;
  }
  // Chain: the next waiting image starts only after this one is stored (or definitively failed).
  if (d.chain) { const { data: cur } = await admin.from('brand_studio_items').select('seo').eq('id', id).maybeSingle(); const next = (cur?.seo?.visuals || []).find((v: Visual) => v.status === 'planned' && v.index !== index); if (next) { await self({ action: 'render', item_id: id, index: next.index, chain: true }); return; } }
  await finalize(admin, id);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const denied = authenticateCronRequest(req); if (denied) return denied;
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return json({ error: 'Invalid request.' }, 400);
  if (p.data.action === 'render' && !p.data.index) return json({ error: 'index required' }, 400);
  later(step(db(), p.data));
  return json({ accepted: true }, 202);
});
