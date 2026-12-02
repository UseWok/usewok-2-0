import { beforeEach, describe, expect, it, vi } from 'vitest';
const state = vi.hoisted(() => ({ active: true, revoked: false, authError: false, profileError: false }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: {
  auth: { getUser: async () => state.authError ? { data: { user: null }, error: { status: 500, message: 'temporary' } } : { data: { user: { id: 'disposable-user' } }, error: null } },
  from: (table: string) => {
    const query = {
      select: () => query, eq: () => query,
      maybeSingle: async () => ({ error: table === 'profiles' && state.profileError ? { message: 'temporary' } : null, data: table === 'profiles' ? { id: 'disposable-user', active: state.active, workspace_id: 'workspace' } : table === 'revoked_sessions' && state.revoked ? { session_id: 'revoked' } : null }),
    };
    return query;
  },
} }));
import { accountCaller } from '@/lib/account-access.server';
function request() {
  const claims = btoa(JSON.stringify({ session_id: 'session', exp: Math.floor(Date.now() / 1000) + 60 }));
  return new Request('https://example.test/api/account', { headers: { authorization: `Bearer header.${claims}.signature` } });
}
describe('Deleted-account and logout session boundaries', () => {
  beforeEach(() => { state.active = true; state.revoked = false; state.authError = false; state.profileError = false; });
  it('rejects a closed account immediately even with an unexpired token', async () => { state.active = false; expect(await accountCaller(request())).toBeNull(); });
  it('rejects a revoked sign-out session', async () => { state.revoked = true; expect(await accountCaller(request())).toBeNull(); });
  it('accepts an active account with a non-revoked session', async () => { expect((await accountCaller(request()))?.user.id).toBe('disposable-user'); });
  it('does not turn a temporary auth service error into a sign-out', async () => { state.authError = true; await expect(accountCaller(request())).rejects.toMatchObject({ status: 500 }); });
  it('does not turn a temporary profile read error into a sign-out', async () => { state.profileError = true; await expect(accountCaller(request())).rejects.toMatchObject({ message: 'temporary' }); });
});