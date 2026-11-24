import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { cleanSeoHead, isPrivateSeoPath, SEO_ORIGIN } from '../src/lib/seo-policy.js';

/** Derive exact private paths from the actual router; dynamic paths retain client-side noindex. */
export function privateRoutePaths(source: string): string[] {
  return [...new Set([...source.matchAll(/<Route\s+path="([^"]+)"/g)]
    .map(match => match[1])
    .filter(path => path.startsWith('/') && !/[:*]/.test(path) && isPrivateSeoPath(path)))];
}

export function privateSeoPlugin() {
  let root = process.cwd(), outDir = 'dist';
  return {
    name: 'usewok-private-seo', apply: 'build' as const,
    configResolved(config: { root: string; build: { outDir: string } }) {
      root = config.root; outDir = resolve(root, config.build.outDir);
    },
    closeBundle() {
      const templatePath = resolve(outDir, 'index.html');
      if (!existsSync(templatePath)) throw new Error('Private SEO requires the built application shell');
      // Private entries boot the unchanged app, never contain the public homepage fallback.
      const template = readFileSync(templatePath, 'utf8')
        .replace(/<noscript>\s*<main class="no-js-home">[\s\S]*?<\/main>\s*<\/noscript>/i, '')
        .replace(/<div\s+id="deferred-seo-figures"[\s\S]*?<\/div>/i, '');
      const paths = privateRoutePaths(readFileSync(resolve(root, 'src/App.jsx'), 'utf8'));
      for (const path of paths) {
        const file = resolve(outDir, `${path.slice(1)}/index.html`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, cleanSeoHead(template, `${SEO_ORIGIN}${path}`, 'noindex,follow'));
      }
      console.log(`[private-seo] ${paths.length} private entry documents carry static noindex`);
    },
  };
}