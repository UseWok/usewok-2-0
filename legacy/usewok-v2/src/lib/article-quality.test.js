import { describe, expect, test } from 'bun:test';
import { editorialLint } from '../../supabase/functions/_shared/article-quality.js';
import { ARTICLE_MASTER_PROMPT, ARTICLE_WRITER_PROMPT } from '../../supabase/functions/_shared/article-master-prompt.js';
import { ARTICLE_REFINEMENT_85 } from '../../supabase/functions/_shared/article-refinement-85.js';
import { ARTICLE_PRECISION_REPAIR } from '../../supabase/functions/_shared/article-precision-repair.js';
import { aeoReport } from '../../supabase/functions/_shared/aeo-score.js';
import { readFileSync } from 'node:fs';

const table = (a) => `| ${a} | Why |\n| --- | --- |\n| One | Two |`;
const good = [
  'AI SEO tools help small teams find what assistants say about them.',
  '## What should you compare first?',
  'Compare coverage, then measurement.',
  table('Need'),
  'This shows where effort pays off.',
  '## How to verify results',
  'Check the same questions each month.',
  table('Check'),
  'Repeat the check after each change.',
  '## FAQ',
  '### Is one tool enough?',
  'Often yes, for a small site.',
  '### How often should I check?',
  'Monthly is usually enough.',
].join('\n\n');
const ids = (md) => editorialLint(md).map(i => i.id);

describe('editorial lint (owner rules)', () => {
  test('a clean article passes', () => expect(ids(good)).toEqual([]));
  test('fewer than two tables fails', () => expect(ids(good.replace(table('Check'), 'No table here.'))).toContain('tables'));
  test('four tables fail', () => expect(ids(`${good}\n\nMore.\n\n${table('A')}\n\nText.\n\n${table('B')}\n\nEnd.`)).toContain('tables'));
  test('a second H1 fails', () => expect(ids(`# Another title\n\n${good}`)).toContain('h1'));
  test('emoji heading fails', () => expect(ids(good.replace('## How to verify results', '## How to verify results 🚀'))).toContain('emoji_heading'));
  test('FAQ is optional: none passes, four questions fail, an empty FAQ heading fails', () => {
    const noFaq = good.slice(0, good.indexOf('## FAQ')).trim();
    expect(ids(noFaq)).not.toContain('faq_count');
    expect(ids(`${good}\n\n### A third?\n\nYes.\n\n### A fourth?\n\nNo.`)).toContain('faq_count');
    expect(ids(`${noFaq}\n\n## FAQ\n\nNothing here.`)).toContain('faq_count');
  });
  test('the AEO FAQ check passes when the article has no FAQ', () => {
    const noFaq = good.slice(0, good.indexOf('## FAQ')).trim();
    expect(aeoReport(noFaq, { kind: 'article' }).checks.find(c => c.id === 'faq').pass).toBe(true);
    expect(aeoReport(`${good}\n\n### A third?\n\nYes.\n\n### A fourth?\n\nNo.`, { kind: 'article' }).checks.find(c => c.id === 'faq').pass).toBe(false);
  });
  test('paragraph above 85 words fails', () => expect(ids(good.replace('Compare coverage, then measurement.', Array(90).fill('word').join(' ') + '.'))).toContain('long_paragraph'));
  test('banned phrase fails', () => expect(ids(good.replace('Check the same', "Let's dive in. Check the same"))).toContain('banned_phrase'));
  test('placeholder fails', () => expect(ids(good.replace('Often yes', 'Often [Company] yes'))).toContain('placeholder'));
  test('truncated ending fails', () => expect(ids(`${good}\n\nAnd then the`)).toContain('truncated'));
});

describe('Phase 11 checks', () => {
  test('a repeated identical paragraph fails', () => expect(ids(good.replace('Repeat the check after each change.', 'Check the same questions each month, every month, for each tool.\n\nCheck the same questions each month, every month, for each tool.'))).toContain('repeated_paragraph'));
  test('an image without address fails', () => expect(ids(good.replace('This shows where', '![Chart]()\n\nThis shows where'))).toContain('missing_asset'));
  test('two Updated lines fail', () => expect(ids(`Updated May 2026\n\n${good}\n\nUpdated June 2026.`)).toContain('conflicting_dates'));
  test('an H4 right under an H2 fails', () => expect(ids(good.replace('Compare coverage, then measurement.', '#### Deep detail\n\nCompare coverage, then measurement.'))).toContain('heading_hierarchy'));
  test('a link outside the approved hosts fails', () => {
    const md = good.replace('Compare coverage', 'Compare [coverage](https://made-up.example.com/study)');
    expect(editorialLint(md, { allowedHosts: ['client.com'] }).map(i => i.id)).toContain('unapproved_link');
    expect(editorialLint(md.replace('made-up.example.com', 'www.client.com'), { allowedHosts: ['client.com'] }).map(i => i.id)).not.toContain('unapproved_link');
  });
});

describe('writer prompt (Universal Editorial Excellence V5)', () => {
  test('carries the owner phases word for word', () => {
    for (const s of ['# PHASE 1 — UNIVERSAL BRAND TRUTH AND FACT PROVENANCE', '# PHASE 7 — EDUCATIONAL VISUAL INTEGRATION', '# PHASE 8 — THE EXACT 100-POINT EDITORIAL RUBRIC', 'Use exactly two or three substantive tables for a full-length premium article.', 'Never confuse absence from search results with absence from reality']) expect(ARTICLE_MASTER_PROMPT).toContain(s);
  });
  test('keeps implementation-only phases out of the writer prompt', () => expect(ARTICLE_MASTER_PROMPT).not.toContain('# PHASE 0 — INSPECT AND REPAIR'));
  test('the writer prompt is V5, then the 85+ refinement, then the precision repair, all word for word', () => {
    expect(ARTICLE_WRITER_PROMPT.startsWith(ARTICLE_MASTER_PROMPT)).toBe(true);
    expect(ARTICLE_WRITER_PROMPT).toContain(ARTICLE_REFINEMENT_85);
    expect(ARTICLE_WRITER_PROMPT.indexOf(ARTICLE_REFINEMENT_85)).toBeLessThan(ARTICLE_WRITER_PROMPT.indexOf(ARTICLE_PRECISION_REPAIR));
    expect(ARTICLE_WRITER_PROMPT.endsWith(ARTICLE_PRECISION_REPAIR)).toBe(true);
    expect(ARTICLE_PRECISION_REPAIR.startsWith('# USEWOK — PRECISION EDITORIAL QUALITY REPAIR')).toBe(true);
    expect(ARTICLE_PRECISION_REPAIR.trim().endsWith('Test the corrective layer against the existing system before making it the production default.')).toBe(true);
    expect(ARTICLE_REFINEMENT_85).toContain('Update the premium publication acceptance target from 80/100 to 85/100.');
  });
  test('has no unresolved template variables', () => expect(ARTICLE_MASTER_PROMPT).not.toMatch(/\{\{[^}]+\}\}/));
});

describe('FAQ contamination (precision repair 8.8)', () => {
  // The writer's context block moved to the shared article assembly; brand-studio must still not carry the old wording.
  const src = ['../../supabase/functions/brand-studio/index.ts', '../../supabase/functions/_shared/article-assembly.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  test('the writer is never told to reuse tracked buyer prompts as FAQ questions', () => {
    expect(src).not.toContain('reuse the tracked prompts given as FAQ questions');
    expect(src).toContain('never FAQ questions, headings or keyword targets');
  });
});

describe('V6 negative fixtures and length', () => {
  const base = '## What changed?\n\nA plain answer.\n';
  test('known false claims are flagged', () => {
    expect(editorialLint(base + '\nChatGPT omits brands for only two reasons.\n').map(i => i.id)).toContain('fixture_only_n_reasons');
    expect(editorialLint(base + '\nSemrush and Ahrefs only track keywords and backlinks.\n').map(i => i.id)).toContain('fixture_legacy_seo_stereotype');
    expect(editorialLint(base + '\nA mention without a link means no useful page was found.\n').map(i => i.id)).toContain('fixture_mention_without_link');
    expect(editorialLint(base + '\nThese 11 competitor-only answers prove a category-page problem.\n').map(i => i.id)).toContain('fixture_answers_prove_cause');
  });
  test('an accurate description of overlapping tools is not flagged', () => {
    expect(editorialLint(base + '\nSemrush and Ahrefs both document AI visibility tracking alongside keyword research.\n').map(i => i.id).filter(i => i.startsWith('fixture_'))).toEqual([]);
  });
  test('bodies under 1,500 words fail the length rule, longer ones pass', () => {
    const word = (n) => Array.from({ length: n }, () => 'word').join(' ') + '.';
    expect(editorialLint(base + word(1400), { minWords: 1500 }).map(i => i.id)).toContain('too_short');
    expect(editorialLint(base + word(1600), { minWords: 1500 }).map(i => i.id)).not.toContain('too_short');
  });
  test('bodies over 2,000 words fail the maximum length rule (owner rule Nov 15)', () => {
    const word = (n) => Array.from({ length: n }, () => 'word').join(' ') + '.';
    expect(editorialLint(base + word(2100), { minWords: 1500, maxWords: 2000 }).map(i => i.id)).toContain('too_long');
    expect(editorialLint(base + word(1800), { minWords: 1500, maxWords: 2000 }).map(i => i.id)).not.toContain('too_long');
  });
});

describe('placeholder check and real links', () => {
  test('link text that starts with Brand/Your is a real link, not a placeholder', () => {
    const md = '## Sources\n\nAs described in the [Brand Radar documentation](https://help.ahrefs.com/x).\n';
    expect(editorialLint(md).map(i => i.id)).not.toContain('placeholder');
  });
  test('a bracketed template slot is still a placeholder', () => {
    expect(editorialLint('## A\n\nCall [your company] today.\n').map(i => i.id)).toContain('placeholder');
  });
});
