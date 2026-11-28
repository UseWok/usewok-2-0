/**
 * Outbound publishing on UseWok's own accounts: Hashnode, Medium (APIs), LinkedIn and X (connector gateway),
 * Substack and directories (real browser via Browserbase/Stagehand). Server-only; secrets from process.env.
 */
const env = (k: string) => process.env[k] ?? '';
export type PubResult = { ok: true; url: string } | { ok: false; error: string; retry?: boolean };
const fail = async (r: Response, who: string): Promise<PubResult> => ({ ok: false, error: `${who}_${r.status}:${(await r.text().catch(() => '')).slice(0, 300)}`, retry: r.status >= 500 || r.status === 429 });

export function channelReady(ch: string): boolean {
  switch (ch) {
    case 'hashnode': return !!(env('BROWSERBASE_API_KEY') && env('HASHNODE_EMAIL') && env('HASHNODE_PASSWORD'));
    case 'medium': return !!(env('BROWSERBASE_API_KEY') && env('MEDIUM_EMAIL') && env('MEDIUM_PASSWORD'));
    case 'substack': return !!(env('BROWSERBASE_API_KEY') && env('SUBSTACK_URL') && env('SUBSTACK_EMAIL') && env('SUBSTACK_PASSWORD'));
    case 'linkedin': return !!(env('LOVABLE_API_KEY') && env('LINKEDIN_API_KEY'));
    // Official X API v2 (pay-per-use), OAuth 1.0a user context of UseWok's own account.
    case 'x': return !!(env('X_CONSUMER_KEY') && env('X_CONSUMER_SECRET') && env('X_ACCESS_TOKEN') && env('X_ACCESS_TOKEN_SECRET'));
    case 'directory': return !!env('BROWSERBASE_API_KEY');
    default: return false;
  }
}

export async function publishHashnode(a: { title: string; html: string; cover?: string }): Promise<PubResult> {
  const r = await fetch('https://gql.hashnode.com', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: env('HASHNODE_TOKEN') },
    body: JSON.stringify({ query: 'mutation P($input: PublishPostInput!){ publishPost(input:$input){ post{ url } } }',
      variables: { input: { title: a.title, contentMarkdown: a.html, publicationId: env('HASHNODE_PUBLICATION_ID'), tags: [], ...(a.cover ? { coverImageOptions: { coverImageURL: a.cover } } : {}) } } }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!r.ok) return fail(r, 'hashnode');
  const j = await r.json() as any;
  const url = j?.data?.publishPost?.post?.url;
  return url ? { ok: true, url } : { ok: false, error: 'hashnode:' + JSON.stringify(j?.errors ?? j).slice(0, 300) };
}

export async function publishMedium(a: { title: string; html: string }): Promise<PubResult> {
  const h = { authorization: `Bearer ${env('MEDIUM_TOKEN')}`, 'content-type': 'application/json', accept: 'application/json' };
  const me = await fetch('https://api.medium.com/v1/me', { headers: h, signal: AbortSignal.timeout(15_000) });
  if (!me.ok) return fail(me, 'medium');
  const id = (await me.json() as any)?.data?.id;
  const r = await fetch(`https://api.medium.com/v1/users/${id}/posts`, {
    method: 'POST', headers: h, signal: AbortSignal.timeout(25_000),
    body: JSON.stringify({ title: a.title, contentFormat: 'html', content: `<h1>${a.title}</h1>${a.html}`, publishStatus: 'public' }),
  });
  if (!r.ok) return fail(r, 'medium');
  const url = (await r.json() as any)?.data?.url;
  return url ? { ok: true, url } : { ok: false, error: 'medium_no_url' };
}

const GW = 'https://connector-gateway.lovable.dev';
export async function postLinkedIn(text: string): Promise<PubResult> {
  const h = { authorization: `Bearer ${env('LOVABLE_API_KEY')}`, 'X-Connection-Api-Key': env('LINKEDIN_API_KEY'), 'content-type': 'application/json' };
  const me = await fetch(`${GW}/linkedin/v2/userinfo`, { headers: h, signal: AbortSignal.timeout(15_000) });
  if (!me.ok) return fail(me, 'linkedin');
  const sub = (await me.json() as any)?.sub;
  const r = await fetch(`${GW}/linkedin/v2/ugcPosts`, {
    method: 'POST', headers: { ...h, 'X-Restli-Protocol-Version': '2.0.0' }, signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({ author: `urn:li:person:${sub}`, lifecycleState: 'PUBLISHED', specificContent: { 'com.linkedin.ugc.ShareContent': { shareCommentary: { text }, shareMediaCategory: 'NONE' } }, visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' } }),
  });
  if (!r.ok) return fail(r, 'linkedin');
  const id = r.headers.get('x-restli-id') ?? (await r.json().catch(() => ({})) as any)?.id;
  return { ok: true, url: id ? `https://www.linkedin.com/feed/update/${id}` : 'https://www.linkedin.com/feed/' };
}

const pct = (v: string) => encodeURIComponent(v).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
async function oauth1(method: string, url: string): Promise<string> {
  const o: Record<string, string> = { oauth_consumer_key: env('X_CONSUMER_KEY'), oauth_nonce: crypto.randomUUID().replace(/-/g, ''), oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)), oauth_token: env('X_ACCESS_TOKEN'), oauth_version: '1.0' };
  const params = Object.keys(o).sort().map((k) => `${pct(k)}=${pct(o[k]!)}`).join('&');
  const base = `${method}&${pct(url)}&${pct(params)}`;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`${pct(env('X_CONSUMER_SECRET'))}&${pct(env('X_ACCESS_TOKEN_SECRET'))}`), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const sig = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(base)))));
  o['oauth_signature'] = sig;
  return 'OAuth ' + Object.keys(o).sort().map((k) => `${pct(k)}="${pct(o[k]!)}"`).join(', ');
}

/** Posts on UseWok's own X account through the official paid API v2 (link preview card shows the article image). */
export async function postX(text: string): Promise<PubResult> {
  const url = 'https://api.x.com/2/tweets';
  const r = await fetch(url, { method: 'POST', headers: { authorization: await oauth1('POST', url), 'content-type': 'application/json' },
    body: JSON.stringify({ text: text.slice(0, 280) }), signal: AbortSignal.timeout(20_000) });
  if (!r.ok) return fail(r, 'x');
  const id = (await r.json() as any)?.data?.id;
  return id ? { ok: true, url: `https://x.com/i/web/status/${id}` } : { ok: false, error: 'x_no_id' };
}

/* ---------- Browserbase / Stagehand (real browser) ---------- */
const SH = 'https://api.stagehand.browserbase.com/v1';
const shHeaders = () => ({ 'x-bb-api-key': env('BROWSERBASE_API_KEY'), 'x-model-api-key': env('CheaperInference_API_KEY'), 'content-type': 'application/json', 'x-stream-response': 'false' });
const MODEL = () => ({ modelName: 'openai/gpt-5-mini', apiKey: env('CheaperInference_API_KEY'), baseURL: env('CheaperInference_BASE_URL') });

/** Starts a kept-alive browser session and launches the agent; returns the session id at once. */
export async function startBrowserTask(t: { startUrl: string; instruction: string; systemPrompt: string; maxSteps: number; variables?: Record<string, string> }): Promise<{ ok: true; sessionId: string } | { ok: false; error: string }> {
  const s = await fetch(`${SH}/sessions/start`, { method: 'POST', headers: shHeaders(), signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({ modelName: MODEL().modelName, browserbaseSessionCreateParams: { keepAlive: true, timeout: 3600, browserSettings: { solveCaptchas: false } } }) });
  if (!s.ok) return { ok: false, error: `browserbase_${s.status}:${(await s.text()).slice(0, 200)}` };
  const sessionId = (await s.json() as any)?.data?.sessionId;
  if (!sessionId) return { ok: false, error: 'browserbase_no_session' };
  await fetch(`${SH}/sessions/${sessionId}/navigate`, { method: 'POST', headers: shHeaders(), body: JSON.stringify({ url: t.startUrl }), signal: AbortSignal.timeout(20_000) }).catch(() => null);
  // The agent keeps running in the remote browser; the result is read later from the page with extract().
  void fetch(`${SH}/sessions/${sessionId}/agentExecute`, { method: 'POST', headers: shHeaders(),
    body: JSON.stringify({ agentConfig: { model: MODEL(), systemPrompt: t.systemPrompt }, executeOptions: { instruction: t.instruction, maxSteps: t.maxSteps, ...(t.variables && Object.keys(t.variables).length ? { variables: t.variables } : {}) } }) }).catch(() => null);
  return { ok: true, sessionId };
}

/** Reads the proof on the page the agent ended on, then closes the session. */
export async function collectBrowserTask(sessionId: string, schema: object): Promise<{ done: boolean; data?: any; error?: string }> {
  const st = await fetch(`https://api.browserbase.com/v1/sessions/${sessionId}`, { headers: { 'x-bb-api-key': env('BROWSERBASE_API_KEY') }, signal: AbortSignal.timeout(15_000) });
  if (!st.ok) return { done: true, error: `browserbase_status_${st.status}` };
  const status = (await st.json() as any)?.status;
  if (status !== 'RUNNING') return { done: true, error: `session_${String(status).toLowerCase()}` };
  const ex = await fetch(`${SH}/sessions/${sessionId}/extract`, { method: 'POST', headers: shHeaders(), signal: AbortSignal.timeout(25_000),
    body: JSON.stringify({ instruction: 'Report the submission outcome visible on this page: confirmation text, listing or confirmation URL, and status. Use NONE/UNCONFIRMED when nothing confirms it.', schema }) });
  const data = ex.ok ? (await ex.json() as any)?.data?.result ?? (await ex.json().catch(() => null)) : null;
  await fetch(`${SH}/sessions/${sessionId}/end`, { method: 'POST', headers: shHeaders() }).catch(() => null);
  return { done: true, data };
}
