import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export class AuthHttpError extends Error {
  status: number;
  retryAfter?: number;

  constructor(message: string, status = 400, retryAfter?: number) {
    super(message);
    this.status = status;
    if (retryAfter !== undefined) this.retryAfter = retryAfter;
  }
}

let adminClient: SupabaseClient<Database> | null = null;
let publicClient: SupabaseClient<Database> | null = null;

function admin(): SupabaseClient<Database> {
  if (adminClient) return adminClient;
  adminClient = createClient<Database>(
    process.env['SUPABASE_URL']!,
    process.env['SUPABASE_SERVICE_ROLE_KEY']!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return adminClient;
}

function publicAuth(): SupabaseClient<Database> {
  if (publicClient) return publicClient;
  const url = process.env['SUPABASE_URL']!;
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
  publicClient = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) {
          headers.delete('Authorization');
        }
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  return publicClient;
}

export function normalizeEmail(value: unknown): string {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AuthHttpError('Enter a valid email address.');
  }
  return email;
}

export function normalizeToken(value: unknown): string {
  const token = typeof value === 'string' ? value : '';
  if (!/^\d{6}$/.test(token)) throw new AuthHttpError('Enter the 6-digit code.');
  return token;
}

export async function requestEmailCode(email: string) {
  const now = new Date();
  const { data: latest, error: latestError } = await admin()
    .from('email_auth_challenges')
    .select('id, resend_after')
    .eq('email', email)
    .is('consumed_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latestError) throw new AuthHttpError('Unable to send a code right now.', 500);

  if (latest && new Date(latest.resend_after).getTime() > now.getTime()) {
    const retryAfter = Math.max(1, Math.ceil((new Date(latest.resend_after).getTime() - now.getTime()) / 1000));
    throw new AuthHttpError(`Please wait ${retryAfter} seconds before requesting another code.`, 429, retryAfter);
  }

  const expiresAt = new Date(now.getTime() + 600_000).toISOString();
  const resendAfter = new Date(now.getTime() + 60_000).toISOString();
  const { data: challenge, error: insertError } = await admin()
    .from('email_auth_challenges')
    .insert({ email, expires_at: expiresAt, resend_after: resendAfter })
    .select('id')
    .single();
  if (insertError) throw new AuthHttpError('Unable to send a code right now.', 500);

  const { error } = await publicAuth().auth.signInWithOtp({
    email,
    // The email code both creates a new account and signs in an existing one.
    options: { shouldCreateUser: true },
  });
  if (error) {
    await admin().from('email_auth_challenges').update({ consumed_at: now.toISOString() }).eq('id', challenge.id);
    const retryAfter = error.status === 429 ? 60 : undefined;
    throw new AuthHttpError(error.message, error.status === 429 ? 429 : 400, retryAfter);
  }

  return { ok: true as const, expiresIn: 600, resendAfter: 60 };
}

export const OTP_TYPES = ['email', 'magiclink', 'signup'] as const;

export async function verifyEmailCodeSession(email: string, token: string) {
  const { data: challenge, error: challengeError } = await admin()
    .from('email_auth_challenges')
    .select('id, expires_at, attempts, consumed_at')
    .eq('email', email)
    .is('consumed_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (challengeError) throw new AuthHttpError('Unable to verify this code right now.', 500);
  if (!challenge) throw new AuthHttpError('Invalid or expired code. Request a new one.');
  if (challenge.consumed_at || new Date(challenge.expires_at).getTime() <= Date.now()) {
    throw new AuthHttpError('This code has expired. Request a new one.');
  }
  if (challenge.attempts >= 5) throw new AuthHttpError('Too many attempts. Request a new code.', 429);

  // The same 6-digit code is issued as a sign-up code for a new address and as a sign-in code for an existing
  // account; check it against each kind so the code from the email is always accepted.
  let data: Awaited<ReturnType<SupabaseClient<Database>['auth']['verifyOtp']>>['data'] = { user: null, session: null };
  let error: unknown = null;
  for (const type of OTP_TYPES) {
    const result = await publicAuth().auth.verifyOtp({ email, token, type });
    data = result.data;
    error = result.error;
    if (!error && data.session) break;
  }
  if (error || !data.session) {
    await admin().from('email_auth_challenges').update({ attempts: challenge.attempts + 1 }).eq('id', challenge.id);
    throw new AuthHttpError('Invalid or expired code. Check the digits and try again.');
  }

  const { error: consumedError } = await admin().from('email_auth_challenges')
    .update({ consumed_at: new Date().toISOString() }).eq('id', challenge.id).is('consumed_at', null);
  if (consumedError) throw new AuthHttpError('Unable to finish sign-in right now.', 500);
  return { user: data.user ?? data.session.user, session: data.session };
}

export async function verifyEmailCode(email: string, token: string) {
  const { session: verifiedSession } = await verifyEmailCodeSession(email, token);

  return {
    session: {
      access_token: verifiedSession.access_token,
      refresh_token: verifiedSession.refresh_token,
    },
    next: await (async () => {
      const { accountCaller, accountAccess } = await import('@/lib/account-access.server');
      const c = await accountCaller(new Request('https://usewok.com/api/access', { headers: { authorization: `Bearer ${verifiedSession.access_token}` } }));
      if (!c) throw new AuthHttpError('Unable to finish sign-in right now.', 500);
      return (await accountAccess(c)).redirect ?? '/workspace';
    })(),
  };
}

// An account created during this code exchange (codes live 10 minutes) is new: it goes through onboarding.
export const NEW_EMAIL_ACCOUNT_WINDOW_MS = 15 * 60 * 1000;
export function destinationAfterEmailCode(createdAt: string | undefined, now = Date.now()): '/onboarding' | '/workspace' {
  const created = Date.parse(createdAt ?? '');
  return Number.isFinite(created) && now - created < NEW_EMAIL_ACCOUNT_WINDOW_MS ? '/onboarding' : '/workspace';
}
