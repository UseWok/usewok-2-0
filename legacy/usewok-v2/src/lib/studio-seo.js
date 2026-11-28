/** Brand Studio SEO limits and the client-side AEO checklist. Pure functions; no network. */
import { SEO_MAX, fitSlug } from '../../supabase/functions/_shared/seo-fit.js';
export const SEO_LIMITS = SEO_MAX;

/** Lowercase kebab-case slug, max 75 characters, cut between words, no leading/trailing hyphen. */
export function kebabSlug(value, max = SEO_LIMITS.slug) {
  return fitSlug(value, max);
}

/** True when another article in this workspace already uses the slug. */
export function slugTaken(slug, items = [], selfId = null) {
  const s = kebabSlug(slug);
  if (!s) return false;
  return items.some((item) => item.id !== selfId && item.kind === 'article' && kebabSlug(item.seo?.slug) === s);
}

const words = (text) => String(text || '').split(/\s+/).filter(Boolean);
const stripTitle = (body) => String(body || '').replace(/^\s*#\s+[^\n]+(?:\r?\n|$)/, '');

/**
 * How quotable an article is for AI answer engines, from checks computable on the text itself.
 * Each check is pass/fail; the score is the share passed (0–100).
 */
export function aeoChecks(body) {
  const text = stripTitle(body);
  const headings = text.match(/^#{2,6}\s+.+$/gm) || [];
  const questions = headings.filter((h) => /\?\s*$/.test(h));
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p && !/^(#|[-*+]\s|\d+\.\s|>|\||!\[)/.test(p));
  const first = paragraphs[0] || '';
  const sentences = text.replace(/^#.*$/gm, '').split(/(?<=[.!?])\s+/);
  const facts = sentences.filter((s) => /\d/.test(s) && words(s).length >= 5);
  const lists = /^\s*([-*+]|\d+\.)\s+\S/m.test(text) || /^\s*\|.+\|\s*$/m.test(text);
  const faq = headings.some((h) => /faq|frequently asked/i.test(h));
  const checks = [
    { id: 'questions', pass: questions.length >= 2, label: questions.length >= 2 ? `${questions.length} headings are phrased as questions` : 'Fewer than 2 headings are phrased as questions' },
    { id: 'answer', pass: Boolean(first) && words(first).length <= 60, label: first ? (words(first).length <= 60 ? 'Opens with a short direct answer' : `Opening paragraph is ${words(first).length} words; a direct answer under 60 is easier to quote`) : 'No opening paragraph yet' },
    { id: 'facts', pass: facts.length >= 3, label: facts.length >= 3 ? `${facts.length} quotable sentences with figures` : `Only ${facts.length} sentence${facts.length === 1 ? '' : 's'} with a figure; aim for 3` },
    { id: 'structure', pass: headings.length >= 3, label: headings.length >= 3 ? `${headings.length} section headings` : `Only ${headings.length} section heading${headings.length === 1 ? '' : 's'}; aim for 3` },
    { id: 'lists', pass: lists, label: lists ? 'Uses a list or table' : 'No list or table' },
    { id: 'faq', pass: Boolean(text.trim()), label: faq ? 'Has an FAQ section' : 'No FAQ (optional, only when it adds something new)' },
  ];
  const score = Math.round((100 * checks.filter((c) => c.pass).length) / checks.length);
  return { score, checks };
}

/** Markdown images in order, with their exact source text for reordering/removal. */
export function markdownImages(body) {
  return [...String(body || '').matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((m, index) => ({ index, raw: m[0], alt: m[1], url: m[2], at: m.index }));
}

/** Moves image `from` to the position of image `to`, keeping the rest of the text unchanged. */
export function moveImage(body, from, to) {
  const list = markdownImages(body);
  if (from === to || !list[from] || !list[to]) return body;
  const order = list.map((img) => img.raw);
  const [moved] = order.splice(from, 1);
  order.splice(to, 0, moved);
  let i = 0;
  return String(body).replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, () => order[i++]);
}

export function removeImage(body, index) {
  const img = markdownImages(body)[index];
  if (!img) return body;
  return (body.slice(0, img.at) + body.slice(img.at + img.raw.length)).replace(/\n{3,}/g, '\n\n');
}
