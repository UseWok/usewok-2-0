import { createClient } from '@supabase/supabase-js';
import { brokeredPreviewStorage } from '@/integrations/supabase/previewAuthStorage';
import type { Session } from '@supabase/supabase-js';

type Access = { redirect: string | null; completed: boolean; step: number; answers: Record<string, unknown>; language: string; admin: boolean; workspaceId: string };
declare global {
  interface Window {
    ttSession: () => Session | null;
    ttToken: () => string;
    ttAuthReady: Promise<Access | null>;
    ttSignOutClean: () => Promise<void>;
    ttSignOut: () => Promise<void>;
    ttAccountDeleted: () => Promise<void>;
    ttAccess?: Access;
    ttInitialAccess?: Access;
    ttBootstrapTarget?: string;
  }
}
let current: Session | null = null;
let signingOut: Promise<void> | null = null;
const config = window.__USEWOK_AUTH__;
if (!config) throw new Error('Authentication configuration is missing');
const supabase = createClient(config.url, config.key, { auth: { storage: brokeredPreviewStorage(), persistSession: true, autoRefreshToken: true } });
window.ttSession = () => current;
window.ttToken = () => current?.access_token ?? '';
const keep = new Set(['tt-lang', 'tt-appearance', 'tt-visitor']);
function clearPrivateData() {
  for (const key of Object.keys(localStorage)) {
    if ((/^tt[-_]/.test(key) && !keep.has(key)) || /^sb-.+-auth-token/.test(key) || /^usewok\./.test(key) || key === 'uw.after-auth') localStorage.removeItem(key);
  }
  sessionStorage.clear();
  window.dispatchEvent(new Event('uw:signed-out'));
}
async function signOut() {
  if (signingOut) return signingOut;
  signingOut = (async () => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token ?? current?.access_token;
    current = null;
    supabase.auth.stopAutoRefresh();
    // Server revocation is best effort: local termination must never be blocked by it.
    await fetch('/api/account', { method: 'DELETE', headers: token ? { authorization: `Bearer ${token}` } : {}, cache: 'no-store', credentials: 'same-origin' }).catch(() => null);
    await supabase.removeAllChannels().catch(() => null);
    await supabase.auth.signOut({ scope: 'local' }).catch(() => null);
    clearPrivateData();
    try { new BroadcastChannel('uw-auth').postMessage('signed-out'); } catch { /* unsupported */ }
    if ('caches' in window) await Promise.all((await caches.keys()).filter((k) => k.startsWith('uw-sw-')).map((k) => caches.delete(k)));
    location.replace('/login');
  })().catch(() => { clearPrivateData(); location.replace('/login'); });
  return signingOut;
}
window.ttSignOutClean = signOut;
window.ttSignOut = signOut;
window.ttAccountDeleted = async () => {
  current = null;
  await supabase.removeAllChannels();
  await supabase.auth.signOut({ scope: 'local' });
  clearPrivateData();
  if ('caches' in window) await Promise.all((await caches.keys()).filter((k) => k.startsWith('uw-sw-')).map((k) => caches.delete(k)));
  location.replace('/login');
};
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target.closest('[data-testid="logout-button"],[data-tt-ms-logout]') : null;
  if (!target) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  void signOut();
}, true);
// Other tabs and back/forward cache restores must not keep a signed-out page alive.
try { new BroadcastChannel('uw-auth').onmessage = () => { current = null; if (window.ttBootstrapTarget || window.ttAccess) location.replace('/login'); }; } catch { /* unsupported */ }
window.addEventListener('pageshow', (e) => { if (e.persisted && window.ttAccess) void supabase.auth.getSession().then(({ data }) => { if (!data.session) location.replace('/login'); }); });
supabase.auth.onAuthStateChange((event, session) => {
  current = session;
  if (event === 'SIGNED_OUT') { current = null; clearPrivateData(); }
});
window.ttAuthReady = (async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) { if (window.ttBootstrapTarget) location.replace('/login'); return null; }
  current = session;
  // The protected document was already authenticated and authorized on the server. Reuse that result
  // instead of repeating the same auth/profile/role/access requests in the browser on every refresh.
  const initial = window.ttInitialAccess;
  if (initial) {
    window.ttAccess = initial;
    localStorage.setItem('tt-lang', initial.language);
    return initial;
  }
  // /api/access performs the server-side user validation; a second browser getUser/getSession was redundant.
  const response = await fetch('/api/access', { method: 'POST', headers: { authorization: `Bearer ${current.access_token}` }, cache: 'no-store' });
  // Only an explicit authentication rejection ends the local session. A network/Cloud error must not sign anyone out.
  if (response.status === 401) { await supabase.auth.signOut({ scope: 'local' }); clearPrivateData(); if (window.ttBootstrapTarget) location.replace('/login'); return null; }
  if (!response.ok) throw new Error('Account access is temporarily unavailable');
  const access = await response.json() as Access;
  window.ttAccess = access;
  // Cloud language is authoritative for an account. A first-time account defaults to English.
  localStorage.setItem('tt-lang', access.language);
  if (window.ttBootstrapTarget) {
    const requested = window.ttBootstrapTarget;
    const target = requested.startsWith('/onboarding') && access.completed ? '/workspace' : requested;
    location.replace(access.redirect ?? target);
  }
  return access;
})();
// Persist only explicit choices; never infer language from a browser or country.
document.addEventListener('click', (event) => {
  const selected = event.target instanceof Element ? event.target.closest('[data-tt-lang]')?.getAttribute('data-tt-lang') : null;
  if (!selected || !current) return;
  void fetch('/api/account', { method: 'POST', headers: { authorization: `Bearer ${current.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify({ language: selected }) });
}, true);