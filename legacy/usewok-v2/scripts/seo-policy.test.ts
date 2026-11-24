import { test, expect } from 'bun:test';
import {cleanSeoHead, readSeo, mainArticleIndexable, productionSchema, isPrivateSeoPath, directoryRobots} from '../src/lib/seo-policy.js';
test('each indexable document has exactly one self canonical and no noindex',()=>{
 const html=cleanSeoHead('<html><head><link href="https://wrong.test" rel="canonical"><link rel="canonical" href="https://usewok.lovable.app/"><meta name="robots" content="noindex"><meta name="googlebot" content="noindex"></head><body>untouched</body></html>','https://usewok.com/blog/example');
 expect(readSeo(html).canonicals).toEqual(['https://usewok.com/blog/example']);
 expect(readSeo(html).noindex).toBe(false);
 expect(html.split('</head>')[1]).toBe('<body>untouched</body></html>');
});
test('admin and all account-entry routes stay out of the index',()=>{
 for(const path of ['/admin','/admin/blog/123','/app','/verify-code','/forgot-password','/reset-password','/welcome','/invite','/invitation','/.lovable/oauth/consent','/mcp','/affiliate/dashboard'])expect(isPrivateSeoPath(path)).toBe(true);
 expect(isPrivateSeoPath('/blog/a')).toBe(false);
 expect(isPrivateSeoPath('/directory/cardjar-app')).toBe(false);
 expect(isPrivateSeoPath('/affiliates')).toBe(false);
});
test('directory pages never receive noindex while loading or during a temporary error',()=>{
 expect(directoryRobots({slug:'cardjar-app',listing:null,loading:true,error:false})).toBe('index,follow');
 expect(directoryRobots({slug:'cardjar-app',listing:null,loading:false,error:true})).toBe('index,follow');
 expect(directoryRobots({slug:'cardjar-app',listing:null,loading:false,error:false})).toBe('noindex,follow');
 expect(directoryRobots({slug:'cardjar-app',listing:{name:'Cardjar'},loading:false,error:false})).toBe('index,follow');
});
test('main sitemap excludes noindex, publication duplicates and external canonical pages',()=>{
 expect(mainArticleIndexable({slug:'a',robots:'noindex,follow'})).toBe(false);
 expect(mainArticleIndexable({slug:'a',publications:{active:true,subdomain:'nanofile'}})).toBe(false);
 expect(mainArticleIndexable({slug:'a',canonical_url:'https://other.test/blog/a'})).toBe(false);
 expect(mainArticleIndexable({slug:'a',canonical_url:'https://usewok.lovable.app/blog/a'})).toBe(true);
});
test('structured data never retains the template domain, but real customer domains are preserved',()=>{
 expect(productionSchema({url:'https://usewok.lovable.app/blog/a',sameAs:'https://cardjar.app'})).toEqual({url:'https://usewok.com/blog/a',sameAs:'https://cardjar.app'});
});