// SEO field limits (Google display): title 60, description 160, slug 75 characters. Owner rule (Nov 13): a saved value
// never exceeds its limit, and shortening cuts at a word boundary without an ellipsis or a dangling connector word.
export const SEO_MAX = { title: 60, description: 160, slug: 75 };
const DANGLING = /(?:[\s,;:–—-]+(?:a|an|the|and|or|of|to|for|with|in|on|at|by|vs|your|their|its|how|what|why|que|et|ou|de|des|du|la|le|les|un|une|pour|avec|sans|en|au|aux))+[\s,;:–—-]*$/i;
const tidy = (s) => s.replace(DANGLING, '').replace(/[\s,;:–—-]+$/, '').trim();

/** Shortens to max characters at the last whole word (no "…"), dropping a trailing connector word. */
export function fitText(value, max) {
  const s = String(value ?? '').replace(/\s+/g, ' ').trim().replace(/\s*(?:…|\.\.\.)$/, '');
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const at = cut.lastIndexOf(' ');
  return tidy(at > max * 0.5 ? cut.slice(0, at) : s.slice(0, max));
}
/** Description: prefer ending on a full sentence when one fits in the limit. */
export function fitDescription(value, max = SEO_MAX.description) {
  const s = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const m = s.slice(0, max).match(/^.*[.!?](?=\s|$)/);
  return m && m[0].length >= 70 ? m[0] : fitText(s, max);
}
export const fitTitle = (value, max = SEO_MAX.title) => fitText(value, max);
/** Lowercase kebab-case slug at most max characters, cut between words (never mid-word). */
export function fitSlug(value, max = SEO_MAX.slug) {
  const s = String(value ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const at = cut.lastIndexOf('-');
  const out = at > max * 0.5 ? cut.slice(0, at) : s.slice(0, max);
  return out.replace(/(?:-(?:a|an|the|and|or|of|to|for|with|in|on|at|by|vs|your))+$/, '').replace(/-+$/, '');
}
/** Slug with a numeric suffix for duplicates, still within max. */
export const suffixedSlug = (base, n, max = SEO_MAX.slug) => `${fitSlug(base, max - String(n).length - 1)}-${n}`;
