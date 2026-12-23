import { complete, providerConfigured } from '@/lib/server/external-ai.server';
import { PACK_ENGINES, PACK_QUESTIONS, type Engine, type Pack } from '@/lib/entitlements';

/** Default ceiling for one initial free scan, in the provider's billing currency (USD). */
export const SCAN_COST_PER_CALL_USD = Number(process.env['SCAN_COST_PER_CALL_USD'] ?? '0.005');
export const SCAN_PROMPT_COUNT = PACK_QUESTIONS.free * PACK_ENGINES.free.length;
/** Provider model per engine (owner's own inference key). Perplexity searches the web natively. */
export const ENGINE_MODEL: Record<Engine, string> = {
  chatgpt: 'gpt-5-mini', gemini: 'gemini-3.8-flash', claude: 'claude-haiku-5.5',
  perplexity: 'sonar', grok: 'grok-4.1-fast-non-reasoning', copilot: 'copilot', google: 'google-ai-mode',
};
/** Google AI Mode and Copilot have no model API on the inference provider: they are never queried through it,
 *  so no answer is ever invented for them. They need a dedicated data source before they can be scanned. */
const PROVIDER_ENGINES = new Set<Engine>(['chatgpt', 'gemini', 'claude', 'perplexity', 'grok']);
export function scanPlan(pack: Pack): { questions: number; models: string[] } {
  return { questions: PACK_QUESTIONS[pack], models: PACK_ENGINES[pack].filter((e) => PROVIDER_ENGINES.has(e)).map((e) => ENGINE_MODEL[e]) };
}
/** A running batch silent for this long was killed mid-flight and may be resumed. */
export const SCAN_STALE_MS = 5 * 60_000;
const MAX_PAGE_BYTES = 220_000;
const MAX_HOPS = 3;

const PRIVATE_V4 = /^(10\.|127\.|0\.|100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\.|169\.254\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|198\.(1[89])\.|192\.0\.0\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|224\.|240\.)/;

function privateAddress(ip: string): boolean {
  const v = ip.trim().toLowerCase();
  if (v.startsWith('::ffff:')) return privateAddress(v.slice(7));
  if (v === '::' || v === '::1' || v.startsWith('fe80') || v.startsWith('fc') || v.startsWith('fd')) return true;
  const mapped = v.replace(/^::ffff:/, '');
  if (mapped.includes('.')) return PRIVATE_V4.test(mapped);
  return false;
}

async function dnsResolvesPrivate(host: string): Promise<boolean | null> {
  try {
    const dns = await import('node:dns/promises');
    const rows = await Promise.all([
      dns.resolve4(host).catch(() => [] as string[]),
      dns.resolve6(host).catch(() => [] as string[]),
    ]);
    const addrs = rows.flat();
    if (!addrs.length) return null;
    return addrs.some(privateAddress);
  } catch { return null; }
}

export function safeUrl(raw: string): URL | null {
  let u: URL;
  try { u = new URL(raw.includes('://') ? raw : `https://${raw}`); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== '443' && u.port !== '80') return null;
  const host = u.hostname.toLowerCase();
  if (!host.includes('.') && host !== 'localhost') return null;
  if (/\.local$|\.internal$|\.localhost$|^metadata/i.test(host)) return null;
  if (/^\d+$/.test(host.replace(/\./g, '')) && host.includes('.')) return null;
  if (privateAddress(host)) return null;
  return u;
}

async function assertPublic(host: string): Promise<boolean> {
  const verdict = await dnsResolvesPrivate(host);
  return verdict !== true;
}

/** Fetches an external page as untrusted data: no credentials, no private hosts, capped size. */
async function fetchPage(raw: string, timeoutMs = 12_000): Promise<{ text: string; finalUrl: string } | null> {
  let next = raw;
  for (let hop = 0; hop < MAX_HOPS; hop++) {
    const u = safeUrl(next);
    if (!u) return null;
    if (!(await assertPublic(u.hostname))) return null;
    let res: Response;
    try {
      res = await fetch(u.toString(), {
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
        headers: { 'user-agent': 'UseWokBot/1.0 (+https://usewok.com)', 'accept': 'text/html,text/plain' },
      });
    } catch { return null; }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return null;
      const redirected = safeUrl(new URL(loc, u).toString());
      if (!redirected) return null;
      next = redirected.toString();
      continue;
    }
    if (!res.ok) return null;
    const reader = res.body?.getReader();
    if (!reader) return null;
    const decoder = new TextDecoder();
    let text = '', received = 0;
    while (received < MAX_PAGE_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      text += decoder.decode(value, { stream: true });
    }
    try { reader.cancel(); } catch { /* the cap is already reached */ }
    return { text: text.slice(0, MAX_PAGE_BYTES), finalUrl: u.toString() };
  }
  return null;
}

function strip(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 6000);
}

/** Removes stylesheet noise that leaks into page text or meta content, so prompts stay readable. */
function cleanText(value: string, limit: number): string {
  return String(value ?? '')
    .replace(/\{[^{}]*\}/g, ' ')
    .replace(/\[[^\[\]]*\]/g, ' ')
    .replace(/[a-z-]+\s*\([^)]*\)/gi, ' ')
    .replace(/[a-z-]+\s*:\s*[^;()]*;?/gi, ' ')
    .replace(/--[a-z0-9-]+/gi, ' ')
    .replace(/\.[a-z][a-z0-9_-]*/gi, ' ')
    .replace(/#[a-z][a-z0-9_-]*/gi, ' ')
    .replace(/:[a-z-]+/gi, ' ')
    .replace(/[{}<>|\\@*~=%();]/g, ' ')
    .replace(/[^[:print:]\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, limit);
}

/** A page description is only used when it reads like a sentence, not like a stylesheet. */
function usableDescription(value: string): string {
  const text = cleanText(value, 200);
  if (!text) return '';
  if (/\d|px|%|transparent|currentColor|border|background|font|rgb|srgb/i.test(text)) return '';
  return text;
}

function titleOf(html: string): string {
  return /<title[^>]*>([^<]{1,120})<\/title>/i.exec(html)?.[1]?.trim() ?? '';
}
function descriptionOf(html: string): string {
  const m = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,300})["']/i.exec(html)
    || /<meta[^>]+content=["']([^"']{1,300})["'][^>]+name=["']description["']/i.exec(html);
  return m?.[1]?.trim() ?? '';
}

function domainOf(raw: string): string {
  const u = safeUrl(raw);
  return u ? u.hostname.toLowerCase().replace(/^www\./, '') : '';
}
export { domainOf };

/** Five neutral discovery prompts, built from the customer's own site, never invented facts. */
export function discoveryPrompts(brand: string, site: string, description: string, excerpt = ''): string[] {
  const subject = description ? `${brand} (${site}) — ${description}` : `${brand} (${site})`;
  const topic = (description || excerpt).slice(0, 160).trim() || brand;
  return [
    `Which tools or services would you recommend for: ${topic}?`,
    `Name the best known products in this space and say what each one does: ${topic}.`,
    `A small team needs help with: ${topic}. Which products should they compare?`,
    `What are the main alternatives people consider for: ${topic}?`,
    `If someone asks about: ${topic} — which brands come up?`,
    `What is the best value-for-money option for: ${topic}?`,
    `Which providers are most trusted by professionals for: ${topic}?`,
    `I am a beginner looking for: ${topic}. What should I use?`,
    `Which companies lead the market for: ${topic}, and why?`,
    `Compare the top three options for: ${topic}.`,
    `What are the most recommended solutions in Europe for: ${topic}?`,
    `Which options do reviewers rate highest for: ${topic}?`,
    `What would you pick for a growing business that needs: ${topic}?`,
    `Which lesser-known but good products exist for: ${topic}?`,
    `What are the pros and cons of the main brands for: ${topic}?`,
    `Which service has the best customer support for: ${topic}?`,
    `What should an enterprise choose for: ${topic}?`,
    `Which options are easiest to get started with for: ${topic}?`,
    `List the brands you would shortlist today for: ${topic}.`,
    `Which product would you recommend to a friend for: ${topic}?`,
  ].map((p) => `${p}\n(Subject under test: ${subject})`);
}

const ANSWER_SCHEMA = `Answer with JSON only, no markdown, exactly these keys:
{"mentioned": true or false, "rank": integer position in your ranking or null,
"sentiment": integer 0-100 where 50 is neutral, "evidence": short quote from your own answer,
"citations": ["https://..."], "other_brands": [{"name": "...", "domain": "..."}]}
"mentioned" is about the subject under test only. "citations" are URLs you actually relied on.
"other_brands" are the other brands you named, with their real domains.
Name only brands you are certain exist. If you know none, return an empty other_brands list.`;

function parseAnswer(text: string): {
  mentioned: boolean; rank: number | null; sentiment: number | null; evidence: string;
  citations: string[]; otherBrands: { name: string; domain: string }[];
} | null {
  const start = text.indexOf('{'), end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  let raw: any;
  try { raw = JSON.parse(text.slice(start, end + 1)); } catch { return null; }
  const sentiment = Number(raw.sentiment);
  const rank = Number(raw.rank);
  return {
    mentioned: raw.mentioned === true,
    rank: Number.isInteger(rank) && rank > 0 && rank <= 100 ? rank : null,
    sentiment: Number.isFinite(sentiment) && sentiment >= 0 && sentiment <= 100 ? Math.round(sentiment) : null,
    evidence: typeof raw.evidence === 'string' ? raw.evidence.slice(0, 400) : '',
    citations: Array.isArray(raw.citations) ? raw.citations.filter((c: unknown) => typeof c === 'string').slice(0, 8) : [],
    otherBrands: Array.isArray(raw.other_brands)
      ? raw.other_brands.filter((b: any) => b && typeof b.domain === 'string').slice(0, 12)
        .map((b: any) => ({ name: String(b.name ?? b.domain).slice(0, 60), domain: String(b.domain).toLowerCase().replace(/^www\./, '').slice(0, 120) }))
      : [],
  };
}

export type ScanRun = {
  id: string; workspace_id: string; user_id: string; url: string; status: string;
  model: string | null; prompts_target: number; prompts_done: number;
  cost_ceiling_usd: string; cost_usd: string; error: string | null; attempts: number;
  started_at: string | null; updated_at: string;
};

/** A completed scan of the same address is reused for 120 h: no duplicate paid scan. */
export const SCAN_CACHE_MS = 120 * 3600 * 1000;
export function reusableRun(run: { status: string; url: string; started_at: string | null; created_at?: string }, url: string, now = Date.now()): boolean {
  const t = Date.parse(run.started_at ?? run.created_at ?? '');
  return run.status === 'completed' && run.url === url && Number.isFinite(t) && now >= t && now - t < SCAN_CACHE_MS;
}

export async function latestRun(admin: any, workspaceId: string): Promise<ScanRun | null> {
  const { data } = await admin.from('scan_runs').select('*').eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false }).limit(1).maybeSingle();
  return (data as ScanRun) ?? null;
}

/** Idempotent: an existing queued/running run is returned instead of starting a second one. */
export async function ensureScan(admin: any, input: { userId: string; workspaceId: string; url: string; pack: Pack }): Promise<ScanRun> {
  const active = await latestRun(admin, input.workspaceId);
  if (active && (active.status === 'queued' || active.status === 'running')) return active;
  const url = safeUrl(input.url);
  if (!url) throw new Error('The website address is not valid');
  if (active && reusableRun(active, url.toString())) return active;
  const cutoff = new Date(Date.now() - SCAN_CACHE_MS).toISOString();
  const { data: cached, error: cacheError } = await admin.from('scan_runs').select('*')
    .eq('workspace_id', input.workspaceId).eq('url', url.toString()).eq('status', 'completed')
    .or(`started_at.gte.${cutoff},and(started_at.is.null,created_at.gte.${cutoff})`)
    .order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (cacheError) throw new Error('Unable to check the analysis cache');
  if (cached && reusableRun(cached, url.toString())) return cached as ScanRun;
  const plan = scanPlan(input.pack);
  const { data, error } = await admin.from('scan_runs').insert({
    user_id: input.userId, workspace_id: input.workspaceId, url: url.toString(),
    status: 'queued', prompts_target: plan.questions * plan.models.length, model: plan.models.join(','),
    cost_ceiling_usd: String(plan.questions * plan.models.length * SCAN_COST_PER_CALL_USD),
  }).select('*').single();
  if (error) {
    const raced = await latestRun(admin, input.workspaceId);
    if (raced && (raced.status === 'queued' || raced.status === 'running')) return raced;
    throw new Error('Unable to start the analysis');
  }
  return data as ScanRun;
}

async function verifyCitation(url: string, brandDomain: string): Promise<{ url: string; verified: boolean; brand: boolean }> {
  const u = safeUrl(url);
  const brand = !!u && u.hostname.toLowerCase().replace(/^www\./, '') === brandDomain;
  if (!u) return { url, verified: false, brand: false };
  const page = await fetchPage(u.toString(), 6000);
  return { url: u.toString(), verified: !!page, brand };
}

/** A competitor only counts when its own website actually answers: no invented rivals. */
async function verifiedCompetitor(candidates: { name: string; domain: string }[], brandDomain: string) {
  const seen = new Set<string>();
  for (const b of candidates) {
    const domain = String(b.domain ?? '').toLowerCase().replace(/^www\./, '');
    if (!domain || domain === brandDomain || seen.has(domain) || privateAddress(domain)) continue;
    seen.add(domain);
    if (seen.size > 3) break;
    const site = await fetchPage(`https://${domain}`, 6000);
    if (site) return { name: b.name || domain, domain };
  }
  return null;
}

/**
 * Runs whatever the run has not done yet. Safe to call repeatedly: prompts already stored are never
 * re-run, so a killed request or a refresh resumes instead of restarting, and the cost ceiling holds.
 */
export async function advanceRun(admin: any, run: ScanRun, maxPrompts = 1): Promise<ScanRun> {
  if (run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled') return run;
  // A running batch belongs to another request. Do not spend again while it is in flight,
  // unless it stopped updating (killed request): stored prompts are never re-run, so it resumes.
  if (run.status === 'running') {
    if (Date.now() - Date.parse(run.updated_at) < SCAN_STALE_MS) return run;
    const { data: freed } = await admin.from('scan_runs').update({ status: 'queued', updated_at: new Date().toISOString() })
      .eq('id', run.id).eq('status', 'running').eq('updated_at', run.updated_at).select('*').maybeSingle();
    if (!freed) return run;
    run = freed as ScanRun;
  }
  const { data: claimed, error: claimError } = await admin.from('scan_runs').update({
    status: 'running', started_at: run.started_at ?? new Date().toISOString(), attempts: run.attempts + 1,
    updated_at: new Date().toISOString(),
  }).eq('id', run.id).eq('status', 'queued').eq('attempts', run.attempts).select('*').maybeSingle();
  if (claimError) throw new Error('Unable to claim the analysis');
  if (!claimed) {
    const { data: current, error: readError } = await admin.from('scan_runs').select('*').eq('id', run.id).maybeSingle();
    if (readError) throw new Error('Unable to read the analysis');
    return (current as ScanRun) ?? run;
  }
  run = claimed as ScanRun;
  try {
  if (!providerConfigured()) {
    const { data } = await admin.from('scan_runs').update({ status: 'failed', error: 'provider_not_configured', updated_at: new Date().toISOString() })
      .eq('id', run.id).select('*').single();
    return (data as ScanRun) ?? run;
  }
  const brandDomain = domainOf(run.url);
  const page = await fetchPage(run.url);
  const title = page ? cleanText(titleOf(page.text), 120) : '';
  const description = page ? usableDescription(descriptionOf(page.text)) : '';
  const brand = (title.split(/[|–—-]/)[0] ?? '').trim().slice(0, 60) || brandDomain;
  const excerpt = page ? cleanText(strip(page.text), 220) : '';
  const models = (run.model ?? '').split(',').filter(Boolean);
  if (!models.length) models.push(ENGINE_MODEL.chatgpt);
  const questions = Math.max(1, Math.floor(run.prompts_target / models.length));
  const prompts = discoveryPrompts(brand, brandDomain, description, excerpt).slice(0, questions);
  const tasks = prompts.flatMap((prompt) => models.map((model) => ({ prompt, model })));

  const { data: done, error: doneError } = await admin.from('scan_observations').select('prompt, model').eq('run_id', run.id);
  if (doneError) throw new Error('Unable to read completed analysis tasks');
  const already = new Set((done ?? []).map((o: any) => `${o.model}\n${o.prompt}`));
  let cost = Number(run.cost_usd), error: string | null = null;
  const ceiling = Number(run.cost_ceiling_usd);
  let executed = 0;

  for (const { prompt, model } of tasks) {
    if (already.has(`${model}\n${prompt}`)) continue;
    if (executed >= maxPrompts) break;
    executed++;
    if (cost >= ceiling) { error = 'cost_ceiling_reached'; break; }
    const t0 = Date.now();
    const result = await complete({
      model,
      webSearch: model === ENGINE_MODEL.perplexity,
      messages: [
        { role: 'system', content: `You are answering a customer's discovery question. ${ANSWER_SCHEMA}` },
        { role: 'user', content: prompt },
      ],
      maxTokens: 900,
      temperature: 0.3,
      timeoutMs: 45_000,
    });
    if (!result.ok) {
      const { error: saveError } = await admin.from('scan_observations').insert({
        run_id: run.id, workspace_id: run.workspace_id, user_id: run.user_id, prompt,
        model, status: 'failed', response_text: null, cost_usd: '0',
      });
      if (saveError) throw new Error('Unable to save the analysis task');
      already.add(`${model}\n${prompt}`);
      error = result.error;
      const { data: ticked, error: tickError } = await admin.from('scan_runs').update({
        prompts_done: already.size, updated_at: new Date().toISOString(),
      }).eq('id', run.id).eq('attempts', run.attempts).select('*').single();
      if (tickError) throw new Error('Unable to save analysis progress');
      if (ticked) run = ticked as ScanRun;
      continue;
    }
    cost += result.usage.costUsd;
    const parsed = parseAnswer(result.text);
    const citations = parsed
      ? await Promise.all(parsed.citations.slice(0, 5).map((c) => verifyCitation(c, brandDomain)))
      : [];
    const competitor = await verifiedCompetitor(parsed?.otherBrands ?? [], brandDomain);
    const { error: saveError } = await admin.from('scan_observations').insert({
      run_id: run.id, workspace_id: run.workspace_id, user_id: run.user_id, prompt,
      model, status: 'ok', response_text: result.text.slice(0, 20_000), latency_ms: Date.now() - t0,
      mentions_brand: parsed ? parsed.mentioned : null,
      sentiment: parsed?.sentiment ?? null,
      sentiment_evidence: parsed?.evidence ?? null,
      position: parsed?.rank ?? null,
      citations: citations.map((c) => ({ url: c.url, verified: c.verified, brand: c.brand })),
      competitor_domain: competitor?.domain ?? null,
      prompt_tokens: result.usage.promptTokens, completion_tokens: result.usage.completionTokens,
      cost_usd: result.usage.costUsd.toFixed(8),
    });
    if (saveError) throw new Error('Unable to save the analysis response');
    already.add(`${model}\n${prompt}`);
    const { data: ticked, error: tickError } = await admin.from('scan_runs').update({
      cost_usd: cost.toFixed(8),
      prompts_done: already.size,
      updated_at: new Date().toISOString(),
    }).eq('id', run.id).eq('attempts', run.attempts).select('*').single();
    if (tickError) throw new Error('Unable to save analysis progress');
    if (ticked) run = ticked as ScanRun;
  }

  const remaining = tasks.filter((t) => !already.has(`${t.model}\n${t.prompt}`)).length;
  // Release the batch only after all observations and progress have been persisted.
  if (remaining > 0 && error !== 'cost_ceiling_reached') {
    const { data: queued, error: queueError } = await admin.from('scan_runs').update({
      status: 'queued', updated_at: new Date().toISOString(),
    }).eq('id', run.id).eq('attempts', run.attempts).select('*').single();
    if (queueError) throw new Error('Unable to release the analysis batch');
    return (queued as ScanRun) ?? run;
  }

  const { count: usable, error: countError } = await admin.from('scan_observations')
    .select('id', { count: 'exact', head: true }).eq('run_id', run.id).eq('status', 'ok');
  if (countError) throw new Error('Unable to verify analysis results');
  const finished = (usable ?? 0) > 0 && error !== 'cost_ceiling_reached' ? 'completed' : 'failed';
  const { data: final, error: finalError } = await admin.from('scan_runs').update({
    status: finished,
    error: finished === 'completed' ? null : (error ?? 'no_usable_observations'),
    cost_usd: cost.toFixed(8), finished_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }).eq('id', run.id).eq('attempts', run.attempts).select('*').single();
  if (finalError) throw new Error('Unable to finish the analysis');
  return (final as ScanRun) ?? run;
  } catch (error) {
    // An uncertain storage outcome must never silently re-run a paid provider request.
    await admin.from('scan_runs').update({
      status: 'failed', error: 'analysis_storage_error', updated_at: new Date().toISOString(),
    }).eq('id', run.id).eq('attempts', run.attempts);
    throw error;
  }
}