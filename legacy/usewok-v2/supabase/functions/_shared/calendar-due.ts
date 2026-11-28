import { calendarEntries, orderDays } from './studio-calendar.js';

/** First calendar entry due now (date ≤ now) in a launched, unpaused, non-manual paid workspace that `pick` accepts. */
export async function dueCalendarItem(db: any, pick: (e: any, quota: any, items: any[]) => boolean | Promise<boolean>) {
  const now = Date.now();
  const { data: orders } = await db.from('orders').select('id,customer_id,brief_locked_at,starts_at,ends_at,automation_paused,automation_paused_until').not('brief_locked_at', 'is', null).not('work_launch_source', 'is', null).is('archived_at', null).gte('brief_locked_at', new Date(now - 60 * 86400000).toISOString()).order('brief_locked_at').limit(300);
  const manual = new Set(((await db.from('manual_fulfillment_accounts').select('user_id')).data || []).map((r: any) => r.user_id));
  for (const o of orders || []) {
    if (manual.has(o.customer_id) || o.automation_paused || (o.automation_paused_until && Date.parse(o.automation_paused_until) > now)) continue;
    const [{ data: items }, { data: quota }] = await Promise.all([
      db.from('brand_studio_items').select('id,kind,status,settings,created_at,published_at,public_url,revision,user_id,order_id,title').eq('order_id', o.id).eq('user_id', o.customer_id).limit(400),
      db.rpc('brand_studio_quota', { _order: o.id }),
    ]);
    if (!items?.length) continue;
    for (const e of calendarEntries({ items, quota, start: o.brief_locked_at, days: orderDays(o) })) {
      if (Date.parse(e.date) > now) break;
      if (e.item && await pick(e, quota, items)) return { ...e.item, calendar_platform: e.platform };
    }
  }
  return null;
}

/**
 * Paid workspace whose calendar reaches an empty slot (due within 2 days) while no unwritten idea of that kind is left
 * and slots remain: its titles must be refilled (bought after the free titles were used, or a longer plan).
 */
export async function orderNeedingTitles(db: any) {
  const now = Date.now(), soon = now + 2 * 86400000;
  const { data: orders } = await db.from('orders').select('id,customer_id,brief_locked_at,starts_at,ends_at,automation_paused,automation_paused_until').not('brief_locked_at', 'is', null).not('work_launch_source', 'is', null).is('archived_at', null).gte('brief_locked_at', new Date(now - 60 * 86400000).toISOString()).order('brief_locked_at').limit(300);
  const manual = new Set(((await db.from('manual_fulfillment_accounts').select('user_id')).data || []).map((r: any) => r.user_id));
  for (const o of orders || []) {
    if (manual.has(o.customer_id) || o.automation_paused || (o.automation_paused_until && Date.parse(o.automation_paused_until) > now)) continue;
    const [{ data: items }, { data: quota }] = await Promise.all([
      db.from('brand_studio_items').select('id,kind,status,settings,created_at,published_at,public_url').eq('order_id', o.id).eq('user_id', o.customer_id).limit(400),
      db.rpc('brand_studio_quota', { _order: o.id }),
    ]);
    const list = items || [];
    for (const e of calendarEntries({ items: list, quota, start: o.brief_locked_at, days: orderDays(o) })) {
      if (Date.parse(e.date) > soon) break;
      if (!e.item && Number(quota?.[e.kind]?.left) > 0 && !list.some((i: any) => i.kind === e.kind && i.status === 'idea')) return o;
    }
  }
  return null;
}

/** Calendar destination of one item in its paid workspace ('blog', 'medium', …), or null when it is not planned. */
export async function calendarPlatformOf(db: any, orderId: string, itemId: string) {
  const { data: o } = await db.from('orders').select('id,customer_id,brief_locked_at,starts_at,ends_at').eq('id', orderId).maybeSingle();
  if (!o?.brief_locked_at) return null;
  const [{ data: items }, { data: quota }] = await Promise.all([
    db.from('brand_studio_items').select('id,kind,status,settings,created_at,published_at,public_url').eq('order_id', o.id).eq('user_id', o.customer_id).limit(400),
    db.rpc('brand_studio_quota', { _order: o.id }),
  ]);
  const e = calendarEntries({ items: items || [], quota, start: o.brief_locked_at, days: orderDays(o) }).find((x: any) => x.item?.id === itemId);
  return e?.platform || null;
}
