import { test, expect } from 'bun:test';
import { sitemapEligibility } from './sitemap-policy.ts';
const url='https://usewok.com/blog/new-article';
const headers=new Headers({'content-type':'text/html'});
const html=`<head><link rel="canonical" href="${url}"></head>`;
test('new published source-backed pages enter sitemap only pending postbuild verification',()=>{
 expect(sitemapEligibility(url,404,'',headers,'').pending).toBe(true);
 expect(sitemapEligibility(url,200,html.replace(url,'https://usewok.com/'),headers,'').pending).toBe(true);
 expect(sitemapEligibility(url,200,html,headers,'').pending).toBe(false);
});
test('redirects, explicit noindex and non-self canonicals never enter the sitemap',()=>{
 expect(sitemapEligibility(url,301,html,headers,'').include).toBe(false);
 expect(sitemapEligibility(url,200,html.replace('</head>','<meta name="robots" content="noindex"></head>'),headers,'').include).toBe(false);
 expect(sitemapEligibility(url,200,html.replace(url,'https://other.example/article'),headers,'').include).toBe(false);
 expect(sitemapEligibility(url,200,html.replace(url,'https://usewok.com/').replace('</head>','<meta name="robots" content="noindex"></head>'),headers,'').include).toBe(false);
});