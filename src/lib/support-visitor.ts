const COOKIE = 'uw-support-visitor';
/** An opaque browser secret, not an auth account or a client-selected user ID. */
export async function visitorIdentity(request: Request) {
  const found = request.headers.get('cookie')?.split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  const existing = found && /^[a-f0-9]{64}$/.test(found) ? found : null;
  const token = existing ?? Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('usewok-support:' + token)));
  const hex = Array.from(bytes.slice(0, 16), x => x.toString(16).padStart(2, '0')).join('');
  const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return { id, cookie: existing ? null : `${COOKIE}=${token}; Path=/api/support; HttpOnly; SameSite=Strict; Max-Age=31536000${secure}` };
}

export function sameOriginSupport(request: Request): boolean {
  const origin = request.headers.get('origin');
  return !!origin && origin === new URL(request.url).origin;
}

export function supportSeen(created: string, readAt: string | null): boolean {
  return !!readAt && Date.parse(readAt) >= Date.parse(created);
}