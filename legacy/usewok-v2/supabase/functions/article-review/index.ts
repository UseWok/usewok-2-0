// Independent editorial review worker (internal only: LOVABLE_CRON_SECRET bearer, called by brand-studio after writing).
//   {action:'review', item_id, keyword, context, aeo_ctx, allowed_hosts, produce} → code checks + independent 100-point
//      evaluation (owner rubric, totals recomputed in code); a failing article goes to one 'revise' step
//   {action:'revise', ...same, grade}  → one defect-specific revision, re-check, re-evaluation; kept only if nothing got worse
// Writing, review, revision, images and publishing stay separate: the produce payload is forwarded to article-visuals
// only after the review, and its Auto publish is dropped unless the article passed (never publish an unverified draft).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { authenticateCronRequest } from '../_shared/cron-auth.ts';
import { completeInferenceMetered } from '../_shared/cheaper-inference.ts';
import { aeoReport } from '../_shared/aeo-score.js';
import { editorialLint } from '../_shared/article-quality.js';
import { reviewMessages, reviewMessagesV6, gradeReview, revisionMessages, keepRevision } from '../_shared/article-review-rules.js';
import { packetForPrompt } from '../_shared/article-evidence.ts';
import { MIN_ARTICLE_WORDS, MAX_ARTICLE_WORDS } from '../_shared/article-assembly.js';
import { stripGeneric } from '../_shared/brand-studio-rules.js';

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;
const later = (p: Promise<unknown>) => { const safe = p.catch(e => console.error('article-review', e instanceof Error ? e.message : e)); try { EdgeRuntime?.waitUntil(safe); } catch { /* inline */ } };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
// Same engine and reasoning level as the existing quality-repair pass (no model change).
const MODEL = 'gemini-3.8-flash';
const Body = z.object({
  action: z.enum(['review', 'revise']), item_id: z.string().uuid(), keyword: z.string().max(200).default(''),
  context: z.string().max(60000).default(''), rules: z.string().max(8000).default(''), aeo_ctx: z.record(z.any()).default({}), allowed_hosts: z.array(z.string().max(200)).max(40).optional(),
  produce: z.record(z.any()).optional(), grade: z.record(z.any()).optional(), retry: z.number().int().min(0).max(2).optional(),
  version: z.enum(['baseline', 'v6']).default('baseline'),
}).strict();
const db = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const call = (fn: string, body: unknown) => fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/${fn}`, { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('LOVABLE_CRON_SECRET')}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.text());
const message = (e: unknown) => e instanceof Error ? e.message.slice(0, 240) : 'failed';
const transient = (e: any) => ['rate_limited', 'payment_required', 'provider_outcome_unknown'].includes(e?.code) || Number(e?.status) >= 500 || /insufficient wallet|timed? ?out|timeout|temporarily|overloaded/i.test(String(e?.message || ''));
const parse = (t: string) => JSON.parse(String(t || '').trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));

/** Saves quality (and optionally the revised body) only if nobody edited the article meanwhile (CAS on updated_at). */
async function save(admin: any, item: any, quality: any, body?: string) {
  const row: any = { updated_at: new Date().toISOString(), seo: { ...(item.seo || {}), quality } };
  if (body != null && body !== item.body) { row.body = body; row.revision = item.revision + 1; }
  let q = admin.from('brand_studio_items').update(row).eq('id', item.id);
  q = item.updated_at ? q.eq('updated_at', item.updated_at) : q.is('updated_at', null);
  const { data } = await q.select('id').maybeSingle();
  if (data) return true;
  // The customer changed the article during the review: keep their version, record the review only.
  const { data: cur } = await admin.from('brand_studio_items').select('seo').eq('id', item.id).maybeSingle();
  if (cur) await admin.from('brand_studio_items').update({ seo: { ...(cur.seo || {}), quality: { ...quality, note: 'edited_during_review' } } }).eq('id', item.id);
  return false;
}

// Article settings chosen by the customer (tone, TOC, CTA, emojis, first person, links, instructions): the reviewer
// never counts them as defects and the revision must keep every one of them true.
const withRules = (d: { context: string; rules?: string }) => d.rules ? `CUSTOMER ARTICLE SETTINGS (intended by the customer; never a defect; a revision must keep every one true):\n${d.rules}\n\n${d.context}` : d.context;
async function evaluate(title: string, body: string, d: z.infer<typeof Body>, lint: any[], evidence: any = null) {
  // V6: blind evaluator on the unchanged V5 rubric, checked against the same Evidence Packet the writer received.
  const messages = d.version === 'v6' ? reviewMessagesV6({ title, body, keyword: d.keyword, context: withRules(d), evidence }) : reviewMessages({ title, body, keyword: d.keyword, context: withRules(d) });
  const { text } = await completeInferenceMetered({ model: MODEL, reasoning_effort: 'medium', max_tokens: 9000, response_format: { type: 'json_object' }, messages }, 170000, { stream: false });
  return gradeReview(parse(text), lint);
}
const mechanical = (body: string, d: z.infer<typeof Body>) => {
  const aeo = aeoReport(body, { ...d.aeo_ctx, keyword: d.keyword });
  return { aeo, aeoFailed: aeo.checks.filter((c: any) => !c.pass && c.id !== 'technical'), lint: editorialLint(body, { ...(d.allowed_hosts ? { allowedHosts: d.allowed_hosts } : {}), minWords: MIN_ARTICLE_WORDS, maxWords: MAX_ARTICLE_WORDS }) };
};
const summary = (g: any) => ({ total: g.total, categories: Object.fromEntries(Object.entries(g.categories).map(([k, c]: any) => [k, c.score])), failing: g.failing, hard_rejections: g.hard_rejections });

/** Hands the article to the image worker; Auto publish only for an article that passed review. */
async function produce(d: z.infer<typeof Body>, passed: boolean) {
  if (!d.produce) return;
  const { publish, ...rest } = d.produce as any;
  await call('article-visuals', { ...rest, item_id: d.item_id, ...(passed && publish ? { publish } : {}) }).catch(e => console.error('images start', message(e)));
}

async function run(d: z.infer<typeof Body>) {
  const admin = db();
  const { data: item } = await admin.from('brand_studio_items').select('*').eq('id', d.item_id).maybeSingle();
  if (!item || item.kind !== 'article' || !item.body?.trim()) return;
  const base = item.seo?.quality || {};
  const title = item.title || '';
  const evidence = d.version === 'v6' ? packetForPrompt(base.evidence || null) : null;
  if (d.action === 'review') {
    const m = mechanical(item.body, d);
    let grade;
    try { grade = await evaluate(title, item.body, d, m.lint, evidence); }
    catch (e) {
      if (transient(e) && (d.retry || 0) < 2) { await new Promise(r => setTimeout(r, 30000 * ((d.retry || 0) + 1))); await call('article-review', { ...d, retry: (d.retry || 0) + 1 }); return; }
      await save(admin, item, { ...base, state: 'validation_failed', failure_reason: `review unavailable: ${message(e)}`, issues: m.lint.map((l: any) => l.id), reviewed_at: new Date().toISOString() });
      await produce(d, false); return;
    }
    const clean = grade.passed && !m.lint.length && !m.aeoFailed.length;
    const quality = { ...base, state: clean ? 'validation_passed' : 'revision_required', initial: summary(grade), final: summary(grade), scores: grade.scores, issues: m.lint.map((l: any) => l.id), aeo_failed: m.aeoFailed.map((c: any) => c.id), revisions: 0, reviewed_at: new Date().toISOString() };
    if (clean) { await save(admin, item, quality); await produce(d, true); return; }
    const kept = await save(admin, item, quality);
    if (!kept) { await produce(d, false); return; }
    await call('article-review', { ...d, action: 'revise', grade, retry: 0 }); return;
  }
  // revise: one bounded, defect-specific cycle (Phase 10), then re-check and re-evaluate.
  const before = d.grade as any;
  const m0 = mechanical(item.body, d);
  let next = '', after: any = null, m1: any = null, error = '';
  try {
    const { text } = await completeInferenceMetered({ model: MODEL, reasoning_effort: 'medium', max_tokens: 24000, messages: revisionMessages({ body: item.body, keyword: d.keyword, context: withRules(d), grade: before, lint: m0.lint, aeoFailed: m0.aeoFailed, version: d.version, evidence }) }, 200000, { stream: false });
    next = stripGeneric(text.replace(/^#\s.*\n/, '').trim());
    m1 = mechanical(next, d);
    const mechOk = next.length >= item.body.length * 0.7 && m1.aeo.passed >= m0.aeo.passed && m1.lint.length <= m0.lint.length;
    if (mechOk) after = await evaluate(title, next, d, m1.lint, evidence);
  } catch (e) { error = message(e); console.error('revision', error); }
  const keep = Boolean(after && keepRevision(before, after));
  const final = keep ? after : before, fm = keep ? m1 : m0;
  const passed = final.passed && !fm.lint.length && !fm.aeoFailed.length;
  const quality = { ...base, state: passed ? 'validation_passed' : 'validation_failed', final: summary(final), scores: final.scores, issues: fm.lint.map((l: any) => l.id), aeo_failed: fm.aeoFailed.map((c: any) => c.id), revisions: 1, revision_kept: keep, ...(error ? { failure_reason: error } : !passed ? { failure_reason: [...final.failing.map((f: string) => `category ${f} below minimum`), ...final.hard_rejections.map((h: any) => h.id), ...fm.lint.map((l: any) => l.id), ...fm.aeoFailed.map((c: any) => `aeo check ${c.id}`)].join(', ').slice(0, 300) || `score ${final.total}/100` } : {}), reviewed_at: new Date().toISOString() };
  // The AEO summary shown in the editor follows the kept body.
  const fresh = { ...item, seo: { ...(item.seo || {}), aeo: { passed: fm.aeo.passed, total: fm.aeo.total, failed: fm.aeo.checks.filter((c: any) => !c.pass).map((c: any) => c.id), repaired: keep || item.seo?.aeo?.repaired } } };
  const saved = await save(admin, fresh, quality, keep ? next : undefined);
  await produce(d, saved && passed);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const denied = authenticateCronRequest(req); if (denied) return denied;
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  later(run(parsed.data));
  return json({ accepted: true }, 202);
});
