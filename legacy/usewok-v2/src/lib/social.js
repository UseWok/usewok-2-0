import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export const SOCIAL_NAMES = { x: 'X', linkedin: 'LinkedIn', mastodon: 'Mastodon' };

/** Calls the social function; errors carry the server's code and message. */
export async function socialRequest(body) {
  const { data, error } = await supabase.functions.invoke('social', { body });
  if (error) {
    let payload = null;
    if (error instanceof FunctionsHttpError) payload = await error.context.json().catch(() => null);
    const e = new Error(payload?.error || (payload?.reconnectRequired ? 'Reconnect this account, then publish.' : 'Something went wrong'));
    e.body = payload;
    throw e;
  }
  return data;
}

function waitFor(popup, network, signal) {
  return new Promise((resolve, reject) => {
    let poll;
    const cleanup = () => { window.removeEventListener('message', onMessage); window.clearInterval(poll); signal?.removeEventListener('abort', onAbort); };
    const onAbort = () => { cleanup(); try { popup.close(); } catch { /* already closed */ } reject(Object.assign(new Error('Cancelled'), { name: 'AbortError' })); };
    const onMessage = (event) => {
      const type = event.data?.type;
      if (event.origin !== window.location.origin || event.source !== popup || event.data?.network !== network || (type !== 'socialConnectComplete' && type !== 'socialConnectFailed')) return;
      cleanup();
      if (type === 'socialConnectComplete') resolve();
      else { popup.close(); reject(new Error(event.data?.reason || 'The connection was not completed.')); }
    };
    if (signal?.aborted) { onAbort(); return; }
    signal?.addEventListener('abort', onAbort);
    window.addEventListener('message', onMessage);
    poll = window.setInterval(() => { if (!popup.closed) return; cleanup(); reject(Object.assign(new Error('Window closed, try again.'), { code: 'closed' })); }, 500);
  });
}

/** Small sign-in window centred over the app (providers refuse to be shown inside another site's frame). */
export function openSignInWindow() {
  const width = 480, height = 640;
  const left = Math.round(window.screenX + Math.max(0, (window.outerWidth - width) / 2));
  const top = Math.round(window.screenY + Math.max(0, (window.outerHeight - height) / 2));
  const w = window.open('', 'usewok-social', `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`);
  // While the network's sign-in address is fetched, the window shows a short message instead of a blank page.
  try { if (w && w.document && w.location.href === 'about:blank') { w.document.title = 'Connecting…'; w.document.body.style.cssText = 'margin:0;display:grid;place-items:center;min-height:100vh;font:500 14px system-ui,sans-serif;color:#555;background:#fafafa'; w.document.body.textContent = 'Opening the secure sign-in…'; } } catch { /* already elsewhere */ }
  return w;
}

/** Must be called from a click: opens the network's sign-in in a small window, resolves once the account is saved. */
export async function connectSocial(network, instance, { signal } = {}) {
  const popup = openSignInWindow();
  if (!popup) throw Object.assign(new Error('Your browser blocked the sign-in window. Allow pop-ups for UseWok, then try again.'), { code: 'blocked' });
  try {
    const data = await socialRequest({ action: 'start', network, origin: window.location.origin, ...(instance ? { instance } : {}) });
    if (signal?.aborted) throw Object.assign(new Error('Cancelled'), { name: 'AbortError' });
    const done = waitFor(popup, network, signal);
    popup.location.href = data.authorizationUrl;
    await done;
  } catch (e) { try { popup.close(); } catch { /* closed */ } throw e; }
}
