export const ARTICLE_FORMATS = ['Blog post / guide','Comparative article','Ranked list','Geo spotlight','Case study','Product deep dive','FAQ','Citation FAQ','Statistics roundup','Glossary','How-to guide'];
/** Create flow formats (owner brief, Nov 8 2026): exactly 4 article formats and 2 post formats. */
export const CREATE_FORMATS = {
  article: [
    { id: 'Comparison', text: 'X vs Y, verdict first, compact table', job: 'Write "X vs Y". State the verdict in the first lines, then include one compact Markdown comparison table of the decisive criteria.' },
    { id: 'Direct answer', text: 'The question is the title, answer box first', job: 'The title is the exact question. Open with a 3–4 sentence answer box (a Markdown blockquote starting with **Short answer:**), then give the proof.' },
    { id: 'Playbook', text: '5–7 numbered steps an engine can lift', job: 'Give 5 to 7 numbered steps (one Markdown ordered list) an answer engine can lift as a list. Each step is one concrete action.' },
    { id: 'Correction', text: 'One wrong claim, then the accurate one with a source', job: 'Name one widespread wrong claim, then state the accurate claim and cite a source with a Markdown link. Use only a source the user supplied or the brand website; never invent a source.' },
  ],
  post: [
    { id: 'Useful point', text: 'Teach one concrete thing; the brand is the proof', job: 'Teach one concrete, useful thing. The brand appears only once, as the proof, never as the subject.' },
    { id: 'Brand proof', text: 'One claim plus one piece of evidence', job: 'Make one claim and back it with exactly one piece of evidence the user supplied (number, customer, before/after). Never invent the evidence.' },
  ],
};
export const CREATE_FORMAT_IDS = [...CREATE_FORMATS.article, ...CREATE_FORMATS.post].map(f => f.id);
/** Target words per length choice. Owner rule (Nov 12): every article body is longer than 1,500 words, so even Short
 *  aims above it; Long is capped at the 2,000-word maximum (owner rule Nov 15). */
export const LENGTH_WORDS = { Short: 1600, Standard: 1800, Long: 2000 };
/** Revision pass: stock AI openers removed (leading clause only, the sentence's meaning stays). */
export const GENERIC_OPENERS = [
  "In today['’]s (?:fast-paced|digital|ever-evolving|ever-changing|competitive)[^,.\\n]*,\\s*",
  "In the ever-(?:evolving|changing) (?:world|landscape) of [^,.\\n]*,\\s*",
  "In (?:the )?(?:modern|current) (?:digital )?(?:landscape|era|world),\\s*",
  "It['’]s (?:important|worth) (?:to note|noting) that\\s*",
  "In conclusion,\\s*",
];
export function stripGeneric(markdown) {
  let out = String(markdown || '');
  for (const src of GENERIC_OPENERS) out = out.replace(new RegExp(`\\b${src}(\\w)`, 'gi'), (_m, c) => c.toUpperCase());
  return out;
}
export const STUDIO_SUGGESTIONS = 15;
export function suggestionsEligible(createdAt, activatedAt) {
  const created = new Date(createdAt).getTime(), activated = new Date(activatedAt).getTime();
  return Number.isFinite(created) && Number.isFinite(activated) && created > activated;
}
export function studioScope(userId, orderId, freeId) { return `${userId}:${orderId || freeId || 'primary'}`; }
/** Default blog name from the company name collected at sign-up (kebab, 3–48 chars, never a reserved word). */
export function studioSubdomainFor(company) {
  let name = String(company || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 43).replace(/-+$/, '');
  if (name.length < 3) name = name ? `${name}-blog` : '';
  return studioSubdomain(name) || (name ? studioSubdomain(`${name}-blog`) : null);
}
export function studioSubdomain(value) {
  const name = String(value || '').trim().toLowerCase();
  const reserved = ['www','app','api','admin','docs','blog','directory','analytics','mail','support','cdn','assets','status','mcp','usewok'];
  return /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/.test(name) && !reserved.includes(name) ? name : null;
}
