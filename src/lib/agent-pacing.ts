import type { Pack } from '@/lib/entitlements';

/** Monthly article quota per pack, mirroring the pack cards (public/tt-plans.js). */
export const PACK_ARTICLES_PER_MONTH: Record<Pack, number> = { free: 0, starter: 18, pro: 36, business: 60 };
/** Paid workspaces are re-scanned weekly. */
export const RESCAN_MS = 7 * 24 * 3600 * 1000;

/** How many articles should exist by `now` this month: the quota spread evenly over the days. */
export function articlesDue(quota: number, now = new Date()): number {
  if (quota <= 0) return 0;
  const days = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  return Math.min(quota, Math.ceil((quota * now.getUTCDate()) / days));
}

export function monthKey(now = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Keeps only safe article markup from model output. */
export function cleanArticleHtml(html: string): string {
  return String(html)
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(script|style|iframe|object|embed|form|link|meta)\b[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/<\/?(html|head|body|h1)\b[^>]*>/gi, (t) => t.replace(/h1/i, 'h2'))
    .trim();
}
