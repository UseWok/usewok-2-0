const NAMES = { linkedin: 'LinkedIn', x: 'X', mastodon: 'Mastodon' };

/** Exact slot preview: one social post per new platform draft, never a partial or hidden charge. */
export function socialCost(platforms, left) {
  const n = platforms.length, have = Math.max(0, Number(left) || 0);
  if (!n) return { units: 0, enough: false, line: 'Choose at least one network. 1 social post is used for each new platform draft created.' };
  const names = ['linkedin', 'x', 'mastodon'].filter(p => platforms.includes(p)).map(p => NAMES[p]).join(' + ');
  if (n > have) return { units: n, enough: false, line: have ? `You have ${have} social ${have === 1 ? 'post' : 'posts'} left. Choose ${have} ${have === 1 ? 'network' : 'networks'}.` : 'No social posts left in your plan. Your existing drafts stay editable and publishable.' };
  return { units: n, enough: true, line: `${names} selected · Uses ${n} social ${n === 1 ? 'post' : 'posts'} when the ${n === 1 ? 'draft is' : 'drafts are'} created. You'll have ${have - n} of ${have} social posts remaining.` };
}

/** Per-user, per-workspace "Don't ask me again for draft creation" preference. */
export const skipConfirmKey = (userId, orderId) => `usewok.social.skip-confirm:${userId || 'me'}:${orderId || 'free'}`;
