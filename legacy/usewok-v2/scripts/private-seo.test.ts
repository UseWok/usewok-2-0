import { test, expect } from 'bun:test';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { privateRoutePaths, privateSeoPlugin } from './private-seo.ts';
import { readSeo, privateSeoBootstrap } from '../src/lib/seo-policy.js';
test('private entries are derived from the router, without including public pages',()=>{
 expect(privateRoutePaths('<Route path="/admin"/><Route path="/admin/blog/:id"/><Route path="/forgot-password"/><Route path="/blog"/>')).toEqual(['/admin','/forgot-password']);
 expect(privateRoutePaths(readFileSync('src/App.jsx','utf8'))).toContain('/.lovable/oauth/consent');
});
test('built private page contains static noindex and boots the same app',()=>{
 const root=mkdtempSync(join(tmpdir(),'private-seo-'));
 try{
  mkdirSync(join(root,'src'));mkdirSync(join(root,'dist'));
  writeFileSync(join(root,'src/App.jsx'),'<Route path="/admin"/>');
  writeFileSync(join(root,'dist/index.html'),'<html><head><script src="/assets/app.js"></script></head><body><noscript><main class="no-js-home">Public marketing copy</main></noscript><div id="root"></div></body></html>');
  const plugin=privateSeoPlugin();plugin.configResolved({root,build:{outDir:'dist'}});plugin.closeBundle();
  const html=readFileSync(join(root,'dist/admin/index.html'),'utf8');
  expect(readSeo(html).noindex).toBe(true);
  expect(html).toContain('/assets/app.js');
  expect(html).not.toContain('Public marketing copy');
 }finally{rmSync(root,{recursive:true,force:true});}
});
test('early fallback guard applies noindex to dynamic admin paths, never public pages',()=>{
 const script=privateSeoBootstrap().replace(/^<script[^>]*>|<\/script>$/g,'');
 const nodes: {content?:string;name?:string}[]=[];
 const doc={head:{querySelectorAll:()=>[],appendChild:(node:object)=>nodes.push(node)},createElement:()=>({})};
 const run=new Function('location','document',script);
 run({pathname:'/blog/a'},doc);expect(nodes.length).toBe(0);
 run({pathname:'/admin/blog/123'},doc);expect(nodes[0]?.content).toBe('noindex,follow');
});