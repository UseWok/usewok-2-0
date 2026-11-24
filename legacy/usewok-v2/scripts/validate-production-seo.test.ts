import {test,expect} from 'bun:test';
import {pageIssues,robotsAllows,sitemapUrls,privatePageIssues,discoveryIssues,variantIssues} from './validate-production-seo.ts';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateProduction} from './validate-production-seo.ts';
const url='https://usewok.com/blog/a',head='<head><link rel="canonical" href="https://usewok.com/blog/a"></head>',headers=new Headers({'content-type':'text/html'});
test('production validation accepts self canonical, HTTP 200 and allowed robots',()=>expect(pageIssues(url,200,head,headers,'User-agent: *\nAllow: /')).toEqual([]));
test('production validation fails for duplicate canonical',()=>expect(pageIssues(url,200,head.replace('</head>','<link rel="canonical" href="https://usewok.com/blog/a"></head>'),headers,'')).toContain('2 canonical tags'));
test('production validation rejects another canonical domain',()=>expect(pageIssues(url,200,head.replaceAll('usewok.com','usewok.lovable.app'),headers,'')).toContain('canonical on another domain'));
test('production validation rejects non-200 and redirect URLs',()=>{expect(pageIssues(url,404,head,headers,'')).toContain('HTTP 404');expect(pageIssues(url,301,head,headers,'')).toContain('redirect HTTP 301');});
test('production validation fails for noindex metadata and headers',()=>{expect(pageIssues(url,200,head.replace('</head>','<meta name="robots" content="noindex"></head>'),headers,'')).toContain('noindex meta/header');expect(pageIssues(url,200,head,new Headers({'content-type':'text/html','x-robots-tag':'googlebot: noindex'}),'')).toContain('noindex meta/header');});
test('production validation fails when robots blocks an indexable page',()=>{expect(pageIssues(url,200,head,headers,'User-agent: *\nDisallow: /blog')).toContain('robots blocks *');expect(robotsAllows('User-agent: *\nDisallow: /\nAllow: /blog','/blog/a')).toBe(true);});
test('sitemap XML entities are decoded before HTTP checks',()=>expect(sitemapUrls('<url><loc>https://usewok.com/a?x=1&amp;y=2</loc></url>')).toEqual(['https://usewok.com/a?x=1&y=2']));
test('built-file validation checks the homepage file and succeeds only for a valid self canonical',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'seo-built-test-'));
 try{
  writeFileSync(join(dir,'sitemap.xml'),'<urlset><url><loc>https://usewok.com/</loc></url></urlset>');
  writeFileSync(join(dir,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://usewok.com/sitemap.xml');
  writeFileSync(join(dir,'index.html'),'<html><head><link rel="canonical" href="https://usewok.com/"></head></html>');
  expect((await validateProduction({dir,privatePaths:[]})).failed).toBe(0);
  writeFileSync(join(dir,'index.html'),'<html><head></head></html>');
  expect((await validateProduction({dir,privatePaths:[]})).failed).toBe(1);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('private entry is excluded by readable noindex, not by hiding it from the crawler',()=>{
 const html='<head><meta name="robots" content="noindex,follow"></head>';
 expect(privatePageIssues(200,head,headers,'User-agent: *\nAllow: /','/admin')).toContain('private page missing static noindex');
 expect(privatePageIssues(200,html,headers,'User-agent: *\nDisallow: /admin','/admin')).toContain('robots prevents Googlebot reading noindex');
 expect(privatePageIssues(200,html,headers,'User-agent: *\nAllow: /','/admin')).toEqual([]);
});
test('query and html aliases consolidate to the clean public URL',()=>{
 expect(variantIssues(url,200,head)).toEqual([]);
 expect(variantIssues(url,200,head.replace('/blog/a','/blog/a.html'))).toContain('duplicate variant has incorrect canonical');
});
test('published public articles need ordinary links from their index',()=>{
 expect(discoveryIssues([url],'<a href="/blog/a">Article</a>')).toEqual([]);
 expect(discoveryIssues([url],'<span>Article</span>')).toEqual([url]);
});