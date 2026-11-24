import { describe, expect, it } from 'vitest';
import { launchIntent, launchUrl } from './growth-launch';
import { groupQuestions, studioQuota } from './studio-create';

describe('Growth AI launch intent', () => {
  it('panel tag decides the kind and keeps the typed topic', () => {
    expect(launchIntent({ launch: 'article', label: 'Comparison article', format: 'Comparison' }, 'UseWok and Outrank for founders')).toEqual({ kind: 'article', topic: 'UseWok and Outrank for founders', format: 'Comparison', nets: [] });
  });
  it('a post request defaults to LinkedIn and detects named networks', () => {
    expect(launchIntent(null, 'Write a post about our launch week').nets).toEqual(['linkedin']);
    expect(launchIntent(null, 'Draft a tweet and a Mastodon post about pricing').nets).toEqual(['x', 'mastodon']);
  });
  it('plain questions never get a launch card', () => {
    expect(launchIntent(null, 'What should I fix first?')).toBeNull();
  });
  it('launch link carries the confirmed choice to Brand Studio', () => {
    expect(launchUrl({ kind: 'post', topic: 'Our launch week', nets: ['x'] })).toBe('/app/brand-studio?create=post&angle=Our+launch+week&launch=1&nets=x');
  });
});

describe('Create window rules', () => {
  it('questions never named by ChatGPT, Claude or Gemini come first (latest check only)', () => {
    const at = '2026-11-13T10:00:00Z', old = '2026-11-01T10:00:00Z';
    const g = groupQuestions([
      { prompt: 'B', engine: 'claude', brand_named: true, measured_at: at },
      { prompt: 'B', engine: 'gemini', brand_named: false, measured_at: at },
      { prompt: 'A', engine: 'chatgpt', brand_named: false, measured_at: at },
      { prompt: 'Old', engine: 'chatgpt', brand_named: false, measured_at: old },
    ]);
    expect(g.list.map(q => q.prompt)).toEqual(['A', 'B']);
    expect(g.gaps).toBe(1);
    expect(g.list[1].named).toEqual(['claude']);
  });
  it('one social post per network; not enough quota never launches', () => {
    expect(studioQuota({ post: { left: 2, total: 5 } }, 'post', 3).enough).toBe(false);
    expect(studioQuota({ post: { left: 3, total: 5 } }, 'post', 3).line).toBe('Uses 3 social posts · 0 of 5 left after');
    expect(studioQuota({ article: { left: 0, total: 4 } }, 'article', 1).enough).toBe(false);
  });
});
