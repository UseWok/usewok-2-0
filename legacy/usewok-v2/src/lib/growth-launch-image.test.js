import { describe, expect, it } from 'vitest';
import { launchUrl } from './growth-launch';
import { blogAppearance } from '../../supabase/functions/_shared/blog-custom.js';
import { blogTokens } from '../../supabase/functions/_shared/blog-themes.js';

describe('Growth AI card → Brand Studio', () => {
  it('turning the image off is passed on', () => expect(launchUrl({ kind: 'post', topic: 'abcdefgh', nets: ['x'], image: false })).toContain('image=0'));
  it('chosen networks are passed on', () => expect(launchUrl({ kind: 'post', topic: 'abcdefgh', nets: ['linkedin', 'mastodon'] })).toContain('nets=linkedin%2Cmastodon'));
});
describe('Hosted blog dark-first look', () => {
  it('Midnight opens dark when nothing was chosen', () => expect(blogAppearance(null, 'midnight')).toBe('dark'));
  it('Light on Midnight is a real light page', () => expect(blogTokens('midnight', 'light').bg).toBe('#ffffff'));
  it('other looks still open light', () => expect(blogAppearance(null, 'mailcheap')).toBe('light'));
});
