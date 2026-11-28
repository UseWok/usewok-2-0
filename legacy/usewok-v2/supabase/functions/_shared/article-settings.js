import { COVER_DESIGN_IDS, DEFAULT_COVER_DESIGN } from './cover-designs.js';

/** Article settings: one saved set per website, applied to every generation (never re-asked at create). Shared by the app and brand-studio. */
export const ARTICLE_STYLES = ['Informative', 'Simple and clear', 'Formal', 'Casual', 'Enthusiastic', 'Persuasive', 'Professional', 'Friendly', 'Entertaining', 'Inspirational', 'Analytical', 'Narrative'];
export const IMAGE_PRESETS = ['Sketch', 'Watercolor', 'Realistic', 'Illustration', 'Brand and text'];
export const COVER_STYLES = ['Title on color', 'Photo with title', 'Minimal type', 'Split image', 'Gradient', 'Outline frame', 'Big number', 'Editorial'];
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const STYLE_PREVIEWS_PER_MONTH = 3;
export const SWITCHES = [
  ['toc', 'Table of contents'],
  ['cta', 'Call to action at end'],
  ['infographics', 'Include infographics'],
  ['emojis', 'Include emojis'],
  ['similar', 'Mention similar products and tools'],
  ['first_person', 'First-person writing'],
];

export const ARTICLE_DEFAULTS = {
  auto_publish: false, publish_days: [], publish_time: '09:00',
  style: 'Informative', internal_links: 2, instructions: '',
  brand_color: '#0a0a0a', image_style: 'Realistic', image_prompt: '', image_preview: '',
  cover_style: 'Title on color', cover_prompt: '', cover_preview: '',
  toc: true, cta: true, infographics: false, emojis: false, similar: false, first_person: false,
  keywords_mode: 'automatic', auto_keywords: true, keywords_instructions: '',
  keep_schedule: false,
  cover_design: DEFAULT_COVER_DESIGN,
};

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const bool = (v, d) => (typeof v === 'boolean' ? v : d);

/** Clamps any input to the saved shape; unknown keys are dropped. */
export function normalizeArticleSettings(input = {}) {
  const s = { ...ARTICLE_DEFAULTS };
  const v = input && typeof input === 'object' ? input : {};
  if (typeof v.auto_publish === 'boolean') s.auto_publish = v.auto_publish;
  if (Array.isArray(v.publish_days)) s.publish_days = [...new Set(v.publish_days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v.publish_time || ''))) s.publish_time = v.publish_time;
  if (ARTICLE_STYLES.includes(v.style)) s.style = v.style;
  if (Number.isInteger(v.internal_links) && v.internal_links >= 0 && v.internal_links <= 5) s.internal_links = v.internal_links;
  s.instructions = str(v.instructions, 2000);
  if (/^#[0-9a-f]{6}$/i.test(String(v.brand_color || ''))) s.brand_color = v.brand_color.toLowerCase();
  if ([...IMAGE_PRESETS, 'custom'].includes(v.image_style)) s.image_style = v.image_style;
  s.image_prompt = str(v.image_prompt, 1000);
  s.image_preview = str(v.image_preview, 500);
  if ([...COVER_STYLES, 'custom'].includes(v.cover_style)) s.cover_style = v.cover_style;
  s.cover_prompt = str(v.cover_prompt, 1000);
  s.cover_preview = str(v.cover_preview, 500);
  for (const [k] of SWITCHES) s[k] = bool(v[k], ARTICLE_DEFAULTS[k]);
  if (['automatic', 'manual'].includes(v.keywords_mode)) s.keywords_mode = v.keywords_mode;
  s.auto_keywords = bool(v.auto_keywords, ARTICLE_DEFAULTS.auto_keywords);
  s.keywords_instructions = str(v.keywords_instructions, 2000);
  s.keep_schedule = bool(v.keep_schedule, ARTICLE_DEFAULTS.keep_schedule);
  if (COVER_DESIGN_IDS.includes(v.cover_design)) s.cover_design = v.cover_design;
  return s;
}

/** The writer's rules derived from the saved settings (every field is used). */
export function articleSettingsPrompt(raw, { website = '', otherLinks = 0 } = {}) {
  const s = normalizeArticleSettings(raw);
  const lines = [
    `Tone: ${s.style}.`,
    s.first_person ? 'Write in the first person ("we", "I") as the company.' : 'Write in the third person; do not use "we" or "I".',
    s.toc ? 'After the opening answer, add a "## Contents" section listing the H2 sections as Markdown links to their anchors.' : 'Do not add a table of contents.',
    s.internal_links ? (otherLinks ? `Link exactly ${Math.min(s.internal_links, otherLinks)} of the supplied other articles with Markdown links where relevant.` : 'No other articles exist yet; add no internal links.') : 'Add no internal links to other articles.',
    s.cta && website ? `End with a short call to action paragraph containing a clickable Markdown link to ${website}.` : 'Do not end with a sales call to action.',
    s.infographics ? 'When presenting statistics or comparisons, show them as a Markdown table or a simple text chart instead of describing an image.' : '',
    s.emojis ? 'Use a few relevant emojis in headings or lists, never more than one per paragraph.' : 'Use no emojis.',
    s.similar ? 'Mention similar products and tools readers also consider, by name, fairly; never invent their features.' : 'Do not mention other products or tools unless the campaign names a competitor.',
    s.keywords_instructions ? `Keyword instructions from the customer: ${s.keywords_instructions}` : '',
    s.instructions ? `Global instructions from the customer (apply them unless they conflict with the rules above): ${s.instructions}` : '',
  ];
  return lines.filter(Boolean).join('\n');
}
