import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fetchPublishedArticles, prerenderArticles } from "./article-prerender.ts";
import { readSeo } from '../src/lib/seo-policy.js';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import { renderArticle } from '../supabase/functions/_shared/article-document.ts';

const originalFetch = globalThis.fetch;
const dirs: string[] = [];
afterEach(() => {
  globalThis.fetch = originalFetch;
  dirs.splice(0).forEach(dir => rmSync(dir, { recursive: true, force: true }));
});

test("search copies preserve semantic article sections and canonical identity", async () => {
  const dir = mkdtempSync(join(tmpdir(), "article-search-test-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<html><head><title>Home</title><meta name="description" content="Home"><link rel="canonical" href="https://usewok.com/"><meta name="robots" content="noindex"></head><body><div id="root"></div></body></html>');
  globalThis.fetch = (async url => String(url).includes("blog_posts") ? Response.json([{
    slug: "early-retirement", title: "Retirement planning", content: "## Risk scenarios\n\nCompare difficult periods.\n\n### Historical returns\n\nCheck assumptions.", published_at: "2026-10-27T14:32:00Z",
  }]) : Response.json([])) as typeof fetch;
  await prerenderArticles(dir);
  const html = readFileSync(join(dir, "blog/early-retirement/index.html"), "utf8");
  expect(html).toContain('<h1>Retirement planning</h1>');
  expect(html).toContain('<h2>Risk scenarios</h2>');
  expect(html).toContain('<h3>Historical returns</h3>');
  expect(html).toContain('<link rel="canonical" href="https://usewok.com/blog/early-retirement"');
  expect(readSeo(html).canonicals).toEqual(['https://usewok.com/blog/early-retirement']);
  expect(readSeo(html).noindex).toBe(false);
});

test("public sponsored articles preserve indexability, hrefs and editorial references while reader import stays unchanged", async () => {
  const dir = mkdtempSync(join(tmpdir(), "article-commercial-test-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<html><head><title>Home</title></head><body><div id="root"></div></body></html>');
  const post = { slug: "client-article", title: "Client article", link_mode: "sponsored", sponsored_domains: ["client.com"], intro: '<p><a href="https://client.com/start">Start</a></p>', content: '<link rel="canonical" href="https://client.com/wrong"><meta name="robots" content="noindex">\n\n[Client](https://client.com) [Source](https://google.com) [UseWok](/blog)', published_at: "2026-11-01T06:00:00Z" };
  globalThis.fetch = (async url => String(url).includes("blog_posts") ? Response.json([post]) : Response.json([])) as typeof fetch;
  await prerenderArticles(dir);
  const html = readFileSync(join(dir, "blog/client-article/index.html"), "utf8");
  expect(readSeo(html).noindex).toBe(false);
  expect(readSeo(html).canonicals).toEqual(['https://usewok.com/blog/client-article']);
  expect(html).toContain('<a href="https://client.com/" rel="sponsored noopener noreferrer">Client</a>');
  expect(html).toContain('<a href="https://google.com/" rel="noopener noreferrer">Source</a>');
  expect(html).toContain('<a href="https://client.com/start" rel="sponsored noopener noreferrer">Start</a>');
  expect(html).not.toContain('nofollow');
  expect((html.match(/rel="canonical"/g) || []).length).toBe(1);
  expect(html).not.toContain('content="noindex"');
  const deps = { unified, remarkParse, remarkGfm, remarkRehype, rehypeRaw, rehypeStringify };
  expect(renderArticle(post, deps)).not.toContain('rel="sponsored');
});

test("current article data failure cannot silently publish obsolete client link policy", async () => {
  const dir = mkdtempSync(join(tmpdir(), "article-unavailable-test-"));
  dirs.push(dir);
  writeFileSync(join(dir, "index.html"), '<html><head></head><body><div id="root"></div></body></html>');
  globalThis.fetch = (async () => new Response(null, { status: 503 })) as typeof fetch;
  await expect(prerenderArticles(dir)).rejects.toThrow('Current articles unavailable');
});

test('a transient article source timeout recovers current data', async () => {
  let calls = 0;
  globalThis.fetch = (async () => {
    if (++calls === 1) throw new DOMException('expired', 'TimeoutError');
    return Response.json([{ slug: 'current-guide', title: 'Current guide' }]);
  }) as typeof fetch;
  expect((await fetchPublishedArticles())?.[0].slug).toBe('current-guide');
  expect(calls).toBe(2);
});

test.each(['blog_redirects', 'blog_retired_urls', 'blog_search_exclusions'])('unavailable %s never becomes a successful build with missing identities', async table => {
  const dir = mkdtempSync(join(tmpdir(), 'article-identities-test-')); dirs.push(dir);
  writeFileSync(join(dir, 'index.html'), '<html><head></head><body><div id="root"></div></body></html>');
  globalThis.fetch = (async url => (String(url).includes(`/rest/v1/${table}?`) || String(url).includes(`_source=${table}`))
    ? new Response(null, { status: 403 }) : Response.json([])) as typeof fetch;
  await expect(prerenderArticles(dir)).rejects.toThrow('identities unavailable');
});
test("stored SEO fields and significant content dates override generic metadata", async () => {
  const dir = mkdtempSync(join(tmpdir(), "article-metadata-test-")); dirs.push(dir);
  writeFileSync(join(dir,"index.html"),'<html><head><title>Home</title></head><body><div id="root"></div></body></html>');
  globalThis.fetch = (async url => String(url).includes("blog_posts") ? Response.json([{slug:"guide",title:"Real guide",content:"Evidence",meta_title:"Search-specific title",meta_description:"Verified summary",published_at:"2026-10-20T00:00:00Z",content_updated_at:"2026-10-21T00:00:00Z",updated_at:"2026-11-01T00:00:00Z"}]) : Response.json([])) as typeof fetch;
  await prerenderArticles(dir);
  const html=readFileSync(join(dir,"blog/guide/index.html"),"utf8");
  expect(html).toContain('<title>Search-specific title</title>');
  expect(html).toContain('content="Verified summary"');
  expect(html).toContain('"dateModified":"2026-10-21T00:00:00Z"');
});
test("main-host migrated articles retain individual canonical pages regardless of featured selection", async () => {
  const dir = mkdtempSync(join(tmpdir(), "article-main-host-test-")); dirs.push(dir);
  writeFileSync(join(dir,"index.html"),'<html><head><title>Home</title></head><body><div id="root"></div></body></html>');
  globalThis.fetch = (async url => String(url).includes("blog_posts") ? Response.json([
    {slug:"spacesphere-live-review",title:"SpaceSphere review",content:"Verified article",publication_id:null,featured:true,canonical_url:"https://usewok.com/blog/spacesphere-live-review",published_at:"2026-10-01T00:00:00Z"},
    {slug:"spacesphere-features",title:"SpaceSphere features",content:"Verified features",publication_id:null,featured:false,published_at:"2026-10-02T00:00:00Z"},
  ]) : Response.json([])) as typeof fetch;
  await prerenderArticles(dir);
  const index=readFileSync(join(dir,"blog/index.html"),"utf8");
  expect(index).toContain('href="https://usewok.com/blog/spacesphere-live-review"');
  expect(index).not.toContain('href="https://usewok.com/blog/spacesphere-features"');
  expect(readSeo(readFileSync(join(dir,"blog/spacesphere-features/index.html"),"utf8")).canonicals).toEqual(["https://usewok.com/blog/spacesphere-features"]);
});