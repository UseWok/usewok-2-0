import { accountCaller, accountAccess, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { serveStaticPage, browserAuthConfig, SNIPPET_VERSION } from '@/lib/static-page';

const HTML_SIG = new Map<string, string>();
async function sha(text: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
}

// The original interface is returned only after server-side access checks.
// A browser-only session is first exchanged for an HttpOnly, same-origin cookie.
export async function accountPage(request: Request, file: string, kind: 'workspace' | 'onboarding', options: Parameters<typeof serveStaticPage>[2] = {}) {
  const c = await accountCaller(request);
  if (!c) {
    const target = new URL(request.url).pathname + new URL(request.url).search;
    return new Response(`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>UseWok — Signing in</title></head><body>${browserAuthConfig()}<script>window.ttBootstrapTarget=${JSON.stringify(target).replace(/</g, '\\u003c')};</script><script src="/usewok-session.js?v=2"></script></body></html>`, { headers: { ...PRIVATE_HEADERS, 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, noimageindex' } });
  }
  const path = new URL(request.url).pathname;
  // Every access check runs at once (one round trip instead of three in a row).
  // Server-side scan readiness: while the initial analysis is still running the workspace document
  // is not served, and the waiting screen is kept instead of bouncing to the closed workspace.
  const wsId = kind === 'workspace' && path !== '/workspace' ? path.split('/')[2] ?? '' : null;
  const [access, run, owned] = await Promise.all([
    accountAccess(c, kind === 'workspace'),
    c.profile.workspace_id ? import('@/lib/server/scan.server').then(({ latestRun }) => latestRun(c.admin, c.profile.workspace_id!)) : Promise.resolve(null),
    wsId === null ? Promise.resolve(null) : c.admin.from('organizations').select('id').eq('id', wsId).eq('customer_owner_id', c.user.id).eq('active', true).maybeSingle(),
  ]);
  const scanPending = !!run && (run.status === 'queued' || run.status === 'running');
  if (scanPending && !c.isAdmin && kind === 'workspace') {
    return new Response(null, { status: 303, headers: { ...PRIVATE_HEADERS, location: '/onboarding-ready' } });
  }
  if (access.redirect && (kind === 'workspace' || !access.redirect.startsWith(path + '#') && access.redirect !== path)) return new Response(null, { status: 303, headers: { ...PRIVATE_HEADERS, location: access.redirect } });
  if (kind === 'onboarding' && access.completed && !scanPending) return new Response(null, { status: 303, headers: { ...PRIVATE_HEADERS, location: '/workspace' } });
  // An unknown or foreign workspace address returns the signed-in account to its own workspace (never another customer's).
  if (owned && (owned.error || !owned.data)) return new Response(null, { status: 303, headers: { ...PRIVATE_HEADERS, location: '/workspace' } });
  const head = `<script>window.ttInitialAccess=${JSON.stringify(access).replace(/</g, '\\u003c')};localStorage.setItem('tt-lang',${JSON.stringify(access.language)});localStorage.setItem('tt-wsid',${JSON.stringify(access.workspaceId)});</script>`;
  // Version tag of exactly this account's page: same code + same access → the device keeps its copy (304),
  // still answered only after every check above.
  let sig = options.html ? HTML_SIG.get(file) : '';
  if (options.html && !sig) { sig = await sha(options.html); HTML_SIG.set(file, sig); }
  const tag = `W/"${await sha([SNIPPET_VERSION, file, options.version ?? '', sig, request.headers.get('cf-ipcountry') ?? '', head, options.headSnippet ?? '', options.snippet ?? ''].join('|'))}"`;
  if (request.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers: { ...PRIVATE_HEADERS, etag: tag } });
  const response = await serveStaticPage(request, file, { ...options, headSnippet: head + (options.headSnippet ?? '') });
  response.headers.set('cache-control', 'private, no-store');
  response.headers.set('etag', tag);
  return response;
}