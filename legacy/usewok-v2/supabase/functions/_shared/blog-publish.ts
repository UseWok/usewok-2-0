import { fitSlug, suffixedSlug } from './seo-fit.js';
// Publishes one ready article to its workspace's verified UseWok blog (Publish button, and Auto publish once its images are ready).
// Shared by brand-studio and article-visuals so both apply the same slug rules and indexing re-arm.
export async function publishArticleToBlog(db: any, row: any, scope: string, userId: string) {
  const { data: blog } = await db.from('brand_studio_blogs').select('*').eq('scope_key', scope).eq('user_id', userId).maybeSingle();
  if (!blog || blog.configuration_status !== 'verified' || row.kind !== 'article' || !row.body || row.body.trim().length < 20) return null;
  const base = fitSlug(row.seo?.slug || row.title || '') || 'article';
  const { data: taken } = await db.from('brand_studio_items').select('id,public_url').neq('id', row.id).like('public_url', `${blog.public_base_url}/%`);
  const used = new Set((taken || []).map((r: any) => r.public_url));
  let slug = base; for (let n = 2; used.has(`${blog.public_base_url}/${slug}`); n++) slug = suffixedSlug(base, n);
  const { data, error } = await db.from('brand_studio_items').update({ status: 'published', public_url: `${blog.public_base_url}/${slug}`, published_at: row.published_at || new Date().toISOString(), seo: { ...(row.seo || {}), slug }, ...(row.status !== 'published' || row.seo?.slug !== slug ? { index_slug: slug, index_due_at: new Date(Date.now() + 600000).toISOString() } : {}), updated_at: new Date().toISOString() }).eq('id', row.id).select('*').single();
  if (error) throw error; return data;
}
