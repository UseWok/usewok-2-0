import { accountCaller, accountAccess, PRIVATE_HEADERS } from '@/lib/account-access.server';
import { serveStaticPage, browserAuthConfig } from '@/lib/static-page';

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
  const response = await serveStaticPage(request, file, { ...options, headSnippet: head + (options.headSnippet ?? '') });
  response.headers.set('cache-control', 'private, no-store');
  response.headers.delete('etag');
  return response;
}