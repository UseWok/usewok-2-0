import { describe, it, expect } from 'vitest';
import { parseSocialChat, socialChatMessages, SOCIAL_CHAT_MODEL } from './social-chat.js';

describe('social chat assistant', () => {
  it('uses Gemini 2.5 Flash', () => { expect(SOCIAL_CHAT_MODEL).toBe('gemini-2.5-flash'); });
  it('is ready only with a real topic', () => {
    expect(parseSocialChat('{"reply":"ok","ready":true,"brief":{"topic":"short"}}').ready).toBe(false);
    expect(parseSocialChat('{"reply":"ok","ready":true,"brief":{"topic":"We launched bulk export for CSV files"}}').ready).toBe(true);
  });
  it('never treats broken JSON as ready', () => { const r = parseSocialChat('Sure, here you go'); expect(r.ready).toBe(false); expect(r.reply).toBe('Sure, here you go'); });
  it('renders the brief points as a list', () => { expect(parseSocialChat('{"reply":"We\'ll create one LinkedIn post.","points":["Angle","CTA"],"ready":true,"brief":{"topic":"Why ChatGPT cites competitors"}}').reply).toBe("We'll create one LinkedIn post.\n\n- Angle\n- CTA"); });
  it('sends at most 8 turns', () => { const chat = Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` })); expect(socialChatMessages('c', chat)).toHaveLength(9); });
});
