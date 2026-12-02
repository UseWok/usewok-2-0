import { accessDestination, explicitLanguage } from '@/lib/access-policy';

export const ACCESS_COOKIE = 'uw_access';
export const PRIVATE_HEADERS = { 'cache-control': 'private, no-store' };

export function requestToken(request: Request): string {
  const bearer = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (bearer) return bearer;
  if (request.method !== 'GET') return '';
  const value = request.headers.get('cookie')?.split(';').map((v) => v.trim()).find((v) => v.startsWith(`${ACCESS_COOKIE}=`))?.slice(ACCESS_COOKIE.length + 1);
  return value ? decodeURIComponent(value) : '';
}
export function accessCookie(request: Request, token = ''): string {
  return `${ACCESS_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${token ? 3600 : 0}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
}
export async function accountCaller(request: Request) {
  const token = requestToken(request);
  if (!token) return null;
  const { supabaseAdmin: admin } = await import('@/integrations/supabase/client.server');
  const { data, error } = await admin.auth.getUser(token);
  if (error) {
    const status = (error as { status?: number }).status;
    if (status === 401 || status === 403) return null;
    throw error;
  }
  if (!data.user) return null;
  let claims: { session_id?: string; exp?: number };
  try { claims = JSON.parse(atob((token.split('.')[1] ?? '').replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
  if (!claims.session_id || !claims.exp) return null;
  const [{ data: revoked, error: rErr }, { data: profile, error: pErr }, { data: role, error: roleErr }] = await Promise.all([
    admin.from('revoked_sessions').select('session_id').eq('session_id', claims.session_id).maybeSingle(),
    admin.from('profiles').select('id, active, preferences, workspace_id, display_name').eq('id', data.user.id).maybeSingle(),
    admin.from('user_roles').select('role').eq('user_id', data.user.id).eq('role', 'admin').maybeSingle(),
  ]);
  if (rErr) throw rErr;
  if (pErr) throw pErr;
  if (roleErr) throw roleErr;
  if (revoked || !profile?.active) return null;
  return { user: data.user, admin, profile, isAdmin: !!role, token, sessionId: claims.session_id, expiresAt: new Date(claims.exp * 1000).toISOString() };
}
export async function accountAccess(c: NonNullable<Awaited<ReturnType<typeof accountCaller>>>, workspace = true) {
  const [{ data: state, error }, { data: gate, error: gateErr }] = await Promise.all([
    c.admin.from('onboarding_state').select('answers, step, completed_at').eq('user_id', c.user.id).maybeSingle(),
    c.admin.from('site_gate').select('coming_soon').eq('id', 1).maybeSingle(),
  ]);
  if (error || gateErr) throw new Error('Unable to verify account access');
  const redirect = accessDestination({ admin: c.isAdmin, comingSoon: gate?.coming_soon ?? true, completed: !!state?.completed_at, step: state?.step ?? 0, workspace });
  const prefs = c.profile.preferences as Record<string, unknown> | null;
  return { redirect, completed: !!state?.completed_at, step: state?.step ?? 0, answers: state?.answers ?? {}, language: explicitLanguage(prefs?.['language']), admin: c.isAdmin, workspaceId: c.profile.workspace_id };
}

export async function requireWorkspaceOperation(request: Request): Promise<Response | null> {
  const c = await accountCaller(request);
  if (!c) return Response.json({ error: 'unauthorized' }, { status: 401, headers: PRIVATE_HEADERS });
  const a = await accountAccess(c);
  return a.redirect ? Response.json({ error: 'restricted', redirect: a.redirect }, { status: 403, headers: PRIVATE_HEADERS }) : null;
}