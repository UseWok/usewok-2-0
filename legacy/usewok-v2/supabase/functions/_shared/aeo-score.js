// AEO score of one Brand Studio draft, measured from the draft text against the workspace's own
// data (tracked AI Visibility prompts, other published articles). Deterministic, no AI call.
const words = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || [];
const STOP = new Set('the a an and or of to in on for with is are be by at from as it its this that how what why which who your you our we best vs versus do does can should'.split(' '));
const keyTerms = s => [...new Set(words(s).filter(w => w.length > 3 && !STOP.has(w)))];
const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];

/** Body without the FAQ, split into sentences (Markdown markers stripped). */
function sentences(md) {
  return String(md || '').replace(/```[\s\S]*?```/g, ' ').replace(/^#+\s.*$/gm, ' ').replace(/[*_>`|#-]/g, ' ').split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean);
}
function faqQuestions(md) {
  const at = String(md || '').search(/^##\s+(?:FAQ|Frequently asked questions)\b/im);
  if (at < 0) return [];
  return String(md).slice(at).split('\n').slice(1).filter(l => /^#{3,4}\s+.+\?\s*$/.test(l.trim()) || /^\*\*.+\?\*\*\s*$/.test(l.trim())).map(l => l.replace(/^#+\s*|\*\*/g, '').trim());
}
/** Share of the prompt's key terms found in the question (0–1). */
export function promptMatch(question, prompt) {
  const p = keyTerms(prompt), q = new Set(keyTerms(question));
  return p.length ? p.filter(w => q.has(w)).length / p.length : 0;
}

/**
 * @param {string} md       draft body (Markdown, without the "# title" line)
 * @param {object} ctx      { kind, format, brand, claim, prompts: string[], otherArticles: {url,title}[], now: Date }
 * @returns {{ score:number, checks:{id,label,pass}[] }}
 */
export function aeoScore(md, ctx = {}) {
  const text = String(md || ''), kind = ctx.kind || 'article', format = ctx.format || '';
  const checks = [];
  const add = (id, label, pass) => checks.push({ id, label, pass: Boolean(pass) });
  const brand = String(ctx.brand || '').trim().toLowerCase();
  const claimTerms = keyTerms(ctx.claim);
  const quotable = sentences(text).filter(s => { const l = s.toLowerCase(); return brand && l.includes(brand) && (!claimTerms.length || claimTerms.some(t => words(l).includes(t))); }).length;

  if (kind === 'post') {
    add('quotable', 'Names the product with the claim', quotable >= 1);
    if (format === 'Brand proof') add('evidence', 'One piece of evidence (a number, customer or before/after)', /\d/.test(text) || /\bbefore\b[\s\S]*\bafter\b/i.test(text));
    if (format === 'Useful point') add('teach', 'The brand appears once, as the proof', brand ? text.toLowerCase().split(brand).length - 1 <= 1 : true);
  } else {
    const first = (text.replace(/^\s*(?:\*\*)?(?:updated|last updated|published)\b[^\n]*\n/i, '').match(/^(?:\s*\S+){0,120}/) || [''])[0];
    const firstBlocks = first.split(/\n\s*\n/).map(b => b.trim()).filter(b => b && !/^(#|updated\b)/i.test(b));
    add('answer', 'Answer box in the first 120 words', firstBlocks.some(b => /^>/.test(b) || /short answer/i.test(b) || (b.match(/[.!?](\s|$)/g) || []).length >= 2));
    if (format === 'Comparison') add('table', 'Comparison table', /^\s*\|.*\|\s*$/m.test(text) && /^\s*\|?\s*:?-{3,}/m.test(text));
    if (format === 'Playbook') { const steps = (text.match(/^\s*\d+[.)]\s+\S/gm) || []).length; add('steps', 'Numbered steps (5–7)', steps >= 5 && steps <= 7); }
    if (format === 'Correction') add('correction', 'Wrong claim corrected, with a linked source', /\b(myth|wrong|false|incorrect|misconception|not true|actually)\b/i.test(text) && /\]\(https?:\/\/[^)]+\)/.test(text));
    add('quotable', `At least 3 sentences name ${ctx.brand || 'the product'} with the claim`, quotable >= 3);
    const faq = faqQuestions(text), prompts = (ctx.prompts || []).filter(Boolean);
    if (prompts.length) add('faq', 'FAQ questions match tracked prompts', faq.some(q => prompts.some(p => promptMatch(q, p) >= 0.5)));
    else add('faq', 'FAQ section with questions', faq.length >= 2);
    const now = ctx.now ? new Date(ctx.now) : new Date();
    const dateLine = new RegExp(`\\b(${MONTHS.join('|')})\\s+(?:\\d{1,2},?\\s+)?${now.getUTCFullYear()}\\b`, 'i');
    add('date', 'Fresh date line', /^\s*(?:\*\*)?(?:updated|last updated|published)\b/im.test(text) && dateLine.test(text));
    const others = (ctx.otherArticles || []).filter(o => o?.url);
    if (others.length) add('link', 'Links one of your other articles', others.some(o => text.includes(o.url)));
  }
  const passed = checks.filter(c => c.pass).length;
  return { score: checks.length ? Math.round(passed / checks.length * 100) : 0, checks };
}

/* ── Nov 9 hard lock: "AEO checks" — nine deterministic checks on THIS draft, no score. ── */
const QUESTION = /\?\s*$|^(how|what|why|when|which|who)\b/i;
const stripMd = (s) => String(s || '').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`>]/g, '').trim();
const wordList = (s) => String(s || '').match(/\S+/g) || [];
const hostOf = (u) => { try { return new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
const NA = 'Not needed for this format';

/**
 * @param {string} md   draft body (Markdown, no "# title" line)
 * @param {object} ctx  { kind, format, keyword, title, seoTitle, description, slug, brand, competitor, siteUrl, blogUrl,
 *                        internalLinks (required count from Article settings), cta (bool), otherTitles: string[] }
 * @returns {{ passed:number, total:number, checks:{id,label,pass,target,detail?}[] }}
 */
export function aeoReport(md, ctx = {}) {
  const text = String(md || ''), kind = ctx.kind === 'post' ? 'post' : 'article', format = ctx.format || '';
  const lines = text.split('\n');
  const heads = lines.map((l, i) => ({ i, m: l.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/) })).filter(x => x.m).map(x => ({ i: x.i, level: x.m[1].length, text: stripMd(x.m[2]) }));
  const h2q = heads.filter(h => h.level === 2 && QUESTION.test(h.text));
  const isMeta = (b) => /^#/.test(b) || /^(?:\*\*)?(?:updated|last updated|published)\b/i.test(b) || /^!\[/.test(b);
  const blocks = text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  const plain = stripMd(text.replace(/^#.*$/gm, ' ').replace(/^\s*\|.*$/gm, ' '));
  const first100 = wordList(plain).slice(0, 100).join(' ').toLowerCase();
  const firstPara = stripMd(blocks.find(b => !isMeta(b)) || '');
  const checks = [];
  const add = (id, label, pass, target, detail) => checks.push({ id, label, pass: Boolean(pass), target, ...(detail ? { detail } : {}) });
  const sentCount = (s) => (String(s).match(/[^.!?]+[.!?]+/g) || []).length || (String(s).trim() ? 1 : 0);

  // 1 · Answer-first: the opening 40–60 words answer the query, never an "In this article…" preamble.
  const openWords = wordList(firstPara).length;
  add('answer', 'Answer-first', openWords >= 20 && openWords <= 80 && !/^(in this (article|post|guide)|introduction|welcome|today we)\b/i.test(firstPara), 'first', openWords ? `${openWords} words in the opening paragraph` : 'No opening paragraph');

  if (kind === 'article') {
    // 2 · Question H2s
    add('questions', 'Question H2s', h2q.length >= 2, 'h2', `${h2q.length} question heading${h2q.length === 1 ? '' : 's'}`);
    // 3 · Direct answer under each question H2: next paragraph is 1–2 sentences.
    const direct = h2q.filter(h => { const after = text.split('\n').slice(h.i + 1).join('\n').split(/\n\s*\n/).map(b => b.trim()).find(b => b && !/^#/.test(b)); return after && !/^(\||[-*] |\d+[.)] )/.test(after) && sentCount(stripMd(after).split('\n')[0]) <= 2; });
    add('direct', 'Direct answer under H2', h2q.length > 0 && direct.length === h2q.length, 'h2', h2q.length ? `${direct.length} of ${h2q.length} answered in 1–2 sentences` : 'No question headings yet');
    // 4 · Comparison table when the format or body compares.
    const compares = format === 'Comparison' || /\b(vs\.?|versus|alternatives?)\b/i.test(stripMd(text));
    const table = /^\s*\|.*\|\s*$/m.test(text) && /^\s*\|?\s*:?-{3,}/m.test(text);
    add('table', 'Comparison table', compares ? table : true, 'table', compares ? null : NA);
    // 5 · Steps for Playbook.
    const steps = (text.match(/^\s*\d+[.)]\s+\S/gm) || []).length;
    add('steps', 'Steps', format === 'Playbook' ? steps >= 3 : true, 'ol', format === 'Playbook' ? `${steps} numbered step${steps === 1 ? '' : 's'}` : NA);
    // 6 · FAQ (optional, owner precision repair 8.8): absent is fine; when present, at most three answered questions.
    const faqAt = lines.findIndex(l => /^#{2,3}\s+(?:FAQ|Frequently asked questions)\b/i.test(l));
    const faqQs = faqAt >= 0 ? lines.slice(faqAt + 1).filter(l => /^#{3,4}\s+.+\?\s*$/.test(l.trim()) || /^\*\*.+\?\*\*\s*$/.test(l.trim())).length : 0;
    add('faq', 'FAQ only when useful', faqAt < 0 || (faqQs >= 1 && faqQs <= 3), 'end', faqAt < 0 ? 'No FAQ: optional' : `${faqQs} question${faqQs === 1 ? '' : 's'} answered near the end`);
  }
  // 7 · Primary keyword (campaign keywords[0]) in the H1 and the first 100 words.
  const kw = String(ctx.keyword || '').trim().toLowerCase();
  const inTitle = kind === 'post' || String(ctx.title || '').toLowerCase().includes(kw);
  add('keyword', 'Primary keyword in H1 + first 100 words', kw && inTitle && first100.includes(kw), kind === 'post' || inTitle ? 'first' : 'title', kw ? `“${ctx.keyword}”` : 'The campaign has no primary keyword');
  // 8 · Unique proof: product name, a number, a named competitor or a date.
  const brand = String(ctx.brand || '').trim().toLowerCase(), rival = String(ctx.competitor || '').trim().toLowerCase();
  const low = plain.toLowerCase();
  const proof = (brand && low.includes(brand)) || /\d/.test(plain) || (rival && low.includes(rival));
  add('proof', 'Unique proof', proof, 'first', 'Product name, number, named competitor or date');

  if (kind === 'article') {
    // 9 · Indexable technical: title ≤60 and unique, meta 50–160, slug/canonical, image alt, internal links, CTA.
    const title = String(ctx.seoTitle || ctx.title || '').trim(), desc = String(ctx.description || '').trim().length;
    const dup = (ctx.otherTitles || []).some(t => String(t || '').trim().toLowerCase() === title.toLowerCase());
    const images = [...text.matchAll(/!\[([^\]]*)\]\(/g)], noAlt = images.filter(m => !m[1].trim()).length;
    const links = [...text.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map(m => m[1]);
    const site = hostOf(ctx.siteUrl || ''), blog = hostOf(ctx.blogUrl || '');
    const internal = links.filter(u => { const h = hostOf(u); return h && (h === blog || h === site); }).length;
    const need = Math.max(0, Math.min(5, Number(ctx.internalLinks) || 0));
    const ctaOk = !ctx.cta || !site || links.some(u => hostOf(u) === site);
    const issues = [
      !title || title.length > 60 ? 'title over 60' : null, dup ? 'title not unique' : null,
      desc < 50 || desc > 160 ? 'meta 50–160' : null, !String(ctx.slug || '').trim() ? 'canonical slug' : null,
      noAlt ? `${noAlt} image${noAlt === 1 ? '' : 's'} without alt` : null,
      internal < need ? `${internal}/${need} internal links` : null, ctaOk ? null : 'CTA link to your site',
    ].filter(Boolean);
    add('technical', 'Indexable technical', !issues.length, issues[0] === 'meta 50–160' || issues[0] === 'canonical slug' ? 'description' : issues[0]?.includes('title') ? 'title' : 'end', issues.length ? `Fix: ${issues.join(' · ')}` : 'Title, meta, canonical, alt text and links');
  }
  const passed = checks.filter(c => c.pass).length;
  return { passed, total: checks.length, checks };
}
