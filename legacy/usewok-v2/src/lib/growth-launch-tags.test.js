import { describe, expect, it } from 'vitest';
import { parseLaunches } from '../../supabase/functions/_shared/growth-launch-tags.js';

describe('Growth AI creation lines', () => {
  it('turns article and post lines into cards and hides them from the reply', () => {
    const { reply, launches } = parseLaunches("I'll create these.\n\n- [[launch:article|Best SEO agencies for SaaS]]\n- [[launch:post|linkedin,x|Why founders lose AI search]]");
    expect(launches).toEqual([{ kind: 'article', topic: 'Best SEO agencies for SaaS' }, { kind: 'post', topic: 'Why founders lose AI search', nets: ['linkedin', 'x'] }]);
    expect(reply).toBe("I'll create these.");
  });
  it('keeps at most five pieces', () => {
    const many = Array.from({ length: 7 }, (_, i) => `[[launch:article|Topic ${i}]]`).join('\n');
    expect(parseLaunches(many).launches).toHaveLength(5);
  });
  it('defaults a post without known networks to LinkedIn', () => {
    expect(parseLaunches('[[launch:post|Founder story]]').launches[0].nets).toEqual(['linkedin']);
  });
});
