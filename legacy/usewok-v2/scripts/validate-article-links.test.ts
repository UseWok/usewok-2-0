import { afterEach, expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateArticleLinks } from './validate-article-links.ts';

const original = globalThis.fetch;
const dirs: string[] = [];
afterEach(() => { globalThis.fetch = original; for (const dir of dirs.splice(0)) rmSync(dir,{recursive:true,force:true}); });
test('publication gate rejects a client dofollow regression and unexpected nofollow', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'article-gate-')); dirs.push(dir);
  mkdirSync(join(dir,'blog/client'),{recursive:true});
  const file = join(dir,'blog/client/index.html');
  const post = {slug:'client',title:'Client',content:'Client content',link_mode:'sponsored',sponsored_domains:['client.com']};
  globalThis.fetch = (async () => Response.json([post])) as typeof fetch;
  const html = '<head><link rel="canonical" href="https://usewok.com/blog/client"></head><article data-uw-prerender><a href="https://client.com" rel="REL">Client</a></article>';
  writeFileSync(file,html.replace('REL','sponsored noopener'));
  expect((await validateArticleLinks(dir)).failures).toEqual([]);
  writeFileSync(file,html.replace('REL','noopener'));
  expect((await validateArticleLinks(dir)).failures[0]).toContain('sponsored relation mismatch');
  writeFileSync(file,html.replace('REL','sponsored nofollow'));
  expect((await validateArticleLinks(dir)).failures[0]).toContain('public nofollow link');
});