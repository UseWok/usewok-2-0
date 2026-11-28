// A Google account seen for the first time is "unknown": it goes through onboarding,
// whichever page (login or signup) started the sign-in. Known accounts go straight to the workspace.
export const NEW_ACCOUNT_WINDOW_MS = 10 * 60 * 1000;

export function destinationAfterAuth(user: { created_at?: string; last_sign_in_at?: string | null }, now = Date.now()): string {
  const created = Date.parse(user.created_at ?? '');
  if (!Number.isFinite(created)) return '/workspace';
  const lastSignIn = Date.parse(user.last_sign_in_at ?? '');
  const firstSession = !Number.isFinite(lastSignIn) || Math.abs(lastSignIn - created) < 60_000;
  return firstSession && now - created < NEW_ACCOUNT_WINDOW_MS ? '/onboarding' : '/workspace';
}
