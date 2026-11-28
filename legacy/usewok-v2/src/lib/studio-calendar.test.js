import { describe, expect, it, test } from 'bun:test';
import { calendarEntries, platformOfUrl } from './studio-calendar.js';

const start = '2026-11-18T00:00:00.000Z';
test('18 purchased articles spread over 30 days follow the 60% UseWok split', () => {
  const e = calendarEntries({ items: [], quota: { article: { total: 18 }, post: { total: 18 } }, start }).filter(x => x.kind === 'article');
  expect(e.length).toBe(18);
  const c = e.reduce((a, x) => ({ ...a, [x.platform]: (a[x.platform] || 0) + 1 }), {});
  expect(c).toEqual({ blog: 11, substack: 3, medium: 2, hashnode: 2 });
  const days = (new Date(e.at(-1).date) - new Date(e[0].date)) / 86400000;
  expect(days).toBeLessThan(30);
});
test('empty slots never carry invented content', () => {
  const e = calendarEntries({ items: [], quota: { article: { total: 2 }, post: { total: 0 } }, start });
  expect(e.every(x => x.item === null && x.title === 'Planned article')).toBe(true);
});
test('a published article sits on its real date and destination', () => {
  const e = calendarEntries({ items: [{ id: 'a', kind: 'article', status: 'published', published_at: '2026-11-20T10:00:00.000Z', public_url: 'https://acme.substack.com/p/x', title: 'T' }], quota: { article: { total: 1 } }, start });
  expect(e[0].platform).toBe('substack');
  expect(e[0].date).toBe('2026-11-20T10:00:00.000Z');
  expect(platformOfUrl('https://medium.com/@a/x')).toBe('medium');
});
test('a moved article keeps its saved day and its destination', () => {
  const items = [0, 1, 2].map(i => ({ id: `a${i}`, kind: 'article', status: 'ready', title: `T${i}`, created_at: `2026-11-1${i}T00:00:00.000Z`, settings: {} }));
  const before = calendarEntries({ items, quota: { article: { total: 3 } }, start });
  items[0].settings = { scheduled_at: '2026-12-01T09:00:00.000Z' };
  const after = calendarEntries({ items, quota: { article: { total: 3 } }, start });
  expect(after.find(e => e.key === 'a0').date).toBe('2026-12-01T09:00:00.000Z');
  for (const e of before) expect(after.find(x => x.key === e.key).platform).toBe(e.platform);
});
test('18 posts follow 50% X, 25% LinkedIn, 25% Mastodon', () => {
  const e = calendarEntries({ items: [], quota: { post: { total: 18 } }, start }).filter(x => x.kind === 'post');
  const c = e.reduce((a, x) => ({ ...a, [x.platform]: (a[x.platform] || 0) + 1 }), {});
  expect(c).toEqual({ x: 9, linkedin: 5, mastodon: 4 });
});
test('another period mixes the order but keeps the same shares', () => {
  const order = s => calendarEntries({ items: [], quota: { article: { total: 18 }, post: { total: 18 } }, start: s }).map(x => x.platform).join();
  const count = s => calendarEntries({ items: [], quota: { article: { total: 18 } }, start: s }).reduce((a, x) => ({ ...a, [x.platform]: (a[x.platform] || 0) + 1 }), {});
  expect(order('2026-12-18T00:00:00.000Z')).not.toBe(order(start));
  expect(count('2026-12-18T00:00:00.000Z')).toEqual({ blog: 11, substack: 3, medium: 2, hashnode: 2 });
});

describe('calendar owner rules (Nov 18)', () => {
  it('free preview shows exactly the Starter pass ($89): 18 articles and 18 posts', async () => {
    const { calendarEntries, FREE_PREVIEW_QUOTA } = await import('./studio-calendar.js');
    const e = calendarEntries({ items: [], quota: FREE_PREVIEW_QUOTA, start: '2026-11-18T09:00:00Z' });
    expect(e.filter(x => x.kind === 'article').length).toBe(18);
    expect(e.filter(x => x.kind === 'post').length).toBe(18);
  });
  it('a 90-day pass spreads its 54 articles over 90 days, not 30', async () => {
    const { calendarEntries, orderDays } = await import('./studio-calendar.js');
    const days = orderDays({ starts_at: '2026-11-18T09:00:00Z', ends_at: '2027-02-16T09:00:00Z' });
    expect(days).toBe(90);
    const a = calendarEntries({ items: [], quota: { article: { total: 54 } }, start: '2026-11-18T09:00:00Z', days }).filter(x => x.kind === 'article');
    const span = (Date.parse(a[a.length - 1].date) - Date.parse(a[0].date)) / 86400000;
    expect(a.length).toBe(54); expect(span).toBeGreaterThan(80); expect(span).toBeLessThan(90);
  });
  it('unwritten post ideas follow the 50/25/25 split even when saved with channel x', async () => {
    const { calendarEntries } = await import('./studio-calendar.js');
    const items = Array.from({ length: 4 }, (_, i) => ({ id: `p${i}`, kind: 'post', status: 'idea', settings: { channel: 'x' }, created_at: `2026-11-1${i}T00:00:00Z` }));
    const nets = calendarEntries({ items, quota: { post: { total: 4 } }, start: '2026-11-18T09:00:00Z' }).map(x => x.platform).sort();
    expect(nets).toEqual(['linkedin', 'mastodon', 'x', 'x']);
  });
  it('a published item stays on its real day with its live link', async () => {
    const { calendarEntries } = await import('./studio-calendar.js');
    const [e] = calendarEntries({ items: [{ id: 'a', kind: 'article', status: 'published', published_at: '2026-11-18T11:35:00Z', public_url: 'https://antoine.usewok.com/x', created_at: '2026-11-12T00:00:00Z' }], quota: { article: { total: 1 } }, start: '2026-11-01T09:00:00Z' });
    expect(e.live).toBe(true); expect(e.url).toBe('https://antoine.usewok.com/x'); expect(e.date.slice(0, 10)).toBe('2026-11-18');
  });
});
