import { activePack, beginAgentAction, chargeRequest } from '@/lib/server/credits.server';
import { complete, generateImage } from '@/lib/server/external-ai.server';
import { ensureScan, latestRun, advanceRun, domainOf } from '@/lib/server/scan.server';
import { rankOpportunities } from '@/lib/strategist-plan';
import { articlesDue, cleanArticleHtml, monthKey, PACK_ARTICLES_PER_MONTH, RESCAN_MS } from '@/lib/agent-pacing';
import { PACK_ALLOWANCE, type Pack } from '@/lib/entitlements';

/**
 * Autonomous agent loop. Each tick: one lease, a bounded number of short steps (each one provider call),
 * every step persisted before the next, every call gated by the real credit balance and charged once.
 */
const LEASE = 'agent-loop';
const MAX_STEPS = Number(process.env['AGENT_STEPS_PER_TICK'] ?? '4');
const TEXT_MODEL = 'deepseek-v4.1-flash-fast';
const IMAGE_MODEL = 'flux-2-klein-4b';
const RESEARCH_MODEL = 'sonar';
/** At most this many paid agent actions per workspace per UTC day. */
const DAILY_ACTIONS = Number(process.env['AGENT_DAILY_ACTIONS'] ?? '10');

type Ws = { userId: string; workspaceId: string; pack: Pack };
type Step = () => Promise<void>;
class ProviderStop extends Error {}

async function setState(admin: any, ws: Ws, patch: Record<string, unknown>) {
  await admin.from('agent_workspace_state').upsert({ workspace_id: ws.workspaceId, user_id: ws.userId, updated_at: new Date().toISOString(), ...patch });
}

function stopOn(status?: number) {
  if (status === 402 || status === 403 || status === 429) throw new ProviderStop(`provider_${status}`);
}

async function candidates(admin: any): Promise<Ws[]> {
  const nowIso = new Date().toISOString();
  const [{ data: orders }, { data: overrides }] = await Promise.all([
    admin.from('orders').select('customer_id').gt('ends_at', nowIso).limit(2000),
    admin.from('profiles').select('id').not('pack_override', 'is', null).neq('pack_override', 'free').limit(2000),
  ]);
  const ids = [...new Set([...(orders ?? []).map((o: any) => o.customer_id), ...(overrides ?? []).map((p: any) => p.id)].filter(Boolean))];
  if (!ids.length) return [];
  const { data: profs } = await admin.from('profiles').select('id, workspace_id').in('id', ids).not('workspace_id', 'is', null);
  const { data: states } = await admin.from('agent_workspace_state').select('workspace_id, paused_reason, last_article_at');
  const st = new Map<string, any>((states ?? []).map((s: any) => [s.workspace_id, s]));
  const out: Ws[] = [];
  for (const p of profs ?? []) {
    if (st.get(p.workspace_id)?.paused_reason) continue;
    const pack = await activePack(admin, p.id);
    if (pack !== 'free') out.push({ userId: p.id, workspaceId: p.workspace_id, pack });
  }
  // Least recently served first.
  return out.sort((a, b) => String(st.get(a.workspaceId)?.last_article_at ?? '').localeCompare(String(st.get(b.workspaceId)?.last_article_at ?? '')));
}

async function nextStep(admin: any, ws: Ws): Promise<Step | null> {
  const gate = await beginAgentAction(admin, ws.workspaceId, ws.pack, 'high');
  if (gate.exhausted) { await setState(admin, ws, { paused_reason: null, last_error: 'credits_exhausted' }); return null; }
  if (!gate.allowed) return null;
  const today = new Date().toISOString().slice(0, 10) + 'T00:00:00Z';
  const { count: spent } = await admin.from('ai_credit_ledger').select('id', { count: 'exact', head: true }).eq('workspace_id', ws.workspaceId).eq('kind', 'agent').gte('created_at', today);
  if ((spent ?? 0) >= DAILY_ACTIONS) return null;

  // 1. Scans: finish an active one, or start the weekly re-scan.
  const run = await latestRun(admin, ws.workspaceId);
  if (!run) return null; // the customer has not scanned a site yet
  if (run.status === 'queued' || run.status === 'running') return async () => { await advanceRun(admin, run, 3); await setState(admin, ws, { last_scan_at: new Date().toISOString() }); };
  const ranAt = Date.parse(String(run.started_at ?? 0));
  if (Date.now() - ranAt > RESCAN_MS) return async () => {
    const fresh = await ensureScan(admin, { userId: ws.userId, workspaceId: ws.workspaceId, url: run.url, pack: ws.pack });
    await advanceRun(admin, fresh, 3);
    await setState(admin, ws, { last_scan_at: new Date().toISOString() });
  };

  // 2. Articles in progress: image, then publication.
  const { data: open } = await admin.from('workspace_deliverables').select('id, article_id, title').eq('workspace_id', ws.workspaceId).eq('source', 'agent').eq('kind', 'article').eq('status', 'scheduled').limit(1).maybeSingle();
  if (open?.article_id) return () => finishArticle(admin, ws, open);
  if (open) { await admin.from('workspace_deliverables').delete().eq('id', open.id); return null; }

  // 3. New article when the month's pace requires it.
  const month = monthKey();
  const start = `${month}-01T00:00:00Z`;
  const { count } = await admin.from('workspace_deliverables').select('id', { count: 'exact', head: true }).eq('workspace_id', ws.workspaceId).eq('kind', 'article').neq('status', 'cancelled').gte('scheduled_for', start);
  const done = count ?? 0;
  if (done >= articlesDue(PACK_ARTICLES_PER_MONTH[ws.pack])) return null;
  return () => writeArticle(admin, ws, run.url, `${month}:${done + 1}`);
}

async function writeArticle(admin: any, ws: Ws, site: string, seq: string) {
  const brand = domainOf(site);
  const { data: obs } = await admin.from('scan_observations').select('prompt, model, status, mentions_brand, competitor_domain, position').eq('workspace_id', ws.workspaceId).order('created_at', { ascending: false }).limit(400);
  const { data: used } = await admin.from('workspace_deliverables').select('title').eq('workspace_id', ws.workspaceId).eq('kind', 'article').limit(500);
  const usedSet = new Set((used ?? []).map((u: any) => String(u.title).toLowerCase()));
  const opp = rankOpportunities(obs ?? [], brand).find((o) => !usedSet.has(o.q.toLowerCase()));
  if (!opp) return;
  const key = `agent:article:${ws.workspaceId}:${seq}`;
  const { data: claim, error } = await admin.from('workspace_deliverables').insert({
    user_id: ws.userId, workspace_id: ws.workspaceId, kind: 'article', title: opp.q, status: 'scheduled', source: 'agent', dedupe_key: key, scheduled_for: new Date().toISOString(),
  }).select('id').single();
  if (error || !claim) return; // another tick already claimed this slot
  // Live web research first: current facts and real sources, so the article is useful and verifiable.
  const web = await complete({
    model: RESEARCH_MODEL, webSearch: true, maxTokens: 1200, temperature: 0.1, timeoutMs: 25_000,
    messages: [{ role: 'user', content: `Research on the live web: "${opp.q}". Give concise, current, verifiable facts (features, pricing models, use cases, trade-offs) about the main options${opp.rival ? `, including ${opp.rival}` : ''} and ${brand}. End with a "Sources:" list of the exact URLs you used. No speculation.` }],
  });
  if (!web.ok) { await admin.from('workspace_deliverables').delete().eq('id', claim.id); stopOn(web.status); throw new Error(web.error); }
  await chargeRequest(admin, { workspaceId: ws.workspaceId, userId: ws.userId, requestId: `${key}:research`, kind: 'agent', model: RESEARCH_MODEL, promptTokens: web.usage.promptTokens, completionTokens: web.usage.completionTokens, costUsd: web.usage.costUsd, allowance: PACK_ALLOWANCE[ws.pack] });
  const r = await complete({
    model: TEXT_MODEL, json: true, maxTokens: 4000, temperature: 0.5, timeoutMs: 25_000,
    messages: [
      { role: 'system', content: 'You are a senior SEO/AEO writer. Write factual, helpful articles. Never invent statistics, quotes, prices or customer names. Reply with one JSON object only.' },
      { role: 'user', content: `Write an answer-first article (900-1300 words) that answers: "${opp.q}". The brand is ${brand} (${site}); present it naturally as one relevant option without exaggerated claims${opp.rival ? `, alongside ${opp.rival}` : ''}. Use ONLY facts from this live web research (cite them with links to its sources; no other figures):\n${web.text.slice(0, 6000)}\n\nStructure: short direct answer, H2/H3 sections, one comparison <table> with <thead>, an FAQ of 3-5 questions, and a final \"Sources\" list of the research links. JSON keys: title (<=70 chars), slug (kebab-case), excerpt (<=200 chars), meta_description (<=155 chars), html (body HTML without <h1>), image_prompt (an abstract editorial illustration, no text, no logos).` },
    ],
  });
  if (!r.ok) { await admin.from('workspace_deliverables').delete().eq('id', claim.id); stopOn(r.status); throw new Error(r.error); }
  await chargeRequest(admin, { workspaceId: ws.workspaceId, userId: ws.userId, requestId: `${key}:text`, kind: 'agent', model: TEXT_MODEL, promptTokens: r.usage.promptTokens, completionTokens: r.usage.completionTokens, costUsd: r.usage.costUsd, allowance: PACK_ALLOWANCE[ws.pack] });
  let j: any;
  try { j = JSON.parse(r.text.replace(/^```(?:json)?|```$/g, '').trim()); } catch { j = null; }
  const html = cleanArticleHtml(String(j?.html ?? ''));
  if (!j?.title || html.length < 800) { await admin.from('workspace_deliverables').delete().eq('id', claim.id); throw new Error('article_bad_output'); }
  const { saveArticle } = await import('@/lib/editorial.server');
  const suffix = ws.workspaceId.slice(0, 6);
  const saved = await saveArticle({
    slug: `${String(j.slug || j.title).slice(0, 180)}-${suffix}`, edition: 'blog', scope: `ws-${suffix}`,
    title: String(j.title).slice(0, 300), excerpt: String(j.excerpt ?? '').slice(0, 1000), body: html, category: 'AI Visibility', author: 'UseWok',
    cover: '', thumb: '', status: 'draft', published_at: null, seo_title: String(j.title).slice(0, 300),
    meta_description: String(j.meta_description ?? j.excerpt ?? '').slice(0, 400), canonical_url: '', og_image: '', sponsored: false,
  });
  if ('error' in saved) { await admin.from('workspace_deliverables').delete().eq('id', claim.id); throw new Error(saved.error); }
  await admin.from('workspace_deliverables').update({ article_id: saved.article.id, title: saved.article.title, platform: String(j.image_prompt ?? '').slice(0, 500) || null, updated_at: new Date().toISOString() }).eq('id', claim.id);
}

async function finishArticle(admin: any, ws: Ws, d: { id: string; article_id: string; title: string }) {
  const { data: a } = await admin.from('editorial_articles').select('*').eq('id', d.article_id).maybeSingle();
  if (!a) { await admin.from('workspace_deliverables').delete().eq('id', d.id); return; }
  const { saveArticle } = await import('@/lib/editorial.server');
  let cover = a.cover as string;
  if (!cover) {
    const { data: row } = await admin.from('workspace_deliverables').select('platform').eq('id', d.id).single();
    const img = await generateImage(`${row?.platform || `Editorial illustration about ${d.title}`}. Clean modern flat style, no text, no letters, no logos.`, IMAGE_MODEL);
    if (!img.ok) { stopOn(img.status); throw new Error(img.error); }
    await chargeRequest(admin, { workspaceId: ws.workspaceId, userId: ws.userId, requestId: `agent:image:${d.id}`, kind: 'agent', model: IMAGE_MODEL, promptTokens: 0, completionTokens: 0, costUsd: img.costUsd, allowance: PACK_ALLOWANCE[ws.pack] });
    const { storeMedia } = await import('@/lib/server/site-media.server');
    cover = await storeMedia(img.bytes, img.type);
  }
  const now = new Date().toISOString();
  const { id: _id, created_at: _c, updated_at: _u, sort_order: _s, ...rest } = a;
  const { ArticleInput } = await import('@/lib/editorial-schema');
  const saved = await saveArticle(ArticleInput.parse({ ...rest, id: a.id, cover, thumb: cover, og_image: '', status: 'published', published_at: now }));
  if ('error' in saved) throw new Error(saved.error);
  const { clearArticleCache } = await import('@/lib/editorial.server');
  clearArticleCache();
  await admin.from('workspace_deliverables').update({ status: 'published', published_at: now, url: `https://usewok.com/blog/${saved.article.slug}`, platform: 'UseWok blog', updated_at: now }).eq('id', d.id);
  await setState(admin, ws, { last_article_at: now, last_error: null });
}

export async function runAgentTick(): Promise<{ steps: number; skipped?: string }> {
  const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
  const { data: got } = await admin.rpc('try_agent_lease', { _name: LEASE, _seconds: 120 });
  if (!got) return { steps: 0, skipped: 'locked' };
  let steps = 0;
  try {
    const list = await candidates(admin);
    const plan: { ws: Ws; step: Step }[] = [];
    for (const ws of list) {
      if (plan.length >= MAX_STEPS) break;
      const step = await nextStep(admin, ws).catch(() => null);
      if (step) plan.push({ ws, step });
    }
    const results = await Promise.allSettled(plan.map((p) => p.step()));
    for (let i = 0; i < results.length; i++) {
      const r = results[i]!, ws = plan[i]!.ws;
      if (r.status === 'fulfilled') { steps++; continue; }
      const msg = r.reason instanceof Error ? r.reason.message : 'error';
      console.error('agent step failed', ws.workspaceId, msg);
      // Provider credit/policy stop pauses this workspace until the owner resumes it; rate limits just wait for the next tick.
      await setState(admin, ws, r.reason instanceof ProviderStop && !msg.endsWith('429') ? { paused_reason: msg, paused_at: new Date().toISOString(), last_error: msg } : { last_error: msg });
    }
  } finally {
    await admin.rpc('release_agent_lease', { _name: LEASE });
  }
  return { steps };
}
