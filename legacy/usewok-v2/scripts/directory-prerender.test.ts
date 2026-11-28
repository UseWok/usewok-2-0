import { afterEach, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CLOUD_FALLBACK, resolveCloudBuildSettings } from './cloud-build-settings.ts';
import { directoryPrerenderPlugin, fetchDirectoryPages } from './directory-prerender.ts';

const originalFetch = globalThis.fetch;
const originalCwd = process.cwd();
const temporary: string[] = [];
const listing = {
  slug: 'cardjar-app', name: 'Cardjar', website_url: 'https://cardjar.app',
  domain: 'cardjar.app', category: 'Software', tagline: 'Digital cards',
  description: 'Card software', published_at: '2026-10-19T00:00:00Z',
};
function tempDirectory() {
  const dir = mkdtempSync(join(tmpdir(), 'directory-prerender-test-'));
  temporary.push(dir);
  return dir;
}
afterEach(() => {
  globalThis.fetch = originalFetch;
  process.chdir(originalCwd);
  for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

test('isolated import refuses the live project and keeps an explicit local target', () => {
  const previous = process.env.USEWOK_IMPORT;
  process.env.USEWOK_IMPORT = '1';
  try {
    expect(() => resolveCloudBuildSettings({})).toThrow(/live backend|missing/i);
    expect(resolveCloudBuildSettings({
      USEWOK_IMPORT: '1',
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'import-isolated-local',
      VITE_SUPABASE_PROJECT_ID: 'import-local',
    }).VITE_SUPABASE_URL).toBe('http://127.0.0.1:54321');
  } finally {
    if (previous === undefined) delete process.env.USEWOK_IMPORT;
    else process.env.USEWOK_IMPORT = previous;
  }
});

test('builds without environment files do not contact the live project', async () => {
  process.chdir(tempDirectory());
  expect(resolveCloudBuildSettings({})).toEqual({
    VITE_SUPABASE_URL: '',
    VITE_SUPABASE_PUBLISHABLE_KEY: '',
    VITE_SUPABASE_PROJECT_ID: '',
  });
  let called = false;
  globalThis.fetch = (async () => { called = true; return Response.json([listing]); }) as typeof fetch;
  expect(await fetchDirectoryPages(resolveCloudBuildSettings({}))).toBeNull();
  expect(called).toBe(false);
  expect(() => resolveCloudBuildSettings({ VITE_SUPABASE_URL: CLOUD_FALLBACK.VITE_SUPABASE_URL })).toThrow(/live backend/);
});

test('mode-resolved public settings reach directory generation instead of an unrelated fallback', async () => {
  const dir = tempDirectory();
  mkdirSync(join(dir, 'output'));
  writeFileSync(join(dir, 'output/index.html'), '<html><head><script src="/assets/app.js"></script></head><body></body></html>');
  const settings = resolveCloudBuildSettings({
    VITE_SUPABASE_URL: 'https://mode-specific.example',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'public-test-key',
  });
  globalThis.fetch = (async (url, init) => {
    expect(String(url)).toStartWith('https://mode-specific.example/rest/v1/');
    expect(new Headers(init?.headers).get('apikey')).toBe('public-test-key');
    return Response.json([listing]);
  }) as typeof fetch;
  const plugin = directoryPrerenderPlugin(settings);
  plugin.configResolved({ root: dir, build: { outDir: 'output' } });
  await plugin.closeBundle();
  expect(existsSync(join(dir, 'output/directory/index.html'))).toBe(true);
  expect(existsSync(join(dir, 'output/directory/cardjar-app/index.html'))).toBe(true);
});

test('failed requests never replace existing directory pages with an empty directory', async () => {
  const dir = tempDirectory();
  mkdirSync(join(dir, 'directory'));
  writeFileSync(join(dir, 'index.html'), '<html></html>');
  const existing = join(dir, 'directory/index.html');
  writeFileSync(existing, 'existing publication');
  globalThis.fetch = (async () => new Response(null, { status: 503 })) as typeof fetch;
  const plugin = directoryPrerenderPlugin({ ...CLOUD_FALLBACK, VITE_SUPABASE_URL: 'https://isolated.example' });
  plugin.configResolved({ root: dir, build: { outDir: '.' } });
  await expect(plugin.closeBundle()).rejects.toThrow('Directory data unavailable');
  expect(readFileSync(existing, 'utf8')).toBe('existing publication');
});

test('a later failed page discards partial results rather than publishing them', async () => {
  let requests = 0;
  globalThis.fetch = (async () => {
    requests++;
    return requests === 1 ? Response.json(Array(1000).fill(listing)) : new Response(null, { status: 503 });
  }) as typeof fetch;
  expect(await fetchDirectoryPages(CLOUD_FALLBACK)).toBeNull();
  expect(requests).toBe(4); // First page, then three bounded attempts for the failed second page.
});

test('a transient directory source timeout recovers without losing current listings', async () => {
  let requests = 0;
  globalThis.fetch = (async () => {
    if (++requests === 1) throw new DOMException('request expired', 'TimeoutError');
    return Response.json([listing]);
  }) as typeof fetch;
  expect(await fetchDirectoryPages(CLOUD_FALLBACK)).toEqual([listing]);
  expect(requests).toBe(2);
});

test('invalid responses and network failures are unavailable, not empty publications', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'invalid data' })) as typeof fetch;
  expect(await fetchDirectoryPages(CLOUD_FALLBACK)).toBeNull();
  globalThis.fetch = (async () => { throw new Error('offline'); }) as typeof fetch;
  expect(await fetchDirectoryPages(CLOUD_FALLBACK)).toBeNull();
});

test('directory fetching stays bounded at 5000 listings and five requests', async () => {
  let requests = 0;
  globalThis.fetch = (async () => {
    requests++;
    return Response.json(Array(1000).fill(listing));
  }) as typeof fetch;
  expect((await fetchDirectoryPages(CLOUD_FALLBACK))?.length).toBe(5000);
  expect(requests).toBe(5);
});