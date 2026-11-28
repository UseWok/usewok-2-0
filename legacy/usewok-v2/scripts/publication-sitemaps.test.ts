import { expect,test } from 'bun:test';
import { publicationSitemaps } from './publication-sitemaps.ts';
const posts=[{slug:'guide',title:'Guide',content:'Evidence',published_at:'2026-10-20T00:00:00Z',content_updated_at:'2026-10-21T00:00:00Z',publications:{subdomain:'client',active:true}}];
test('client sitemaps contain only their own verified host and real modification date',async()=>{
  const result=await publicationSitemaps(posts,(async url=>String(url).endsWith('robots.txt')?new Response('User-agent: *\nAllow: /'):new Response('<head><link rel="canonical" href="https://client.usewok.com/guide"></head>',{headers:{'content-type':'text/html'}})) as typeof fetch);
  expect(result.blocked).toEqual([]);
  expect(result.maps[0].xml).toContain('<loc>https://client.usewok.com/guide</loc>');
  expect(result.maps[0].xml).toContain('<lastmod>2026-10-21T00:00:00Z</lastmod>');
});
test('redirecting publication hosts never receive a misleading partial sitemap',async()=>{
  const result=await publicationSitemaps(posts,(async()=>new Response(null,{status:302,headers:{location:'https://usewok.com/'}})) as typeof fetch);
  expect(result.maps).toEqual([]);expect(result.blocked[0].subdomain).toBe('client');
});
test('read copies and excluded pages never receive publication sitemaps',async()=>{
  const result=await publicationSitemaps([{...posts[0],robots:'noindex,follow'},{...posts[0],publications:{subdomain:'read',active:true}}],(async()=>{throw Error('Must not fetch excluded URLs');}) as typeof fetch);
  expect(result).toEqual({maps:[],blocked:[]});
});
test('unreachable client host is explicitly deferred without publishing partial URLs',async()=>{
  const result=await publicationSitemaps(posts,(async()=>{throw Error('Timed out');}) as typeof fetch);
  expect(result.maps).toEqual([]);expect(result.blocked).toEqual([{subdomain:'client',issues:['Timed out']}]);
});