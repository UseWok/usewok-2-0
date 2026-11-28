// Deterministic editorial checks run by code after writing (owner briefs "Premium Autonomous Editorial Engine" §15 and
// "Universal Editorial Excellence V5" Phase 11).
// Each issue is fed to the single repair pass; the rules are never relaxed to make an article pass.
import { V6_NEGATIVE_FIXTURES } from './article-v6.js';
export const BANNED_PHRASES = ["let's dive in", "it's important to note", "in today's fast-paced", "in today's digital landscape", 'unlock the power of', 'game-changing', 'game-changer', 'seamlessly', 'ultimately,', 'this highlights the importance of', 'the key takeaway is', 'in conclusion', 'delve'];
const EMOJI = /\p{Extended_Pictographic}/u;
const PLACEHOLDER = /\bTBD\b|\[(?:company|brand|name|insert|your)[^\]]*\](?!\()|\$X\b|X,XXX|lorem ipsum|\{\{[^}]*\}\}/i;
const words = (t) => (String(t).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

/** Splits Markdown into blocks outside fenced code. */
function blocks(md) {
  const out = []; let cur = [], fence = false;
  for (const line of String(md || '').replace(/\r/g, '').split('\n')) {
    if (/^\s*```/.test(line)) { fence = !fence; cur.push(line); continue; }
    if (!fence && !line.trim()) { if (cur.length) out.push(cur); cur = []; } else cur.push(line);
  }
  if (cur.length) out.push(cur);
  return out;
}

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };

/** Article body (without the title line) → [{id,label,detail}] for every failed check.
 *  opts.allowedHosts: hosts the article may link to (client site, approved internal links); omitted = not checked. */
export function editorialLint(md, opts = {}) {
  const issues = [], add = (id, label, detail = '') => issues.push({ id, label, detail });
  const bs = blocks(md), lines = String(md || '').replace(/\r/g, '').split('\n');
  const heads = lines.map((l, i) => ({ m: /^(#{1,6})\s+(.+?)\s*#*$/.exec(l), i })).filter(h => h.m).map(h => ({ level: h.m[1].length, text: h.m[2].trim(), i: h.i }));
  if (heads.some(h => h.level === 1)) add('h1', 'Exactly one H1', 'the body contains another "# " heading');
  const emoji = heads.filter(h => EMOJI.test(h.text)); if (emoji.length) add('emoji_heading', 'No emoji in headings', emoji.map(h => h.text).slice(0, 3).join(' · '));
  const seen = new Map(); for (const h of heads) { const k = h.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); seen.set(k, (seen.get(k) || 0) + 1); }
  const dup = [...seen].filter(([, n]) => n > 1).map(([k]) => k); if (dup.length) add('duplicate_heading', 'No duplicate headings', dup.slice(0, 3).join(' · '));
  for (let n = 0; n < heads.length - 1; n++) { const a = heads[n], b = heads[n + 1]; if (b.level <= a.level && !lines.slice(a.i + 1, b.i).some(l => l.trim())) { add('empty_section', 'No empty sections', a.text); break; } }
  const tables = bs.filter(b => b.length >= 2 && b.every(l => l.trim().startsWith('|')) && /^\s*\|?\s*:?-{2,}/.test(b[1]));
  if (tables.length < 2 || tables.length > 3) add('tables', 'Exactly two or three tables', `${tables.length} table${tables.length === 1 ? '' : 's'}`);
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').length;
  if (tables.some(t => t.some(l => cells(l) !== cells(t[0])))) add('broken_table', 'Valid Markdown tables', 'a row has a different number of cells');
  const faqAt = heads.findIndex(h => h.level === 2 && /^(faq|frequently asked questions)\b/i.test(h.text));
  const faq = faqAt < 0 ? 0 : heads.slice(faqAt + 1).filter(h => h.level >= 3 && /\?\s*$/.test(h.text)).length;
  // FAQ is optional (V5 5.6: zero to three questions; precision repair 8.8: omit it when it adds nothing new).
  if ((faqAt >= 0 && faq === 0) || faq > 3) add('faq_count', 'Optional FAQ with at most three questions', `${faq} question${faq === 1 ? '' : 's'}`);
  const prose = bs.filter(b => !/^\s*(#|\||[-*+]\s|\d+[.)]\s|>|```|!\[)/.test(b[0]));
  const long = prose.filter(b => words(b.join(' ')) > 85);
  if (long.length) add('long_paragraph', 'No paragraph above about 85 words', long.slice(0, 3).map(b => `"${b.join(' ').slice(0, 60)}…" (${words(b.join(' '))} words)`).join(' · '));
  const lower = String(md || '').toLowerCase().replace(/[’]/g, "'");
  const banned = BANNED_PHRASES.filter(p => lower.includes(p)); if (banned.length) add('banned_phrase', 'No formulaic phrases', banned.join(', '));
  const ph = PLACEHOLDER.exec(md || ''); if (ph) add('placeholder', 'No placeholder text', ph[0]);
  const dashes = (String(md || '').match(/—/g) || []).length; if (dashes > 6) add('em_dashes', 'Few em dashes', `${dashes} em dashes`);
  const http = /\]\(http:\/\//i.test(md || ''); if (http) add('http_link', 'Links use full https URLs');
  const seenP = new Set(); const rep = prose.map(b => b.join(' ').trim().toLowerCase()).find(t => words(t) >= 8 && (seenP.has(t) || !seenP.add(t)));
  if (rep) add('repeated_paragraph', 'No repeated identical paragraphs', `"${rep.slice(0, 60)}…"`);
  if (/!\[[^\]]*\]\(\s*\)/.test(md || '')) add('missing_asset', 'No missing image references', 'an image has no address');
  if ((String(md || '').match(/^\s*\*{0,2}updated\b/gim) || []).length > 1) add('conflicting_dates', 'One publication date', 'several "Updated" lines');
  const skip = heads.find((h, n) => h.level > 2 && h.level - (n ? heads[n - 1].level : 2) > 1); if (skip) add('heading_hierarchy', 'Correct heading hierarchy', skip.text);
  if (Array.isArray(opts.allowedHosts)) {
    const ok = new Set(opts.allowedHosts.map(h => String(h || '').replace(/^www\./, '').toLowerCase()).filter(Boolean));
    const bad = [...String(md || '').matchAll(/(?<!!)\[[^\]]*\]\((https?:\/\/[^)\s]+)/g)].map(m => m[1]).filter(u => !ok.has(host(u)));
    if (bad.length) add('unapproved_link', 'Only approved links', bad.slice(0, 3).join(' · '));
  }
  // V6 negative fixtures: claims that previously shipped wrong (code-detected, sent to the defect-specific revision).
  const plain = String(md || '').replace(/[’]/g, "'");
  for (const f of V6_NEGATIVE_FIXTURES) { const m = f.re.exec(plain); if (m) add(`fixture_${f.id}`, f.label, `"${m[0].slice(0, 90)}"`); }
  // Owner rule (Nov 12): article bodies are longer than 1,500 words (prose, tables and lists; image lines excluded).
  if (opts.minWords) { const n = words(lines.filter(l => !/^\s*!\[/.test(l)).join(' ')); if (n < opts.minWords) add('too_short', `At least ${opts.minWords} words`, `${n} words`); }
  if (opts.maxWords) { const n = words(lines.filter(l => !/^\s*!\[/.test(l)).join(' ')); if (n > opts.maxWords) add('too_long', `At most ${opts.maxWords} words`, `${n} words`); }
  const last = lines.map(l => l.trim()).filter(Boolean).pop() || '';
  if (last && !/[.!?)"'”*_|`]$/.test(last)) add('truncated', 'Article ends cleanly', `ends with "${last.slice(-40)}"`);
  return issues;
}
