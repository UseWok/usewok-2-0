// Mention detection for AI Visibility scans. A brand counts as named only as a whole word (so "wok" never
// matches "work"), and a brand name that is an ordinary phrase used in the question itself (e.g. "online
// notepad") counts only through its domain, so generic wording is never mistaken for a citation.
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const flat = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim();
/** Index of the first whole-word occurrence of any term, or -1. */
export function firstMention(text, terms) {
  const low = flat(text);
  let best = -1;
  for (const raw of terms || []) {
    const t = flat(raw);
    if (t.length < 3) continue;
    const m = new RegExp(`(^|[^a-z0-9])${esc(t)}(?=$|[^a-z0-9])`).exec(low);
    if (m) { const at = m.index + m[1].length; if (best < 0 || at < best) best = at; }
  }
  return best;
}
/** Terms that prove the brand was named in an answer to this question. */
export function brandTermsFor(name, domain, prompt = '') {
  const q = flat(prompt), d = flat(domain).replace(/^www\./, ''), root = d.split('.')[0] || '';
  const generic = (t) => t && firstMention(q, [t]) >= 0;
  return [d, root.length >= 4 && !generic(root) ? root : '', name && !generic(name) ? name : ''].filter(Boolean);
}
