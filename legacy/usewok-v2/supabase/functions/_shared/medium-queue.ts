// Sends one written article of a paid workspace to the Medium publisher (owner migration file technique).
// Shared by brand-studio (Publish) and article-visuals (Automatic, once every image is ready): one job per article
// version, the article row shows the progress in seo.medium, and the publisher is woken right away.
export async function enqueueMedium(db: any, item: any, trigger: 'auto' | 'manual') {
  if (!item?.order_id) throw new Error('Medium publishing is part of paid plans.');
  if (item.kind !== 'article' || !String(item.body || '').trim()) throw new Error('Generate the article before publishing it.');
  const { data: order } = await db.from('orders').select('organizations(name,website_url,questionnaire_answers)').eq('id', item.order_id).maybeSingle();
  const org: any = order?.organizations || {};
  const brand = String(org.questionnaire_answers?.brandName || org.name || '').trim().slice(0, 80);
  if (!brand) throw new Error('This workspace has no brand name, so the sponsorship line cannot be written.');
  const row = { item_id: item.id, revision: item.revision || 0, user_id: item.user_id, order_id: item.order_id, title: String(item.title || '').slice(0, 300), brand, trigger };
  await db.from('medium_publish_jobs').upsert(row, { onConflict: 'item_id,revision', ignoreDuplicates: true });
  const { data: job } = await db.from('medium_publish_jobs').select('*').eq('item_id', item.id).eq('revision', row.revision).single();
  const { data: saved } = await db.from('brand_studio_items').update({ seo: { ...(item.seo || {}), medium: { state: job.status === 'success' ? 'published' : 'queued', job_id: job.id, at: new Date().toISOString() } } }).eq('id', item.id).select('*').maybeSingle();
  const url = Deno.env.get('SUPABASE_URL'), secret = Deno.env.get('LOVABLE_CRON_SECRET');
  if (url && secret) {
    const p = fetch(`${url}/functions/v1/medium-publisher`, { method: 'POST', headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'tick' }) }).catch(() => null);
    const w = (globalThis as any).EdgeRuntime?.waitUntil; if (w) w(p);
  }
  return { job, item: saved || item };
}
