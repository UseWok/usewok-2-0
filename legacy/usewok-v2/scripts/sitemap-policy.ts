import { readSeo, noindex, SEO_ORIGIN } from '../src/lib/seo-policy.js';
import { robotsAllows } from './validate-production-seo.ts';

export function sitemapEligibility(url: string, status: number, html: string, headers: Headers, robots: string) {
  // A new page is generated in this deployment: postbuild must verify its actual document.
  if (status === 404) return { include: true, pending: true, reason: null };
  const seo = readSeo(html);
  if (status === 200 && !seo.noindex && !noindex(headers.get('x-robots-tag')) && !seo.redirect && url !== `${SEO_ORIGIN}/` && seo.canonicals.length === 1 && seo.canonicals[0] === `${SEO_ORIGIN}/`) {
    return { include: true, pending: true, reason: null };
  }
  const reason = status !== 200 ? `HTTP ${status}`
    : seo.redirect ? 'HTML redirect'
    : seo.noindex || noindex(headers.get('x-robots-tag')) ? 'noindex'
    : !headers.get('content-type')?.includes('text/html') ? 'not HTML'
    : seo.canonicals.length !== 1 ? `${seo.canonicals.length} canonical tags`
    : seo.canonicals[0] !== url ? 'duplicate/external canonical'
    : ['*', 'Googlebot', 'Bingbot'].some(agent => !robotsAllows(robots, new URL(url, SEO_ORIGIN).pathname, agent)) ? 'robots blocked'
    : null;
  return { include: reason === null, pending: false, reason };
}