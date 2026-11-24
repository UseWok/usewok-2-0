import { describe, expect, it } from 'vitest';
import { articleFormat } from './studio-create';

describe('articleFormat (picked from the AI question)', () => {
  it('a "vs" question is a comparison', () => expect(articleFormat('Ahrefs vs Semrush for a small SaaS?').id).toBe('Comparison'));
  it('a "best tools" question is a comparison', () => expect(articleFormat('What are the best AI SEO tools for startups?').id).toBe('Comparison'));
  it('a "how to" question is a playbook', () => expect(articleFormat('How do I get my SaaS cited by ChatGPT?').id).toBe('Playbook'));
  it('a doubt is a correction', () => expect(articleFormat('Does AEO really work for B2B?').id).toBe('Correction'));
  it('anything else is a direct answer', () => expect(articleFormat('What is answer engine optimization?').id).toBe('Direct answer'));
});
