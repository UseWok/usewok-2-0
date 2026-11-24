import { buildWork, isDonePhase } from './work-items';
import { publicWorkLink } from './work-review';

export const STUDIO_CATEGORIES = [
  { id: 'articles', label: 'Articles', kind: 'Article' },
  { id: 'posts', label: 'Posts', kind: 'Social' },
  { id: 'directories', label: 'Directories', kind: 'Directory' },
];
// Delivered rows imported from the earlier system carry slot labels ("Seo Article 7", "Social Post 3") as title:
// the real headline is the content's H1 (articles) or its first sentence (posts), so nothing has to be re-written.
const SLOT_TITLE = /^(aeo|seo|long[ _-]?term[ _-]?seo|editorial|social|linkedin|x)[ _-]?(article|post|seo)?[ _-]*\d*$/i;
export function deliveredTitle(title, content) {
  const t = String(title || '').trim();
  if (t && !SLOT_TITLE.test(t)) return t;
  const text = String(content || '').trim();
  const h1 = text.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (h1) return h1.slice(0, 200);
  const first = text.split(/\n|(?<=[.!?])\s/)[0]?.replace(/https?:\/\/\S+/g, '').trim();
  return first ? (first.length > 90 ? `${first.slice(0, 87).replace(/\s+\S*$/, '')}…` : first) : t;
}
export function studioDeliveries(items = [], rows = []) {
  const visible = row => row.customer_visible !== false && row.status !== 'cancelled';
  const sources = new Map([...items, ...rows].map(row => [row.id,row]));
  return buildWork(items.filter(visible), rows.filter(visible)).filter(work => ['Article','Social','Directory'].includes(work.kind)).map(work => {
    const source = sources.get(work.id);
    const actualDate = source?.published_at || source?.verified_at || source?.completed_at || source?.phase_changed_at || source?.updated_at;
    return { ...work, title: source?.content ? deliveredTitle(work.title, source.content) : work.title, source, category: STUDIO_CATEGORIES.find(category => category.kind === work.kind)?.id,
      url: publicWorkLink(work.url), image: source?.image_url || null, done: isDonePhase(work.phase) ? actualDate || null : null };
  }).sort((a,b) => STUDIO_CATEGORIES.findIndex(category => category.id === a.category) - STUDIO_CATEGORIES.findIndex(category => category.id === b.category) || new Date(b.done || b.created || 0) - new Date(a.done || a.created || 0));
}

/** Brand Studio lists only work that actually exists: planned slots with no content yet stay hidden, so a new workspace starts empty. */
export function startedDeliveries(work = []) {
  return work.filter(item => !['scheduled', 'not_started'].includes(item.phase) || Boolean(item.source?.content || item.source?.body));
}

/** Rows as CSV (Title, Status, Date, URL) for the More → Export action. */
export function studioCsv(rows = []) {
  const cell = value => { const text = value == null ? '' : String(value); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; };
  const date = value => { const t = value ? new Date(value) : null; return t && Number.isFinite(t.getTime()) ? t.toISOString().slice(0, 10) : ''; };
  return [['Title', 'Status', 'Date', 'URL'], ...rows.map(row => [row.title, row.status, date(row.date), row.url || ''])].map(line => line.map(cell).join(',')).join('\n');
}

/** Cumulative actual completions only; no future, planned or generated placeholder counts. */
export function studioActivity(work, range, now = Date.now()) {
  const end = Math.min(range.end, now), start = Math.min(range.start,end);
  const count = Math.max(2,Math.min(32,Math.ceil((end-start)/86400000)+1));
  return Array.from({length:count},(_,index) => {
    const time=start+(end-start)*index/(count-1);
    const row={time};
    for (const {id} of STUDIO_CATEGORIES) row[id]=work.filter(item => item.category===id && item.done && Number.isFinite(new Date(item.done).getTime()) && new Date(item.done).getTime()<=time).length;
    return row;
  });
}