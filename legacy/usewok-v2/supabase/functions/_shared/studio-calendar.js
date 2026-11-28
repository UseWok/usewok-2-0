import { publicationPlan } from './publication-targets.js';

export const CALENDAR_DAYS = 30;
/** Free workspaces preview exactly what the Starter pass ($89, 30 days) delivers: 18 articles, 18 posts. */
export const FREE_PREVIEW_QUOTA = { article: { total: 18, used: 0, left: 0 }, post: { total: 18, used: 0, left: 0 } };
/** Days covered by an order (30-day or 90-day pass); anything unknown falls back to 30. */
export function orderDays(order) {
  const s = Date.parse(order?.starts_at || ''), e = Date.parse(order?.ends_at || '');
  const d = Number.isFinite(s) && Number.isFinite(e) ? Math.round((e - s) / DAY) : 0;
  return d >= 7 && d <= 400 ? d : CALENDAR_DAYS;
}
const DAY = 86400000;
export const PLATFORM_NAME = { blog: 'UseWok blog', substack: 'Substack', medium: 'Medium', hashnode: 'Hashnode', x: 'X', linkedin: 'LinkedIn', mastodon: 'Mastodon' };
const POST_NETS = ['x', 'linkedin', 'mastodon'];
// Posts (owner rule): 50% X, 25% LinkedIn, 25% Mastodon (largest remainder, LinkedIn first on ties).
export function postCounts(n) {
  const total = Math.max(0, Math.floor(Number(n) || 0)), x = Math.round(total / 2), rest = total - x;
  return { x, linkedin: Math.ceil(rest / 2), mastodon: Math.floor(rest / 2) };
}
// Deterministic mix seeded by the plan start: each period gets a different order, always the same shares.
function seededMix(list, seed) {
  let h = 2166136261; for (const c of String(seed || '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1e6) / 1e6; };
  const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
export function postPlan(n, seed = '') { const c = postCounts(n); return seededMix(POST_NETS.flatMap(k => Array(c[k]).fill(k)), `post:${seed}`); }
export function articlePlan(n, seed = '') { return seededMix(publicationPlan(n), `article:${seed}`); }

/** Destination of a published article, read from its real public address. */
export function platformOfUrl(url) {
  const h = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  if (/(^|\.)medium\.com$/.test(h)) return 'medium';
  if (/(^|\.)substack\.com$/.test(h)) return 'substack';
  if (/(^|\.)hashnode\.(dev|com)$/.test(h)) return 'hashnode';
  return 'blog';
}

/**
 * Calendar placement (display only): purchased articles and posts are spread evenly over the order window (30 or 90 days) from the start;
 * published items sit on their real date, scheduled ones on their saved date. Articles follow the publication split
 * (60% UseWok blog, the rest Substack ≥ Medium/Hashnode) and posts 50% X / 25% LinkedIn / 25% Mastodon, both mixed per period; empty slots stay empty (no invented content).
 */
export function calendarEntries({ items = [], quota = null, start = Date.now(), days = CALENDAR_DAYS }) {
  const t0 = new Date(start); t0.setHours(9, 0, 0, 0);
  const at = (i, n) => new Date(t0.getTime() + Math.floor((i * (Number(days) || CALENDAR_DAYS)) / Math.max(1, n)) * DAY);
  const out = [];
  for (const kind of ['article', 'post']) {
    // Slot order (and so destination) follows creation, so moving one article never reshuffles the others' platforms.
    const own = items.filter(i => i.kind === kind).sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));
    const n = Math.max(Number(quota?.[kind]?.total) || 0, own.length);
    const seed = new Date(start).toISOString().slice(0, 10);
    const plan = kind === 'article' ? articlePlan(n, seed) : postPlan(n, seed);
    for (let i = 0; i < n; i++) {
      const item = own[i] || null, live = item?.status === 'published';
      const saved = item?.settings?.scheduled_at;
      const date = live && item.published_at ? new Date(item.published_at) : saved && !Number.isNaN(Date.parse(saved)) ? new Date(saved) : at(i, n);
      const platform = kind === 'article'
        ? (live && item.public_url ? platformOfUrl(item.public_url) : PLATFORM_NAME[item?.settings?.destination] ? item.settings.destination : plan[i] === 'usewok' ? 'blog' : plan[i])
        // Unwritten ideas follow the calendar split; a written/published post keeps the network it was written for.
        : (item && item.status !== 'idea' && POST_NETS.includes(item.settings?.channel) ? item.settings.channel : plan[i]);
      out.push({ key: item ? item.id : `${kind}-slot-${i}`, kind, item, live, date: date.toISOString(), platform, url: live ? item.public_url || null : null, title: item ? (item.title || 'Untitled draft') : kind === 'article' ? 'Planned article' : 'Planned post' });
    }
  }
  return out.sort((a, b) => new Date(a.date) - new Date(b.date) || (a.kind === 'article' ? -1 : 1));
}
