import { supabase } from '@/integrations/supabase/client';
import { studioRequest, studioSettings } from '@/lib/brand-studio';

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/brand-studio`;
export const SOCIAL_NETS = ['linkedin', 'x', 'mastodon'];

/** Launch from the Social Posts create window: one saved post per network (one creation group), then the server writer
 *  (generate_social: owner prompt, Gemini 3.8 Flash high) streams real steps. Returns the final event (done | needs_input). */
export async function launchSocial({ scope, brand, brief, campaign, nets, topic, source, article, availability, image, format, onStep }) {
  const group = crypto.randomUUID();
  const text = String(topic || '').slice(0, 2000);
  const ids = [];
  for (const channel of SOCIAL_NETS.filter(n => nets.includes(n))) {
    const settings = { ...studioSettings(brand, brief, text), format: format || 'Useful point', title: '', audience: campaign?.audience || '', claim: text.slice(0, 1000), topic: text, angle: text.slice(0, 300), campaign_id: campaign?.id, length: 'Auto', channel, group, source: source || 'idea', source_article: article?.id || null, availability: source === 'update' ? (availability || 'live') : null, with_image: Boolean(image) };
    const saved = await studioRequest({ action: 'save', ...scope, kind: 'post', settings });
    ids.push(saved.item.id);
  }
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(FN_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${session?.access_token || ''}` }, body: JSON.stringify({ action: 'generate_social', ...scope, ids, request_id: crypto.randomUUID() }) });
  if (!(res.headers.get('content-type') || '').includes('ndjson')) { const d = await res.json().catch(() => ({})); const e = new Error(d?.error || 'Generation could not start.'); e.quota = d?.quota; throw e; }
  const reader = res.body.getReader(), dec = new TextDecoder(); let buf = '', end = null;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true }); const lines = buf.split('\n'); buf = lines.pop() || '';
    for (const l of lines) { if (!l.trim()) continue; let ev; try { ev = JSON.parse(l); } catch { continue; } if (ev.type === 'step') onStep?.(ev.step); else if (['done', 'error', 'needs_input'].includes(ev.type)) end = ev; }
  }
  if (!end) throw new Error('The connection closed early. Your drafts keep generating: check the list in a moment.');
  if (end.type === 'error') { const e = new Error(end.error); e.quota = end.quota; throw e; }
  return end;
}
