import { articleUrl, escapeHtml, type ArticleRow } from '../supabase/functions/_shared/article-document.ts';
import { readSeo, noindex } from '../src/lib/seo-policy.js';
import { publicArticleIssues } from '../supabase/functions/_shared/article-links.js';
import { robotsAllows } from './validate-production-seo.ts';

/** One host per sitemap; refuse partial output or sitemap claims for redirecting hosts. */
export async function publicationSitemaps(posts: ArticleRow[], request: typeof fetch = fetch) {
  const groups = new Map<string, ArticleRow[]>();
  for (const post of posts) {
    const sub=post.publications?.active ? post.publications.subdomain : null;
    if (!sub || sub==='read' || noindex(post.robots) || publicArticleIssues(post).length) continue;
    groups.set(sub,[...(groups.get(sub)||[]),post]);
  }
  const maps: Array<{subdomain:string;xml:string}>=[], blocked: Array<{subdomain:string;issues:string[]}>=[];
  await Promise.all([...groups].map(async([subdomain, rows])=>{
    try {
    const origin=`https://${subdomain}.usewok.com`;
    const issues:string[]=[];
    const robots=await request(`${origin}/robots.txt`,{redirect:'manual',signal:AbortSignal.timeout(15000)});
    if(robots.status>=500||robots.status===429)throw new Error(`Publication robots temporarily unavailable: ${subdomain}`);
    const robotsText=robots.status===200?await robots.text():'';
    if(robots.status>=300&&robots.status<400)issues.push(`robots redirects HTTP ${robots.status}`);
    const entries:string[]=[];
    for(const post of rows){
      const url=articleUrl(post);
      const response=await request(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
      if(response.status>=500||response.status===429)throw new Error(`Publication article temporarily unavailable: ${url}`);
      const seo=readSeo(await response.text());
      if(response.status!==200||seo.redirect||seo.noindex||noindex(response.headers.get('x-robots-tag'))||seo.canonicals.length!==1||seo.canonicals[0]!==url||!robotsAllows(robotsText,new URL(url).pathname,'Googlebot'))issues.push(`${post.slug}: HTTP ${response.status} or non-indexable identity`);
      const timestamp=post.content_updated_at||post.published_at;
      entries.push(`<url><loc>${escapeHtml(url)}</loc>${timestamp?`<lastmod>${escapeHtml(timestamp)}</lastmod>`:''}</url>`);
    }
    if(issues.length){blocked.push({subdomain,issues});return;}
    maps.push({subdomain,xml:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`});
    } catch(error) {
      // Fail this host closed; never advertise a stale/partial map or break healthy hosts.
      blocked.push({subdomain,issues:[error instanceof Error ? error.message : String(error)]});
    }
  }));
  return {maps,blocked};
}