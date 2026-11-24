/** Crisp continuity handles are private server-issued bearer values, never auth UUIDs. */
export function bindCrispSession(target, token) {
  if (!token || target.CRISP_TOKEN_ID === token) return false;
  target.$crisp = target.$crisp || [];
  target.$crisp.push(['do', 'chat:hide']);
  target.CRISP_TOKEN_ID = token;
  if (target.document?.getElementById('usewok-crisp')) target.$crisp.push(['do', 'session:reset']);
  return true;
}

export function clearCrispSession(target) {
  target.USEWOK_CRISP_READY = false;
  target.USEWOK_CRISP_OPEN_PENDING = false;
  target.CRISP_TOKEN_ID = undefined;
  target.$crisp?.push(['do', 'chat:hide']);
  target.$crisp?.push(['do', 'session:reset']);
  try { target.localStorage?.removeItem('usewok.crisp.token'); } catch { /* optional legacy cleanup */ }
}

/** Only a new, empty conversation gets a local operator-style welcome; no impersonated sends. */
export function showCrispWelcome(target, shown) {
  const sessionId = target.$crisp?.get?.('session:identifier');
  if (!sessionId || shown.has(sessionId) || target.$crisp?.is?.('session:ongoing')) return false;
  shown.add(sessionId);
  target.$crisp.push(['do', 'message:show', ['text', 'How can we help with UseWok?']]);
  return true;
}

/** Ask the server to post the welcome once per account into the real conversation (as UseWok, with its logo).
 * When the server cannot deliver, nothing is added locally: the chat's own greeting already shows,
 * so a second automatic message never stacks on top of it. Tried once per session per page load. */
export async function deliverCrispWelcome(target, shown, deliver) {
  const sessionId = target.$crisp?.get?.('session:identifier');
  if (!sessionId || shown.has(sessionId)) return 'skipped';
  shown.add(sessionId);
  let status = 'unavailable';
  try { status = (await deliver(sessionId)) || 'unavailable'; } catch { status = 'unavailable'; }
  return status === 'sent' || status === 'already_sent' ? status : 'unavailable';
}