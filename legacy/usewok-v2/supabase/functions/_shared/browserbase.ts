// Browserbase master profile (one shared context: Google, directories, Medium). Session helpers and a minimal CDP
// client shared by the directory engine and the Medium publisher; only one of them may hold the profile at a time.
const BB = 'https://api.browserbase.com/v1';
const env = (k: string) => { const v = Deno.env.get(k); if (!v) throw new Error(`${k} missing`); return v; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function bb(path: string, init: RequestInit = {}) {
  const r = await fetch(`${BB}${path}`, { ...init, headers: { 'X-BB-API-Key': env('BROWSERBASE_API_KEY'), 'Content-Type': 'application/json' } });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`Browserbase ${r.status}: ${d?.message || d?.error || 'error'}`);
  return d;
}
export const releaseSession = (id: string) => bb(`/sessions/${id}`, { method: 'POST', body: JSON.stringify({ projectId: env('BROWSERBASE_PROJECT_ID'), status: 'REQUEST_RELEASE' }) }).catch(() => {});
export async function liveUrl(id: string) {
  const s = await bb(`/sessions/${id}`); if (s?.status && s.status !== 'RUNNING') return { running: false };
  const d = await bb(`/sessions/${id}/debug`); return { running: true, url: d?.debuggerFullscreenUrl || d?.debuggerUrl };
}
/** Keep-alive session on the master profile; an error leaves it open (20 min cap) for the human fix. */
export async function createSession() {
  const base = { projectId: env('BROWSERBASE_PROJECT_ID'), timeout: 1200, browserSettings: { context: { id: env('BROWSERBASE_CONTEXT_ID'), persist: true } } };
  try { return { ...(await bb('/sessions', { method: 'POST', body: JSON.stringify({ ...base, keepAlive: true }) })), keepAlive: true }; }
  catch (e) { if (!/40[03]/.test(String(e))) throw e; return { ...(await bb('/sessions', { method: 'POST', body: JSON.stringify(base) })), keepAlive: false }; }
}

export class Cdp {
  ws!: WebSocket; id = 0; pending = new Map<number, (v: any) => void>(); sid?: string;
  async open(url: string) {
    this.ws = new WebSocket(url);
    await new Promise((ok, ko) => { this.ws.onopen = ok; this.ws.onerror = () => ko(new Error('CDP connect failed')); });
    this.ws.onmessage = (e) => { const m = JSON.parse(String(e.data)); if (m.id && this.pending.has(m.id)) { this.pending.get(m.id)!(m); this.pending.delete(m.id); } };
    const { result } = await this.send('Target.getTargets', {}, false);
    const pages = result.targetInfos.filter((t: any) => t.type === 'page');
    const page = pages[pages.length - 1] || { targetId: (await this.send('Target.createTarget', { url: 'about:blank' }, false)).result.targetId };
    this.sid = (await this.send('Target.attachToTarget', { targetId: page.targetId, flatten: true }, false)).result.sessionId;
  }
  send(method: string, params: any = {}, scoped = true): Promise<any> {
    const id = ++this.id;
    return new Promise((ok, ko) => {
      const t = setTimeout(() => ko(new Error(`${method} timeout`)), 30000);
      this.pending.set(id, (m) => { clearTimeout(t); m.error ? ko(new Error(m.error.message)) : ok(m); });
      this.ws.send(JSON.stringify({ id, method, params, ...(scoped && this.sid ? { sessionId: this.sid } : {}) }));
    });
  }
  async eval(expr: string) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; }
  async goto(url: string) { await this.send('Page.navigate', { url }); await sleep(3500); }
  close() { try { this.ws.close(); } catch { /* closed */ } }
}

/** The master profile is busy when a directory run, a Medium job or a Medium sign-in window holds it. */
export async function masterProfileBusy(db: any, except: { directoryRun?: string; mediumJob?: string } = {}) {
  const recent = new Date(Date.now() - 20 * 60000).toISOString();
  const [{ data: runs }, { data: jobs }, { data: cfg }] = await Promise.all([
    db.from('directory_runs').select('id').or(`status.eq.running,and(status.eq.error,session_id.not.is.null,finished_at.gt.${recent})`).limit(5),
    db.from('medium_publish_jobs').select('id').eq('status', 'running').limit(5),
    db.from('admin_settings').select('value').eq('key', 'medium_publisher').maybeSingle(),
  ]);
  if ((runs || []).some((r: any) => r.id !== except.directoryRun)) return 'directory';
  if ((jobs || []).some((j: any) => j.id !== except.mediumJob)) return 'medium';
  const c = cfg?.value?.connect_session;
  if (c?.id && Date.parse(c.started_at || '') > Date.now() - 20 * 60000) return 'medium_sign_in';
  return null;
}
