import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fetchPublishedArticles } from './article-prerender.ts';
import { articleUrl } from '../supabase/functions/_shared/article-document.ts';
import { articleLinkMode, articleLinkRel, publicArticleIssues } from '../supabase/functions/_shared/article-links.js';
import { attributes, readSeo, noindex } from '../src/lib/seo-policy.js';

export async function validateArticleLinks(dir: string) {
  const posts = await fetchPublishedArticles();
  if (!posts) throw new Error('Cannot verify current published articles');
  const failures: string[] = [];
  let checked = 0;
  for (const post of posts) {
    if (post.publications?.subdomain === 'read' || noindex(post.robots)) continue;
    const file = resolve(dir, 'blog', post.slug, 'index.html');
    if (!existsSync(file)) { failures.push(`${post.slug}: missing public HTML`); continue; }
    const html = readFileSync(file, 'utf8');
    const seo = readSeo(html);
    const canonical = articleUrl(post);
    if (seo.canonicals.length !== 1 || seo.canonicals[0] !== canonical) failures.push(`${post.slug}: canonical mismatch`);
    if (seo.noindex) failures.push(`${post.slug}: unexpected public noindex`);
    const article = html.match(/<article data-uw-prerender>([\s\S]*?)<\/article>/i)?.[1] || '';
    if (!article) failures.push(`${post.slug}: missing readable article`);
    for (const match of article.matchAll(/<a\b[^>]*>/gi)) {
      const a = attributes(match[0]);
      if (!a.href) continue;
      const expected = articleLinkRel(a.href.replace(/&amp;/g, '&'), articleLinkMode(post), canonical, post.sponsored_domains || []);
      const rel = (a.rel || '').toLowerCase().split(/\s+/);
      if (rel.includes('nofollow')) failures.push(`${post.slug}: public nofollow link`);
      if ((expected || '').includes('sponsored') !== rel.includes('sponsored')) failures.push(`${post.slug}: sponsored relation mismatch for ${a.href}`);
    }
    const review = publicArticleIssues(post);
    if (review.length) failures.push(`${post.slug}: editorial publication blockers: ${review.join(', ')}`);
    checked++;
  }
  console.log(`Article validation: ${checked} public articles including client subdomains, ${failures.length} technical failures`);
  for (const failure of failures) console.error(failure);
  return { checked, failures };
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const index = process.argv.indexOf('--dir');
  const result = await validateArticleLinks(index >= 0 ? process.argv[index + 1] : 'dist');
  if (result.failures.length) process.exitCode = 1;
}