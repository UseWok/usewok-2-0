import { activePack, beginAgentAction, chargeRequest } from '@/lib/server/credits.server';
import { complete, generateImage } from '@/lib/server/external-ai.server';
import { ensureScan, latestRun, advanceRun, domainOf } from '@/lib/server/scan.server';
import { rankOpportunities } from '@/lib/strategist-plan';
import { articlesDue, cleanArticleHtml, monthKey, PACK_ARTICLES_PER_MONTH, RESCAN_MS } from '@/lib/agent-pacing';
import { PACK_ALLOWANCE, type Pack } from '@/lib/entitlements';
import { MASTER_EDITORIAL_SYSTEM } from '@/lib/ops/masterEditorialSystem';
import { MARC_LOU_POST_SYSTEM } from '@/lib/ops/marclouPostSystem';
// @ts-ignore verbatim owner prompts (JS)
import { DIRECTORY_PROMPTS } from '@/lib/ops/directory-prompts.js';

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
  const { data: open } = await admin.from('workspace_deliverables').select('id, article_id, title, external_ref, updated_at').eq('workspace_id', ws.workspaceId).eq('source', 'agent').eq('kind', 'article').eq('status', 'scheduled').limit(1).maybeSingle();
  if (open?.article_id) {
    if (open.external_ref && Date.now() - Date.parse(open.updated_at) < 15 * 60_000) return null; // browser still working
    return () => finishArticle(admin, ws, open);
  }
  const social = await dueSocial(admin, ws);
  if (social) return social;
  const dir = await dueDirectory(admin, ws);
  if (dir) return dir;
  if (open) { await admin.from('workspace_deliverables').delete().eq('id', open.id); return null; }

  // 3. New article when the month's pace requires it.
  const month = monthKey();
  const start = `${month}-01T00:00:00Z`;
  const { count } = await admin.from('workspace_deliverables').select('id', { count: 'exact', head: true }).eq('workspace_id', ws.workspaceId).eq('kind', 'article').neq('status', 'cancelled').gte('scheduled_for', start);
  const done = count ?? 0;
  if (done >= articlesDue(PACK_ARTICLES_PER_MONTH[ws.pack])) return null;
  return () => writeArticle(admin, ws, run.url, `${month}:${done + 1}`);
}

/** 40% of articles go to the UseWok Advertise blog, the rest rotate across Medium, Hashnode and Substack (only configured ones). */
export function articleChannel(n: number, ready: (c: string) => boolean): string {
  if ((n - 1) % 5 < 2) return 'blog';
  const ext = ['medium', 'hashnode', 'substack'].filter(ready);
  return ext.length ? ext[(n - 1) % ext.length]! : 'blog';
}

async function writeArticle(admin: any, ws: Ws, site: string, seq: string) {
  const { channelReady } = await import('@/lib/server/publishers.server');
  const channel = articleChannel(Number(seq.split(':')[1] ?? 1), channelReady);
  const brand = domainOf(site);
  const { data: obs } = await admin.from('scan_observations').select('prompt, model, status, mentions_brand, competitor_domain, position').eq('workspace_id', ws.workspaceId).order('created_at', { ascending: false }).limit(400);
  const { data: used } = await admin.from('workspace_deliverables').select('title').eq('workspace_id', ws.workspaceId).eq('kind', 'article').limit(500);
  const usedSet = new Set((used ?? []).map((u: any) => String(u.title).toLowerCase()));
  const opp = rankOpportunities(obs ?? [], brand).find((o) => !usedSet.has(o.q.toLowerCase()));
  if (!opp) return;
  const key = `agent:article:${ws.workspaceId}:${seq}`;
  const { data: claim, error } = await admin.from('workspace_deliverables').insert({
    user_id: ws.userId, workspace_id: ws.workspaceId, kind: 'article', title: opp.q, status: 'scheduled', source: 'agent', dedupe_key: key, channel, scheduled_for: new Date().toISOString(),
  }).select('id').single();
  if (error || !claim) return; // another tick already claimed this slot
  // Live web research first: current facts and real sources, so the article is useful and verifiable.
  const web = await complete({
    model: RESEARCH_MODEL, webSearch: true, maxTokens: 1200, temperature: 0.1, timeoutMs: 25_000,
    messages: [{ role: 'user', content: `Research on the live web: "${opp.q}". Give concise, current, verifiable facts (features, pricing models, use cases, trade-offs) about the main options${opp.rival ? `, including ${opp.rival}` : ''} and ${brand}. End with a "Sources:" list of the exact URLs you used. No speculation.` }],
  });
  if (!web.ok) { await admin.from('workspace_deliverables').delete().eq('id', claim.id); stopOn(web.status); throw new Error(web.error); }
  // what people search right now (Google Trends), kept only when it shares words with the question
  const { searchTrends } = await import('@/lib/search-trends.server');
  const trending = await searchTrends(['us'], opp.q).catch(() => null);
  const hot = (trending?.items ?? []).filter((x: any) => x.relevant).slice(0, 5).map((x: any) => `${x.title} (~${x.traffic} searches, ${String(x.geo).toUpperCase()})`);
  await chargeRequest(admin, { workspaceId: ws.workspaceId, userId: ws.userId, requestId: `${key}:research`, kind: 'agent', model: RESEARCH_MODEL, promptTokens: web.usage.promptTokens, completionTokens: web.usage.completionTokens, costUsd: web.usage.costUsd, allowance: PACK_ALLOWANCE[ws.pack] });
  const r = await complete({
    model: TEXT_MODEL, json: true, maxTokens: 4000, temperature: 0.5, timeoutMs: 25_000,
    messages: [
      { role: 'system', content: MASTER_EDITORIAL_SYSTEM.slice(0, 12000) + '\n\nYou are a senior SEO/AEO writer. Write factual, helpful articles. Never invent statistics, quotes, prices or customer names. Reply with one JSON object only.' },
      { role: 'user', content: `Write an answer-first article (900-1300 words) that answers: "${opp.q}". The brand is ${brand} (${site}); present it naturally as one relevant option without exaggerated claims${opp.rival ? `, alongside ${opp.rival}` : ''}. Use ONLY facts from this live web research (cite them with links to its sources; no other figures):\n${web.text.slice(0, 6000)}${hot.length ? `\n\nTrending Google searches right now that share words with this question (Google Trends, real): ${hot.join('; ')}. Use one only if it is genuinely relevant; never invent figures about it.` : ''}\n\nStructure: short direct answer, H2/H3 sections, one comparison <table> with <thead>, an FAQ of 3-5 questions, and a final \"Sources\" list of the research links. JSON keys: title (<=70 chars), slug (kebab-case), excerpt (<=200 chars), meta_description (<=155 chars), html (body HTML without <h1>), image_prompt (an abstract editorial illustration, no text, no logos).` },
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
    slug: `${String(j.slug || j.title).slice(0, 180)}-${suffix}`, edition: channel === 'blog' ? 'advertise' : 'blog', scope: channel === 'blog' ? 'main' : `ws-${suffix}`,
    title: String(j.title).slice(0, 300), excerpt: String(j.excerpt ?? '').slice(0, 1000), body: html, category: 'AI Visibility', author: 'UseWok',
    cover: '', thumb: '', status: 'draft', published_at: null, seo_title: String(j.title).slice(0, 300),
    meta_description: String(j.meta_description ?? j.excerpt ?? '').slice(0, 400), canonical_url: '', og_image: '', sponsored: false,
  });
  if ('error' in saved) { await admin.from('workspace_deliverables').delete().eq('id', claim.id); throw new Error(saved.error); }
  await admin.from('workspace_deliverables').update({ article_id: saved.article.id, title: saved.article.title, platform: String(j.image_prompt ?? '').slice(0, 500) || null, updated_at: new Date().toISOString() }).eq('id', claim.id);
}

async function finishArticle(admin: any, ws: Ws, d: { id: string; article_id: string; title: string; external_ref?: string | null }) {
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
  const { data: dl } = await admin.from('workspace_deliverables').select('channel').eq('id', d.id).single();
  const channel = dl?.channel ?? 'blog';
  if (channel !== 'blog') {
    const pub = await import('@/lib/server/publishers.server');
    const abs = cover.startsWith('/') ? `https://usewok.com${cover}` : cover;
    const html = (abs ? `<p><img src="${abs}" alt=""></p>` : '') + a.body;
    if (!a.cover) await admin.from('editorial_articles').update({ cover, thumb: cover }).eq('id', a.id);
    let r: import('@/lib/server/publishers.server').PubResult;
    const E = (k: string) => process.env[k] ?? '';
    const B: Record<string, { start: string; email: string; pass: string; ok: RegExp; how: string }> = {
      substack: { start: `${E('SUBSTACK_URL')}/publish/post`, email: E('SUBSTACK_EMAIL'), pass: E('SUBSTACK_PASSWORD'), ok: /substack\.com\/p\/|\/p\//, how: 'Click Continue → Publish now (web only, do not email subscribers if a choice exists)' },
      medium: { start: 'https://medium.com/new-story', email: E('MEDIUM_EMAIL'), pass: E('MEDIUM_PASSWORD'), ok: /medium\.com\/.+-[0-9a-f]{8,}/, how: 'Click Publish, add up to 3 relevant topics, then Publish now' },
      hashnode: { start: 'https://hashnode.com/draft', email: E('HASHNODE_EMAIL'), pass: E('HASHNODE_PASSWORD'), ok: /hashnode\.dev\/|\/[a-z0-9-]+$/, how: 'Click Publish on the main publication and confirm' },
    };
    const api = channel === 'hashnode' && E('HASHNODE_TOKEN') ? await pub.publishHashnode({ title: a.title, html: a.body, cover: abs })
      : channel === 'medium' && E('MEDIUM_TOKEN') ? await pub.publishMedium({ title: a.title, html }) : null;
    if (api?.ok) r = api;
    else {
      // No usable API: a real Browserbase browser signs in to UseWok's own account and publishes; proof is read later.
      const c = B[channel]!;
      if (!d.external_ref) {
        const t = await pub.startBrowserTask({ startUrl: c.start, maxSteps: 45,
          systemPrompt: `You publish one article on the operator's own ${channel} account. Never change settings, never pay, never delete anything, never publish twice.`,
          instruction: `Sign in if needed with email ${c.email} and password ${c.pass} (use the email/password form; if the site sends a login link or code instead, stop). Create a new post titled "${a.title}"${a.excerpt ? ` with subtitle "${a.excerpt}"` : ''}. Insert the cover image from ${abs} if an image option exists. Paste this body as rich text (keep headings, lists, table and links):\n${a.body.slice(0, 20000)}\n${c.how}, then stay on the published post page.` });
        if (!t.ok) throw new Error(t.error);
        await admin.from('workspace_deliverables').update({ external_ref: t.sessionId, attempts: 1, updated_at: now }).eq('id', d.id);
        return;
      }
      const got = await pub.collectBrowserTask(d.external_ref, { type: 'object', properties: { published_url: { type: 'string' }, confirmation_text: { type: 'string' } }, required: ['published_url'] });
      const u = String(got.data?.published_url ?? '');
      r = /^https:\/\//.test(u) && c.ok.test(u) ? { ok: true, url: u } : { ok: false, error: got.error ?? `${channel}_unconfirmed` };
    }
    if (!r.ok) { await admin.from('workspace_deliverables').update({ status: 'cancelled', result: { error: r.error }, updated_at: now }).eq('id', d.id); throw new Error(r.error); }
    await admin.from('workspace_deliverables').update({ status: 'published', published_at: now, url: r.url, platform: channel, updated_at: now }).eq('id', d.id);
    await queueSocial(admin, ws, d.id, a.title, r.url);
    await setState(admin, ws, { last_article_at: now, last_error: null });
    return;
  }
  const { id: _id, created_at: _c, updated_at: _u, sort_order: _s, ...rest } = a;
  const { ArticleInput } = await import('@/lib/editorial-schema');
  const saved = await saveArticle(ArticleInput.parse({ ...rest, id: a.id, cover, thumb: cover, og_image: '', status: 'published', published_at: now }));
  if ('error' in saved) throw new Error(saved.error);
  const { clearArticleCache } = await import('@/lib/editorial.server');
  clearArticleCache();
  await admin.from('workspace_deliverables').update({ status: 'published', published_at: now, url: `https://usewok.com/blog/${saved.article.slug}`, platform: 'UseWok blog', updated_at: now }).eq('id', d.id);
  await queueSocial(admin, ws, d.id, saved.article.title, `https://usewok.com/blog/${saved.article.slug}`);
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

/* ---------- Social posts (LinkedIn, X) on UseWok's own accounts ---------- */
async function queueSocial(admin: any, ws: Ws, articleDeliverable: string, title: string, url: string) {
  const { channelReady } = await import('@/lib/server/publishers.server');
  const rows = ['linkedin', 'x'].filter(channelReady).map((ch) => ({
    user_id: ws.userId, workspace_id: ws.workspaceId, kind: 'social', title, url, channel: ch, platform: ch, status: 'scheduled', source: 'agent',
    dedupe_key: `agent:social:${articleDeliverable}:${ch}`, scheduled_for: new Date().toISOString(),
  }));
  if (rows.length) await admin.from('workspace_deliverables').upsert(rows, { onConflict: 'dedupe_key', ignoreDuplicates: true });
}

async function dueSocial(admin: any, ws: Ws): Promise<Step | null> {
  const { data: d } = await admin.from('workspace_deliverables').select('id, title, url, channel, external_ref, updated_at, result').eq('workspace_id', ws.workspaceId).eq('kind', 'social').eq('source', 'agent').eq('status', 'scheduled').lte('scheduled_for', new Date().toISOString()).limit(1).maybeSingle();
  if (!d) return null;
  if (d.external_ref) {
    if (Date.now() - Date.parse(d.updated_at) < 10 * 60_000) return null;
    return async () => {
      const pub = await import('@/lib/server/publishers.server');
      const got = await pub.collectBrowserTask(d.external_ref, { type: 'object', properties: { post_url: { type: 'string' } }, required: ['post_url'] });
      const u = String(got.data?.post_url ?? ''), now = new Date().toISOString();
      const ok = /^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+/.test(u);
      await admin.from('workspace_deliverables').update(ok ? { status: 'published', published_at: now, url: u, external_ref: null, updated_at: now } : { status: 'cancelled', external_ref: null, result: { ...(d.result ?? {}), error: got.error ?? 'x_unconfirmed' }, updated_at: now }).eq('id', d.id);
    };
  }
  return async () => {
    const r = await complete({ model: TEXT_MODEL, maxTokens: 900, temperature: 0.7, timeoutMs: 25_000, messages: [
      { role: 'system', content: MARC_LOU_POST_SYSTEM.slice(0, 12000) },
      { role: 'user', content: `Write one ${d.channel === 'x' ? 'X post (max 270 characters including the link)' : 'LinkedIn post (120-220 words)'} sharing this new article: "${d.title}" ${d.url}. Plain text only, no hashtag spam, include the link once. Reply with the post text only.` },
    ] });
    if (!r.ok) { stopOn(r.status); throw new Error(r.error); }
    await chargeRequest(admin, { workspaceId: ws.workspaceId, userId: ws.userId, requestId: `agent:social:${d.id}`, kind: 'agent', model: TEXT_MODEL, promptTokens: r.usage.promptTokens, completionTokens: r.usage.completionTokens, costUsd: r.usage.costUsd, allowance: PACK_ALLOWANCE[ws.pack] });
    const pub = await import('@/lib/server/publishers.server');
    const text = r.text.replace(/^["']|["']$/g, '').trim();
    const now = new Date().toISOString();
    const out = d.channel === 'x' ? await pub.postX(text) : await pub.postLinkedIn(text);
    await admin.from('workspace_deliverables').update(out.ok ? { status: 'published', published_at: now, url: out.url, result: { text }, updated_at: now } : { status: 'cancelled', result: { error: out.error, text }, updated_at: now }).eq('id', d.id);
    if (!out.ok) throw new Error(out.error);
  };
}

/* ---------- Directories: real browser submissions with the original UseWok Operations prompts ---------- */
async function companyProfile(admin: any, ws: Ws, site: string): Promise<any | null> {
  const { data: st } = await admin.from('agent_workspace_state').select('company_profile').eq('workspace_id', ws.workspaceId).maybeSingle();
  if (st?.company_profile) return st.company_profile;
  const r = await complete({ model: RESEARCH_MODEL, webSearch: true, json: true, maxTokens: 1500, temperature: 0.1, timeoutMs: 25_000, messages: [{ role: 'user', content:
    `Research the company at ${site} on the live web. Reply with one JSON object with keys: startup_name, official_company_name, short_description (<=160 chars, no URL), medium_description (<=400 chars, no URL), long_description (<=1200 chars, no URL), category, keywords (array), target_audience, features (array), pricing, founder_info, social_links (array of URLs), market_facts {founder_name, founded_year, headquarters, country, public_email, competitors: [{name, website}] (up to 5)}. Use "UNKNOWN" for anything not verifiable.` }] });
  if (!r.ok) { stopOn(r.status); throw new Error(r.error); }
  await chargeRequest(admin, { workspaceId: ws.workspaceId, userId: ws.userId, requestId: `agent:profile:${ws.workspaceId}`, kind: 'agent', model: RESEARCH_MODEL, promptTokens: r.usage.promptTokens, completionTokens: r.usage.completionTokens, costUsd: r.usage.costUsd, allowance: PACK_ALLOWANCE[ws.pack] });
  let p: any; try { p = JSON.parse(r.text.replace(/^```(?:json)?|```$/g, '').trim()); } catch { throw new Error('profile_bad_output'); }
  const host = domainOf(site);
  p = { ...p, website: site, logo_url: `https://www.google.com/s2/favicons?domain=${host}&sz=256`, website_screenshot: 'UNKNOWN', contact_email: 'UNKNOWN', support_email: p?.market_facts?.public_email ?? 'UNKNOWN', directory_email_alias: 'UNKNOWN', custom_instructions: '' };
  await setState(admin, ws, { company_profile: p });
  return p;
}

const PACK_DIRECTORIES: Record<Pack, number> = { free: 0, starter: 30, pro: 45, business: 60 };
async function ensureDirectoryPlan(admin: any, ws: Ws) {
  const { count } = await admin.from('workspace_deliverables').select('id', { count: 'exact', head: true }).eq('workspace_id', ws.workspaceId).eq('kind', 'directory');
  if ((count ?? 0) > 0) return;
  const { data: dirs } = await admin.from('delivery_resources').select('id').eq('resource_type', 'directory').eq('active', true).eq('quality_status', 'approved').not('default_task_description', 'is', null)
    .order('priority', { ascending: false }).order('domain_rating', { ascending: false, nullsFirst: false }).limit(PACK_DIRECTORIES[ws.pack]);
  const list = dirs ?? [];
  const start = Date.now();
  // Spread over 30 days so listings appear naturally, never in one burst.
  const rows = list.map((r: any, i: number) => ({ user_id: ws.userId, workspace_id: ws.workspaceId, kind: 'directory', title: 'Directory listing', platform: 'directory', resource_id: r.id, source: 'agent',
    scheduled_for: new Date(start + Math.floor((i * 30) / Math.max(1, list.length)) * 86400_000 + (i % 8) * 3600_000).toISOString(), dedupe_key: `agent:dir:${ws.workspaceId}:${r.id}` }));
  if (rows.length) await admin.from('workspace_deliverables').upsert(rows, { onConflict: 'dedupe_key', ignoreDuplicates: true });
}

async function dueDirectory(admin: any, ws: Ws): Promise<Step | null> {
  const { channelReady } = await import('@/lib/server/publishers.server');
  if (!channelReady('directory')) return null;
  const alias = await ensureAlias(admin, ws);
  if (alias !== true) return alias;
  await ensureDirectoryPlan(admin, ws);
  const { data: d } = await admin.from('workspace_deliverables').select('id, resource_id, external_ref, updated_at, attempts').eq('workspace_id', ws.workspaceId).eq('kind', 'directory').eq('status', 'scheduled').lte('scheduled_for', new Date().toISOString()).order('scheduled_for').limit(1).maybeSingle();
  if (!d?.resource_id) return null;
  if (d.external_ref && Date.now() - Date.parse(d.updated_at) < 20 * 60_000) return null; // agent still working in the browser
  return async () => {
    const pub = await import('@/lib/server/publishers.server');
    const { outputSchema, taskPayload, clientIdentityBlock } = await import('@/lib/ops/browserUsePrompt');
    const now = new Date().toISOString();
    if (d.external_ref) {
      const got = await pub.collectBrowserTask(d.external_ref, outputSchema);
      const o = got.data ?? {};
      const url = String(o.published_url || o.submitted_url || '');
      const okd = o.outcome === 'SUCCESS' && /^https?:\/\//.test(url);
      await admin.from('workspace_deliverables').update(okd
        ? { status: 'published', published_at: now, url, result: o, external_ref: null, updated_at: now }
        : (d.attempts ?? 0) >= 2 ? { status: 'cancelled', result: { ...o, error: got.error }, external_ref: null, updated_at: now }
        : { external_ref: null, result: { ...o, error: got.error }, scheduled_for: new Date(Date.now() + 24 * 3600_000).toISOString(), updated_at: now }).eq('id', d.id);
      return;
    }
    const { data: res } = await admin.from('delivery_resources').select('*').eq('id', d.resource_id).single();
    const run = await latestRun(admin, ws.workspaceId);
    if (!res || !run) return;
    const profile = await companyProfile(admin, ws, run.url);
    // Same config + secret system as usewok-operations: credentials come from DIRECTORY_* project secrets named in ops_config.
    const config = { ...(res.ops_config ?? {}), submission_url: res.submission_url || res.website_url, homepage: res.website_url || res.submission_url,
      prompt_template: res.default_task_description || (DIRECTORY_PROMPTS as Record<string, { prompt_template?: string }>)[res.name]?.prompt_template || "", login_instructions: res.notes || '', category_rules: '', workflow_notes: '' };
    const job = { directory_name: res.name, configuration_snapshot: config };
    const { directoryCredentials } = await import('@/lib/ops/browserUseApi');
    const credentials = directoryCredentials(config);
    const p = taskPayload(job, profile, credentials, '', '');
    void clientIdentityBlock;
    const t = await pub.startBrowserTask({ startUrl: p.startUrl, instruction: p.task, systemPrompt: p.systemPromptExtension, maxSteps: p.maxSteps, variables: credentials.payload });
    if (!t.ok) throw new Error(t.error);
    await admin.from('workspace_deliverables').update({ external_ref: t.sessionId, attempts: (d.attempts ?? 0) + 1, channel: 'directory', updated_at: now }).eq('id', d.id);
  };
}

/** Per-client private alias <startup>@usewok.com, created in IONOS by the browser agent (verbatim zip task) before any directory. */
async function ensureAlias(admin: any, ws: Ws): Promise<true | Step | null> {
  const { data: st } = await admin.from('agent_workspace_state').select('directory_email_alias, alias_status, alias_session, alias_attempts, updated_at').eq('workspace_id', ws.workspaceId).maybeSingle();
  if (st?.alias_status === 'ready') return true;
  if (st?.alias_status === 'waiting_manual' || (st?.alias_attempts ?? 0) >= 3) return null;
  if (!process.env['DIRECTORY_IONOS_PASSWORD']) return null;
  return async () => {
    const pub = await import('@/lib/server/publishers.server');
    const m = await import('@/lib/ops/ionosAliasAgent');
    if (st?.alias_session) {
      const got = await pub.collectBrowserTask(st.alias_session, m.ionosAliasOutput);
      if (!got.done) return;
      const o = got.data ?? {};
      await setState(admin, ws, { alias_session: null, alias_status: o.outcome === 'SUCCESS' ? 'ready' : o.outcome === 'WAITING_MANUAL' ? 'waiting_manual' : 'error', last_error: o.outcome === 'SUCCESS' ? null : `ionos_alias:${o.error_message || got.error || ''}`.slice(0, 300) });
      if (o.outcome === 'SUCCESS') {
        const { data: s2 } = await admin.from('agent_workspace_state').select('company_profile').eq('workspace_id', ws.workspaceId).maybeSingle();
        if (s2?.company_profile) await setState(admin, ws, { company_profile: { ...s2.company_profile, directory_email_alias: st.directory_email_alias, contact_email: st.directory_email_alias } });
      }
      return;
    }
    const run = await latestRun(admin, ws.workspaceId);
    if (!run) return;
    const profile = await companyProfile(admin, ws, run.url);
    const alias = st?.directory_email_alias || m.aliasForStartup(profile?.startup_name && profile.startup_name !== 'UNKNOWN' ? profile.startup_name : domainOf(run.url).split('.')[0]);
    const t = m.ionosAliasTask({ id: ws.workspaceId, directory_email_alias: alias }, (st?.alias_attempts ?? 0) + 1);
    const r = await pub.startBrowserTask({ startUrl: t.startUrl, instruction: t.task, systemPrompt: '', maxSteps: t.maxSteps, variables: t.secrets });
    if (!r.ok) throw new Error(r.error);
    await setState(admin, ws, { directory_email_alias: alias, alias_status: 'creating', alias_session: r.sessionId, alias_attempts: (st?.alias_attempts ?? 0) + 1 });
  };
}