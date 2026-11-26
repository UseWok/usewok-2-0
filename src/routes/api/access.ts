import { createFileRoute } from '@tanstack/react-router';
import { accountCaller, accountAccess, accessCookie, PRIVATE_HEADERS } from '@/lib/account-access.server';

async function status(request: Request, cookie: boolean) {
  if (cookie && (!request.headers.get('authorization') || (request.headers.get('origin') && request.headers.get('origin') !== new URL(request.url).origin))) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  const c = await accountCaller(request);
  if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: { ...PRIVATE_HEADERS, 'set-cookie': accessCookie(request) } });
  const a = await accountAccess(c);
  return Response.json(a, { headers: { ...PRIVATE_HEADERS, ...(cookie ? { 'set-cookie': accessCookie(request, c.token) } : {}) } });
}
export const Route = createFileRoute('/api/access')({ server: { handlers: {
  GET: ({ request }) => status(request, false),
  POST: ({ request }) => status(request, true),
} } });