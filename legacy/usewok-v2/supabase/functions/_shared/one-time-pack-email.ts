import { sendTemplateEmail } from './transactional-email-templates/send-email.ts';

/** One email per pack and stage (managed idempotency key), to the workspace's customer. */
export async function sendOneTimePackEmail(db: any, packId: string, extra: { scan?: { score?: number; prompts?: number; mentions?: number }; stage?: 'article' | 'post' } = {}) {
  const { data: p } = await db.from('one_time_packs').select('id,kind,article_url,post_url,orders(customer_email,automation_test,organizations(name))').eq('id', packId).maybeSingle();
  const to = p?.orders?.customer_email;
  if (!p || !to || p.orders?.automation_test) return { sent: false };
  const variant = p.kind === 'scan_once' ? 'scan' : p.kind === 'founder_boost' ? (extra.stage === 'post' ? 'boost_post' : 'boost_article') : 'article';
  const r = await sendTemplateEmail('one-time-pack', to, { idempotencyKey: `one-time-pack-${p.id}-${variant}`, replyTo: 'support@usewok.com', templateData: { variant, company: p.orders?.organizations?.name, articleUrl: p.article_url, postUrl: p.post_url, ...(extra.scan || {}) } });
  await db.from('one_time_packs').update({ emailed_at: new Date().toISOString() }).eq('id', p.id);
  return r;
}
