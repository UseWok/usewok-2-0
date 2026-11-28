/**
 * Collapsed-rail display state. Hover (peek) or an open account/workspace menu shows the full
 * sidebar temporarily; only the saved collapse choice (changed by the chevron) decides the resting state.
 */
export function railState({ collapsed, peek = false, menuHold = false }) {
  const railed = Boolean(collapsed) && !peek && !menuHold;
  return { railed, peeking: Boolean(collapsed) && !railed };
}
