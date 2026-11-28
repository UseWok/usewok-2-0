import { describe, expect, it } from 'vitest';
import { socialLength, fitsPlatform, socialSettingsPrompt, parseSocialReply } from '../../supabase/functions/_shared/social-rules.js';
import { socialCost } from './social-composer.js';
import { SOCIAL_WRITER_PROMPT } from '../../supabase/functions/_shared/social-writer-prompt.js';

describe('social post rules', () => {
  it('counts X like the network: URL 23, emoji 2', () => {
    expect(socialLength('Hi https://usewok.com/a-very-long-path-that-is-long', 'x')).toBe(3 + 23);
    expect(socialLength('🚀', 'x')).toBe(2);
    expect(fitsPlatform('a'.repeat(280), 'x')).toBe(true);
    expect(fitsPlatform('a'.repeat(281), 'x')).toBe(false);
  });
  it('caps Mastodon at 300 and LinkedIn at 1400', () => {
    expect(fitsPlatform('a'.repeat(301), 'mastodon')).toBe(false);
    expect(fitsPlatform('a'.repeat(1400), 'linkedin')).toBe(true);
    expect(fitsPlatform('a'.repeat(1401), 'linkedin')).toBe(false);
  });
  it('applies the article emoji setting to posts', () => {
    expect(socialSettingsPrompt({ emojis: false })).toContain('Use no emojis.');
    expect(socialSettingsPrompt({ emojis: true })).toContain('Emojis are allowed');
    expect(socialSettingsPrompt({ style: 'Analytical' })).toContain('Tone: Analytical.');
  });
  it('one social post per selected network, never more than what is left', () => {
    expect(socialCost(['linkedin', 'x', 'mastodon'], 5)).toMatchObject({ units: 3, enough: true });
    expect(socialCost(['linkedin', 'x', 'mastodon'], 2).enough).toBe(false);
    expect(socialCost([], 5).enough).toBe(false);
  });
  it('keeps only requested platforms and reads needs_input', () => {
    expect(parseSocialReply('{"status":"success","posts":{"x":"a","linkedin":"b"}}', ['x']).posts).toEqual({ x: 'a' });
    expect(parseSocialReply('{"status":"needs_input","missing_information":["Is it live?"]}', ['x'])).toMatchObject({ status: 'needs_input', missing: ['Is it live?'] });
  });
  it('keeps the owner social prompt word for word', () => {
    expect(SOCIAL_WRITER_PROMPT.startsWith('Act as an expert, highly structured, and rigorous intelligence system.')).toBe(true);
    expect(SOCIAL_WRITER_PROMPT.trim().endsWith('write a concise truthful announcement instead of manufacturing depth.')).toBe(true);
  });
});
