// Brand Studio article/post slots come from the purchased plan (integer quantities), never from AI credits.
/** "Articles left: 12/18" — always slots, never "credits". */
export function quotaLine(kind, slots) {
  const noun = kind === 'post' ? 'Posts' : 'Articles';
  const total = Math.max(0, Math.trunc(Number(slots?.total) || 0));
  const left = Math.min(total, Math.max(0, Math.trunc(Number(slots?.left) || 0)));
  return `${noun} left: ${left}/${total}`;
}

/** Website menu meter: used / limit articles from the plan, one bar, clamped 0–100%. Null when the plan has no articles. */
export function articleMeter(quota) { return slotMeter(quota, 'article'); }

/** Same meter for any slot kind ('article' | 'post'). */
export function slotMeter(quota, kind, { keepEmpty = false } = {}) {
  const a = quota?.[kind]; if (!a) return null;
  const limit = Math.max(0, Math.trunc(Number(a.total) || 0)); if (!limit && !keepEmpty) return null;
  const used = Math.min(limit, Math.max(0, Math.trunc(Number(a.used ?? (limit - (Number(a.left) || 0))) || 0)));
  return { used, limit, left: limit - used, pct: limit ? Math.min(100, Math.max(0, (used / limit) * 100)) : 0 };
}
