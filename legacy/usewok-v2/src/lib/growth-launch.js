/** Growth AI → Create: which Brand Studio piece a message asks for (article or social post), so the answer can end
 *  with the same quota card as Brand Studio. Pure; the plan quota is still claimed by the server at generation. */
const NETS = [['linkedin', /\blinked ?in\b/], ['x', /\b(x|twitter|tweet|thread)\b/], ['mastodon', /\bmastodon\b/]];
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

export function launchIntent(tag, typed) {
  const text = clean(typed), low = text.toLowerCase();
  const kind = tag?.launch || (/\b(articles?|blog ?posts?|blog)\b/.test(low) ? 'article' : /\b(posts?|linkedin|tweets?|mastodon|publications?)\b/.test(low) ? 'post' : null);
  if (!kind) return null;
  const topic = (text.length >= 8 ? text : clean(`${tag?.label || ''} ${text}`)).slice(0, 300);
  if (topic.length < 8) return null;
  const format = tag?.format || (kind === 'article' && /\b(vs|versus|compar\w*)\b/.test(low) ? 'Comparison' : null);
  const nets = kind === 'post' ? (NETS.filter(([, re]) => re.test(low)).map(([id]) => id)) : [];
  return { kind, topic, format, nets: kind === 'post' ? (nets.length ? nets : ['linkedin']) : [] };
}

export function launchUrl({ kind, topic, format, nets, image }) {
  const q = new URLSearchParams({ create: kind, angle: topic, launch: '1' });
  if (format) q.set('format', format);
  if (kind === 'post' && nets?.length) q.set('nets', nets.join(','));
  if (kind === 'post' && image === false) q.set('image', '0');
  return `/app/brand-studio?${q.toString()}`;
}

export const LAUNCH_AUTO_KEY = 'uw_growth_launch_auto';

/** "Do it all" from Growth AI: every chosen piece starts in Brand Studio's background writers (articles: streamed
 *  generate, posts: generate_social), each claiming its own plan slot server-side. The writers finish on the server even
 *  if this page is left. Resolves once every piece has started (or failed to), with per-piece results. */
export async function startLaunches({ orderId, launches, onState }) {
  const [{ studioRequest, studioSettings }, { listCampaigns }, { launchSocial }, { supabase }, { articleFormat }] = await Promise.all([
    import('@/lib/brand-studio'), import('@/lib/writing-campaigns'), import('@/lib/social-launch'), import('@/integrations/supabase/client'), import('@/lib/studio-create')]);
  const { data: { session } } = await supabase.auth.getSession();
  const [list, camps] = await Promise.all([studioRequest({ action: 'list', order_id: orderId }), listCampaigns({ userId: session?.user?.id, orderId })]);
  const campaign = camps.find(c => c.status === 'ready');
  if (!campaign) throw new Error('Mark one campaign Ready first: every piece is written from it.');
  const need = { article: launches.filter(l => l.kind === 'article').length, post: launches.filter(l => l.kind === 'post').reduce((n, l) => n + (l.nets?.length || 1), 0) };
  for (const k of ['article', 'post']) if (need[k] && list.quota?.[k] && list.quota[k].left < need[k]) throw new Error(`Your plan has ${list.quota[k].left} ${k === 'post' ? 'social posts' : 'articles'} left for ${need[k]} requested. Nothing was started.`);
  const scope = list.scope || { order_id: orderId };
  const { brand, brief } = list;
  const FN = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/brand-studio`;
  return Promise.all(launches.map(async (l, i) => {
    onState?.(i, 'starting');
    try {
      if (l.kind === 'post') {
        launchSocial({ scope, brand, brief, campaign, nets: l.nets?.length ? l.nets : ['linkedin'], topic: l.topic, source: 'idea', image: l.image !== false, format: undefined }).catch(e => onState?.(i, 'error', e.message));
      } else {
        const topic = l.topic, format = articleFormat(topic).id;
        const settings = { ...studioSettings(brand, brief, topic), format, title: '', audience: campaign.audience || '', claim: topic, topic, angle: topic, campaign_id: campaign.id, length: 'Standard', channel: 'x' };
        const saved = await studioRequest({ action: 'save', ...scope, kind: 'article', settings });
        // Started and left running: the server keeps writing even when this stream is dropped.
        fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${session?.access_token || ''}` }, body: JSON.stringify({ action: 'generate', ...scope, id: saved.item.id, revision: saved.item.revision, request_id: crypto.randomUUID(), stream: true }) })
          .then(r => r.body?.getReader?.()).then(async rd => { if (rd) for (;;) { const { done } = await rd.read(); if (done) break; } }).catch(() => null);
      }
      await new Promise(r => setTimeout(r, 900));
      onState?.(i, 'started');
      return true;
    } catch (e) { onState?.(i, 'error', e.message); return false; }
  }));
}
