import { describe, expect, test } from 'bun:test';
import { CLIENT_DIRECTORIES, realDirectoryLogo } from './directory-catalog.js';

const stored = (u) => Boolean(u) && !u.includes('google.com/s2/favicons');

describe('every client directory shows its own stored logo', () => {
  test('each catalog directory with a known site has a stored logo', () => {
    const missing = CLIENT_DIRECTORIES.filter(d => d.url && !stored(d.logo)).map(d => d.name);
    expect(missing).toEqual([]);
  });
  test('names as written in client lists resolve to the stored logo', () => {
    for (const name of ['Indie Hacker', 'CrunchBase', 'Crunchbase', 'WellFound', 'Mataroa', 'Rant.li', 'StackShare', 'Ramen.Tools', 'Daily Zaps', 'HUNT0'])
      expect(stored(realDirectoryLogo({ name }))).toBe(true);
  });
  test('the name wins over a mismatched site (admin-renamed rows)', () => {
    expect(realDirectoryLogo({ name: 'StackShare', host: 'mataroa.blog' })).toBe(realDirectoryLogo({ name: 'StackShare' }));
  });
  test('an unknown directory falls back to its public site icon, never a made-up one', () => {
    expect(realDirectoryLogo({ name: 'Nowhere', host: 'www.example.org' })).toContain('domain=example.org');
    expect(realDirectoryLogo({ name: 'Nowhere' })).toBe('');
  });
});
