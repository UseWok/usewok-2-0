// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
// Public routes are listed statically; blog entries come from the database so the
// sitemap always matches what is actually published.

import { writeFileSync } from "fs";
import { resolve } from "path";
import { fetchDirectoryPages } from './directory-prerender.ts';
import { resolveCloudBuildSettings } from './cloud-build-settings.ts';
import { mainArticleIndexable } from '../src/lib/seo-policy.js';
import { sitemapEligibility } from './sitemap-policy.ts';
import { readFileSync } from 'fs';
import { publicArticleIssues } from '../supabase/functions/_shared/article-links.js';
import { fetchSeoText } from './seo-fetch.ts';

const BASE_URL = "https://usewok.com";

const cloud = resolveCloudBuildSettings();
const SUPABASE_URL = cloud.VITE_SUPABASE_URL;
const SUPABASE_KEY = cloud.VITE_SUPABASE_PUBLISHABLE_KEY;

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// Only content pages that should appear in search results.
const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/directory", changefreq: "daily", priority: "0.8" },
];

/** Same source and filters as the public blog list: published, with a due published_at. */
async function fetchPublishedPosts(): Promise<SitemapEntry[] | null> {
  const url =
    `${SUPABASE_URL}/rest/v1/blog_posts` +
    `?select=slug,title,content,intro,excerpt,robots,canonical_url,content_updated_at,published_at,publications(subdomain,active)&status=eq.published` +
    `&published_at=not.is.null&published_at=lte.${new Date().toISOString()}` +
    `&order=published_at.desc`;
  try {
    const { response: res, body } = await fetchSeoText(url, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    }, { label: 'Sitemap published articles source' });
    if (!res.ok) return null;
    const rows = JSON.parse(body) as Array<{
      slug: string; robots?: string; canonical_url?: string; content_updated_at?: string; published_at?: string;
      publications?: { subdomain?: string; active?: boolean } | null;
    }>;
    // Publication articles live on their own subdomain (the address that renders without redirect).
    // read.usewok.com is the importer copy (noindex), never a search-engine address.
    // A sitemap may only list URLs of its own host, so client-subdomain articles are excluded here.
    const invalid = rows.filter(row => mainArticleIndexable(row) && publicArticleIssues(row).length);
    if (invalid.length) throw new Error(`Published articles require editorial withdrawal/review: ${invalid.map(row => row.slug).join(', ')}`);
    return rows.filter(mainArticleIndexable).map((row) => ({
      path: `/blog/${row.slug}`,
      // Page-specific authoritative timestamp of the last content change.
      lastmod: (row.content_updated_at || row.published_at || "").slice(0, 10) || undefined,
      changefreq: "monthly" as const,
      priority: "0.7",
    }));
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Sitemap published articles source unavailable');
    return null;
  }
}

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${(BASE_URL + e.path).replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

const [posts, directory] = await Promise.all([fetchPublishedPosts(), fetchDirectoryPages(cloud)]);
// Keep the old file untouched, but fail rather than silently publishing stale URLs.
if (posts === null || directory === null) throw new Error('Sitemap data unavailable; refusing to publish a stale or partial sitemap');
// Validate the rules that will actually be deployed, not a stale robots.txt.
const robots = readFileSync(resolve('public/robots.txt'), 'utf8');
const entries = [...new Map([...staticEntries, ...posts, ...directory.filter(r => /^[a-z0-9-]+$/.test(r.slug)).map((r) => ({ path: `/directory/${r.slug}`, lastmod: (r.updated_at || r.published_at || '').slice(0,10) || undefined, changefreq: 'monthly' as const, priority: '0.7' }))].map(e => [e.path,e])).values()];
const kept: SitemapEntry[]=[];
const excluded: {url:string;reason:string}[]=[];
const pending: string[]=[];
const queue=[...entries];
await Promise.all(Array.from({length:6},async()=>{while(queue.length){const entry=queue.shift();if(!entry)break;const url=BASE_URL+entry.path;
 const { response, body: html } = await fetchSeoText(url, {}, { label: `Sitemap URL ${url}` });
 const eligibility=sitemapEligibility(url,response.status,html,response.headers,robots);
 if(!eligibility.include)excluded.push({url,reason:eligibility.reason||'ineligible'});
 else { kept.push(entry); if(eligibility.pending)pending.push(url); }
}}));
kept.sort((a,b)=>entries.findIndex(e=>e.path===a.path)-entries.findIndex(e=>e.path===b.path));
for(const entry of staticEntries)if(!kept.some(e=>e.path===entry.path))throw new Error(`Required index page failed production eligibility: ${entry.path}`);
writeFileSync(resolve('public/sitemap.xml'), generateSitemap(kept));
console.log(`sitemap.xml written (${kept.length-pending.length} verified HTTP 200 entries; ${pending.length} new pages require postbuild validation; ${excluded.length} redirects/noindex/duplicates excluded)`);
for(const url of pending)console.log(`Pending deployment verification ${url}`);
for(const row of excluded)console.log(`Excluded ${row.url}: ${row.reason}`);
