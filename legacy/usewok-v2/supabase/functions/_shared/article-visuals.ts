// In-article (body) visuals for Brand Studio articles. Separate from featured covers (_shared/featured-cover.ts).
// Prompt = existing theme prompt (verbatim, _shared/cover-designs.js) + universal contract + one specialized module
// (verbatim, _shared/article-visual-prompts.js) + verified section facts + exact approved text + objective.
// Planning is automatic and structured (stable section ids); every image is checked and regenerated at most once;
// an image that still fails is dropped, never published.
import { VISUAL_CONTRACT, VISUAL_MODULES } from './article-visual-prompts.js';
import { COVER_DESIGNS, DEFAULT_COVER_DESIGN } from './cover-designs.js';

export type Section = { id: string; level: number; heading: string; start: number; end: number; position: number; words: number; text: string; ends_with: string };
export type Visual = {
  index: number; section_id: string; anchor: string; position: number; module: string; secondary: string | null;
  objective: string; takeaway: string; facts: string[]; display_text: string[]; fields: Record<string, string>;
  structure: string; alt: string; status: 'planned' | 'generating' | 'ready' | 'rejected' | 'failed';
  url?: string | null; issues?: string[]; attempts?: number; updated_at?: string; theme?: string;
};

const COMMON = new Set(['VERIFIED_VISUAL_FACTS', 'APPROVED_DISPLAY_TEXT', 'SOURCE_METADATA', 'SECTION_CONTEXT', 'READER_TAKEAWAY', 'TEXT_RENDERING_MODE', 'SELECTED_THEME']);
const PH = /\{\{([A-Z_]+)\}\}/g;
export const modulePlaceholders = (id: string) => [...new Set([...String((VISUAL_MODULES as any)[id]?.prompt || '').matchAll(PH)].map(m => m[1]))].filter(k => !COMMON.has(k));

const words = (s: string) => (s.match(/\S+/g) || []).length;
const norm = (s: string) => s.toLowerCase().replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim();

/** H2/H3 sections with stable ids (s1, s2… in reading order), never inside code fences; the FAQ and everything after it is excluded. */
export function outline(md: string): Section[] {
  const lines = md.split('\n'); const heads: { line: number; level: number; heading: string }[] = [];
  let fence = false;
  lines.forEach((l, i) => { if (/^\s*(```|~~~)/.test(l)) fence = !fence; const m = !fence && l.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/); if (m) heads.push({ line: i, level: m[1].length, heading: m[2].trim() }); });
  const total = Math.max(md.length, 1); const out: Section[] = [];
  let offset = 0; const offsets = lines.map(l => { const o = offset; offset += l.length + 1; return o; });
  for (let k = 0; k < heads.length; k++) {
    const h = heads[k]; if (h.level === 2 && /^(faq|frequently asked|questions fréquentes|fragen|preguntas)/i.test(norm(h.heading))) break;
    const end = k + 1 < heads.length ? heads[k + 1].line : lines.length;
    const text = lines.slice(h.line + 1, end).join('\n').trim();
    const blocks = text.split(/\n\s*\n/).filter(b => b.trim()); const last = blocks[blocks.length - 1] || '';
    out.push({ id: `s${k + 1}`, level: h.level, heading: h.heading, start: h.line, end, position: Math.round((offsets[h.line] / total) * 100) / 100, words: words(text), text,
      ends_with: /^\s*\|/.test(last) ? 'table' : /!\[|<img/i.test(last) ? 'image' : /^\s*([-*+]|\d+\.)\s/m.test(last) ? 'list' : 'text' });
  }
  return out;
}

const NUM = /\d[\d.,]*\s?%?/g;
const digits = (s: string) => s.replace(/[\s,]/g, '').replace(/\.$/, '');
/** Every number shown or stated must exist in the article itself. */
export function numbersSupported(strings: string[], article: string) {
  const have = new Set((article.match(NUM) || []).map(digits));
  return strings.every(s => (s.match(NUM) || []).every(n => have.has(digits(n))));
}

const moduleList = (ids: string[]) => ids.map(id => { const m = (VISUAL_MODULES as any)[id]; return `- ${id}: ${m.name} — ${m.use}. Fields: ${modulePlaceholders(id).join(', ')}`; }).join('\n');

export function planMessages(o: { title: string; brand: string; markdown: string; sections: Section[]; modules?: string[] }) {
  const system = `You plan the educational images placed inside the BODY of one published article. Featured images are handled elsewhere: never plan a cover or a decorative image.
Rules:
- Default to 2 images. Choose 3 only when the article contains at least three distinct, substantial ideas that genuinely benefit from visualization. Never add an image to fill space.
- Choose each image's module from what the section actually explains, not from keywords. Each image serves a different educational purpose (different module). A secondary module is allowed only when necessary; keep one clear primary composition.
- Placement guidelines (not rigid): image 1 around 15–30% of the article, image 2 around 45–65%, image 3 around 70–85%. Anchor each image to the section (section_id) whose explanation establishes the concept; the image is inserted at the end of that section, before the next heading. Never anchor in the introduction or the FAQ. Avoid sections that end with a table or image (ends_with).
- Use ONLY information written in the article. facts: short statements taken from the anchored section (quote or tight paraphrase). display_text: the exact short strings the image may show (2–14 strings, each at most 48 characters, correctly spelled, in the article's language). Never invent numbers, studies, sources, percentages, product capabilities or logos; if a field has no support in the article, write "" for it. If the information is insufficient for a module, pick a simpler module or plan fewer images.
- fields: fill the selected module's fields (listed below) from the article only.
- alt: one sentence describing the actual information the image shows.
Modules:
${moduleList(o.modules || Object.keys(VISUAL_MODULES))}
Return only JSON: {"count_reason": "why 2 or 3", "visuals": [{"section_id": "s3", "module": "process", "secondary": null, "objective": "the specific thing the reader can do or understand", "takeaway": "one-sentence lesson", "facts": ["…"], "display_text": ["…"], "fields": {"FIELD": "value"}, "structure": "expected visual structure in one sentence", "alt": "…"}]}`;
  const user = JSON.stringify({ title: o.title, brand: o.brand, sections: o.sections.map(s => ({ section_id: s.id, level: s.level, heading: s.heading, position: `${Math.round(s.position * 100)}%`, words: s.words, ends_with: s.ends_with })), article: o.markdown.slice(0, 60000) });
  return [{ role: 'system', content: system }, { role: 'user', content: user }];
}

const clip = (v: unknown, n: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
/** Keeps only supported, well-formed, well-spaced visuals: at most 2 body images per article (owner rule: cover + 2). */
export function validatePlan(raw: any, sections: Section[], article: string, allowed: string[] = Object.keys(VISUAL_MODULES)): Visual[] {
  const list = Array.isArray(raw?.visuals) ? raw.visuals : [];
  const byId = new Map(sections.map(s => [s.id, s]));
  const max = 2;
  const used = new Set<string>(), anchors = new Set<string>(); const out: Visual[] = [];
  for (const v of list) {
    const s = byId.get(String(v?.section_id || '')); const module = String(v?.module || '');
    if (!s || !(VISUAL_MODULES as any)[module] || !allowed.includes(module) || used.has(module) || anchors.has(s.id)) continue;
    const facts = (Array.isArray(v.facts) ? v.facts : []).map((f: unknown) => clip(f, 300)).filter(Boolean).slice(0, 12);
    const text = [...new Set((Array.isArray(v.display_text) ? v.display_text : []).map((t: unknown) => clip(t, 60)).filter(Boolean))].slice(0, 14) as string[];
    if (facts.length < 1 || text.length < 2 || !numbersSupported([...facts, ...text], article)) continue;
    const fields: Record<string, string> = {};
    for (const k of modulePlaceholders(module)) { const val = clip(v.fields?.[k], 1200); if (val && numbersSupported([val], article)) fields[k] = val; }
    if (out.some(o => Math.abs(o.position - s.position) < 0.12)) continue;
    const secondary = (VISUAL_MODULES as any)[v.secondary] && v.secondary !== module ? String(v.secondary) : null;
    used.add(module); anchors.add(s.id);
    out.push({ index: 0, section_id: s.id, anchor: s.heading, position: s.position, module, secondary, objective: clip(v.objective, 400), takeaway: clip(v.takeaway, 300), facts, display_text: text, fields, structure: clip(v.structure, 400), alt: clip(v.alt, 300) || `${(VISUAL_MODULES as any)[module].name}: ${s.heading}`, status: 'planned' });
    if (out.length >= max) break;
  }
  return out.sort((a, b) => a.position - b.position).map((v, i) => ({ ...v, index: i + 1 }));
}

const bullet = (a: string[]) => a.map(x => `- ${x}`).join('\n');
/** Text the image may show: the planned labels plus the short items of the module fields (separated by ";" or new lines),
 *  because the module prompt asks the image to render those fields; the prompt and the checker use this same list. */
export function approvedText(v: Pick<Visual, 'display_text' | 'fields'>) {
  const items = Object.values(v.fields || {}).flatMap(x => String(x).split(/;|\n/)).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x && x.length <= 60);
  return [...new Set([...(v.display_text || []), ...items])].slice(0, 40);
}
const MISSING = 'Not supplied by the article — omit this element; never invent it.';
export const PROMPT_LIMIT = 32000; // provider maximum for one image instruction
/** Final generation instruction: hierarchy note + theme prompt (verbatim) + contract + module (placeholders filled) + facts/text/objective.
 *  level 0–4 only shrinks the variable data (never the owner prompts) so the whole instruction fits PROMPT_LIMIT. */
export function visualPrompt(design: string, v: Visual, ctx: { title: string; brand: string; section: string }, level = 0) {
  const d = (COVER_DESIGNS as any)[design] || (COVER_DESIGNS as any)[DEFAULT_COVER_DESIGN];
  const facts = level >= 4 ? v.facts.slice(0, 3).map(f => f.slice(0, 140)) : level >= 3 ? v.facts.slice(0, 4).map(f => f.slice(0, 160)) : v.facts;
  const all = approvedText(v), text = level >= 4 ? all.slice(0, 6) : level >= 3 ? all.slice(0, 8) : all;
  const cap = level >= 4 ? 80 : level >= 3 ? 120 : level >= 2 ? 200 : 1200;
  const short = (x: string, n: number) => level >= 4 ? x.slice(0, n) : x;
  const missing = level >= 4 ? '(none; omit)' : MISSING;
  const fields = Object.fromEntries(Object.entries(v.fields || {}).map(([k, x]) => [k, x.slice(0, cap)]));
  const values: Record<string, string> = {
    VERIFIED_VISUAL_FACTS: bullet(facts), APPROVED_DISPLAY_TEXT: bullet(text.map(t => `"${t}"`)),
    SOURCE_METADATA: level >= 4 ? `Article "${ctx.title.slice(0, 60)}"` : `The published article "${ctx.title}"${ctx.brand ? ` by ${ctx.brand}` : ''}; section "${v.anchor}". No other source.`,
    SECTION_CONTEXT: level >= 2 ? `${v.anchor} (use only the facts listed)` : `${v.anchor}\n${ctx.section.slice(0, level ? 300 : 900)}`, READER_TAKEAWAY: short(v.takeaway || v.objective, 140), TEXT_RENDERING_MODE: 'NATIVE', SELECTED_THEME: `${d.name} (the theme prompt above)`,
    ...fields,
  };
  const seen = new Set<string>();
  const fill = (t: string) => t.replace(PH, (_, k) => { const val = values[k] ?? missing; if (level >= 2 && val.length > 80 && seen.has(k)) return '(the same list given above)'; seen.add(k); return val; });
  const m = (VISUAL_MODULES as any)[v.module];
  return [
    level >= 4 ? 'BODY IMAGE, not a cover. Facts and approved text first, then legibility, module, theme identity (cover rules and "no text" do not apply). No logos.'
      : level ? 'BODY IMAGE inside an article, not a cover. Priority: verified facts and approved text > accuracy and legibility > module composition > theme identity > decoration. From the theme prompt keep only its visual identity; its cover-only rules (headline, logos, "no text") do not apply. No logos.'
      : 'BODY IMAGE — this is an educational visual placed inside an article, never a featured cover. Resolve any conflict in this order: 1. verified facts and approved text; 2. informational accuracy and legibility; 3. the selected module\'s composition; 4. the theme\'s visual identity; 5. decorative preferences. From the theme prompt keep only its visual identity (palette, surfaces, linework, materials, atmosphere, illustration language); its cover-only composition, headline, logo and "no text" rules do not apply here. No logos.',
    '', `=== EXISTING THEME PROMPT: ${d.name} ===`, d.prompt,
    '', '=== UNIVERSAL VISUAL QUALITY CONTRACT ===', fill(VISUAL_CONTRACT),
    '', `=== SPECIALIZED MODULE: ${m.name} ===`, fill(m.prompt),
    v.secondary ? `\nSecondary module (support only, one primary composition stays): ${(VISUAL_MODULES as any)[v.secondary].name}.` : '',
    '', '=== OBJECTIVE ===', short(v.objective, 160), v.structure && level < 2 ? `Expected structure: ${v.structure}` : '',
    level >= 4 ? 'Show only APPROVED_DISPLAY_TEXT, exactly. Images 1–2: theme style references only, never copy their content.' : 'Render only the APPROVED_DISPLAY_TEXT strings, exactly as written. Images 1 and 2 are theme style references only: match palette, linework, finish and type style; never copy their text, people, subjects, logos or layout.',
  ].filter(l => l !== '').join('\n');
}
/** The fullest instruction that fits the provider limit, or null when even the leanest data does not fit. */
export function fitPrompt(design: string, v: Visual, ctx: { title: string; brand: string; section: string }, extra = '', min = 0) {
  for (let level = Math.min(Math.max(min, 0), 4); level <= 4; level++) { const p = visualPrompt(design, v, ctx, level) + extra; if (p.length <= PROMPT_LIMIT) return p; }
  const lean = visualPrompt(design, v, ctx, 4);
  for (const tail of [extra.slice(0, 200), '']) if ((lean + tail).length <= PROMPT_LIMIT) return lean + tail;
  return null;
}

/** Modules whose verbatim prompt still leaves room (≥1,200 characters) for real data next to this theme's verbatim prompt. */
export function modulesFor(design: string) {
  const probe = (module: string) => visualPrompt(design, { index: 1, section_id: 's1', anchor: 'x', position: 0, module, secondary: null, objective: '', takeaway: '', facts: [], display_text: [], fields: {}, structure: '', alt: '', status: 'planned' }, { title: '', brand: '', section: '' }, 4).length;
  return Object.keys(VISUAL_MODULES).filter(m => probe(m) <= PROMPT_LIMIT - 1200);
}

const MARK = (n: number) => `uw-visual-${n}`;
const IMG_LINE = /^!\[[^\]]*\]\(\s*<?([^\s)>]+)>?(?:\s+"([^"]*)")?\s*\)\s*$/;
/** Removes earlier copies of these visuals (by marker or stored URL), then inserts each ready one at the end of its section. */
export function insertVisuals(md: string, visuals: Visual[], previousUrls: string[] = []) {
  const drop = new Set(previousUrls.filter(Boolean));
  const marks = new Set(visuals.map(v => MARK(v.index)));
  let lines = md.split('\n').filter(l => { const m = l.trim().match(IMG_LINE); return !(m && (marks.has(m[2] || '') || drop.has(m[1]))); });
  let text = lines.join('\n').replace(/\n{3,}/g, '\n\n');
  const sections = outline(text);
  const ready = visuals.filter(v => v.status === 'ready' && v.url).map(v => ({ v, s: sections.find(s => s.id === v.section_id && norm(s.heading) === norm(v.anchor)) || sections.find(s => norm(s.heading) === norm(v.anchor)) })).filter(x => x.s);
  lines = text.split('\n');
  for (const { v, s } of ready.sort((a, b) => b.s!.end - a.s!.end)) {
    let at = s!.end; while (at > s!.start + 1 && !lines[at - 1].trim()) at--;
    lines.splice(at, 0, '', `![${v.alt.replace(/[[\]]/g, '')}](${v.url} "${MARK(v.index)}")`, '');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function checkMessages(v: Visual, dataUrl: string) {
  return [{ role: 'system', content: 'You are a strict pre-publication checker for an educational article image. Answer only JSON {"pass": boolean, "issues": ["…"]}. Fail it for: any misspelled or garbled word, any text not in the approved list (small decorative marks excepted), any number not in the approved list, cropped or cut-off text, blurred or malformed letters, unreadable labels, broken or dangling connectors or arrows, misaligned or overlapping panels, the same heading or label repeated where the structure needs distinct ones (for example two columns with one title), invented logos, or a claim not supported by the facts. Minor stylistic choices are not failures.' },
    { role: 'user', content: [{ type: 'text', text: `Approved display text:\n${bullet(approvedText(v))}\n\nVerified facts:\n${bullet(v.facts)}\n\nIntended structure: ${v.structure || v.objective}` }, { type: 'image_url', image_url: { url: dataUrl } }] }];
}
