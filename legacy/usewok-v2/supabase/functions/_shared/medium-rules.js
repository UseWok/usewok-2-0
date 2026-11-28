// Medium publishing rules (owner migration file "migration-medium-x-2026-11-18.md", reproduced to the letter).
// Pure functions shared by the medium-publisher edge function and tests: no network, no model call.
// The three prompt blocks below are copied verbatim from the file; only "Omphalis" (the file's former client) is
// replaced at assembly time by the client brand, because the sponsorship line must always name the real sponsor.
// Owner decision (Nov 20): deletions of non-conforming drafts and stories run exactly as the file says.

/** "Modèle exact par défaut" (verbatim). */
export const MEDIUM_TEMPLATE = "MISSION — PUBLIER UN ARTICLE SUR MEDIUM\n\nURL SOURCE = {{source_url}}\nTITRE = {{title}}\n\nImporte URL SOURCE sur Medium et publie l'article.\n\nÉTAPES\n0. BROUILLON DÉJÀ IMPORTÉ — À FAIRE AVANT TOUT IMPORT :\n   a. Ouvre https://medium.com/me/stories/drafts\n   b. Si un brouillon porte exactement TITRE et que son corps contient plus de 1 000 caractères, ouvre-le et CONTRÔLE SA CONFORMITÉ avec URL SOURCE avant toute publication :\n      - le tout premier paragraphe du corps doit être exactement « Paid content commissioned by Omphalis. » ;\n      - le corps doit contenir la totalité de la source (dernières phrases et tous les intertitres inclus) ;\n      - les sources doivent apparaître en paragraphes « Libellé : URL visible ».\n      Si les trois points sont vrais : publie CE brouillon (étapes 8 à 10). Ne réimporte rien : un nouvel import créerait un doublon.\n      Si un seul point est faux : ne corrige pas le texte à la main, supprime ce brouillon (menu ⋯ > Delete story, puis confirmation) et continue à l'étape 1 pour un import neuf depuis la source.\n   c. Si un brouillon du même titre existe mais que son corps est vide ou inférieur à 100 caractères, supprime-le (menu ⋯ > Delete story) et continue à l'étape 1.\n   d. Si aucun brouillon ne correspond, continue à l'étape 1.\n1. Va sur https://medium.com/p/import et attends que le formulaire soit visible.\n2. SAISIE DE L'URL — LE CHAMP EST UNE DIV ÉDITABLE, PAS UN INPUT :\n   a. Le champ est l'élément div.js-importUrl[contenteditable=\"true\"]. Son texte d'exemple « http://www.yoursite.org/your-post » est un VRAI contenu (un span.defaultValue), pas un placeholder.\n   b. LECTURE DU CHAMP — RÈGLE ABSOLUE : la propriété .value de cette div est TOUJOURS vide, même quand l'URL est correctement saisie. La seule lecture valable est le texte visible : el.textContent (ou el.innerText), espaces de début et de fin retirés. Ne conclus JAMAIS que « le champ est resté sur le texte d'exemple » en lisant .value, en voyant un span.defaultValue, ou en te fiant à une capture ancienne.\n   c. JavaScript : const el=document.querySelector('.js-importUrl'); el.click(); el.focus();\n   d. Tape UN SEUL caractère au clavier (par exemple x) puis attends 1 seconde : ce caractère sert seulement à faire disparaître le texte d'exemple de Medium, il sera jeté.\n   e. Sélectionne tout le contenu du champ (Ctrl+A / Cmd+A) puis supprime (Delete / Backspace), attends 1 seconde. Relis el.textContent : il doit être vide. Si le texte d'exemple est encore là, refais (d) et (e) une seule fois.\n   f. Tape URL SOURCE avec de vrais événements clavier, caractère par caractère. N'utilise ni affectation de valeur JavaScript seule, ni collage.\n   g. Relis el.textContent et compare-le EXACTEMENT à URL SOURCE (après trim). Le premier caractère saisi peut être avalé par Medium : si le texte manque son premier caractère, appuie sur Home et tape le ou les caractères manquants, puis relis. Corrige de la même manière un caractère en trop. Répète jusqu'à égalité exacte (3 corrections maximum).\n   h. N'utilise « Import » qu'une seule fois, quand el.textContent est EXACTEMENT URL SOURCE. Si l'égalité reste impossible après 3 corrections, arrête-toi avec FIELD_NOT_INTERACTIVE en renvoyant field_value (le textContent réellement lu) et field_html.\n3. Clique UNE fois sur le bouton visible « Import » (button[data-action=\"import-url\"], libellé exact « Import »).\n4. Attends la navigation vers l'éditeur (jusqu'à 60 secondes). L'import Medium peut être lent.\n5. L'éditeur est ouvert uniquement si l'URL devient https://medium.com/p/<id>/edit ou si le corps contient au moins 1 000 caractères visibles.\n\n6. SI L'IMPORT NE NAVIGUE PAS VERS L'ÉDITEUR (la page reste sur /p/import) :\n   a. Un brouillon a probablement déjà été créé par une tentative précédente\n   b. Va sur https://medium.com/me/stories/drafts\n   c. Cherche un brouillon dont le titre correspond à TITRE\n   d. Si tu trouves ce brouillon, clique dessus pour l'ouvrir dans l'éditeur\n   e. Attends 15 secondes que l'éditeur se charge\n   f. VÉRIFIE LE CONTENU DU BROUILLON : lis le texte du corps de l'article. Si le corps est VIDE ou ne contient quasiment aucun texte (moins de 100 caractères), le brouillon est corrompu.\n      - Si le brouillon est vide/corrompu : supprime-le (menu ⋯ > Delete story), retourne à https://medium.com/p/import, RECHARGE la page, re-saisis URL SOURCE et re-soumets l'import. Ne réutilise jamais un brouillon vide.\n      - Si le brouillon a du contenu (plus de 100 caractères dans le corps) : passe à l'étape 8\n   g. Si aucun brouillon ne correspond, retourne à https://medium.com/p/import, RECHARGE la page, re-saisis URL SOURCE et re-soumets\n   h. Si l'import échoue encore après le rechargement, retourne IMPORT_FAILED\n\n7. SI LE BOUTON PUBLISH EST DÉSACTIVÉ (grisé) :\n   a. VÉRIFIE D'ABORD SI LE CORPS DE L'ARTICLE EST VIDE. Si le corps est vide, le brouillon est corrompu : supprime-le (menu ⋯ > Delete story), retourne à https://medium.com/p/import, RECHARGE la page, re-saisis URL SOURCE et re-soumets l'import.\n   b. Si le corps a du contenu, attends 30 secondes que l'image de couverture se charge\n   c. Si toujours désactivé, RECHARGE la page (F5 ou Ctrl+R)\n   d. Attends 15 secondes que l'éditeur se recharge\n   e. Si après toutes ces étapes le bouton est toujours désactivé, clique quand même dessus — il peut s'activer au clic\n\n8. Clique sur « Publish »\n9. Clique sur le bouton final de publication\n10. Récupère l'URL publique de l'article (format https://medium.com/@username/... ou https://medium.com/p/...)\n\nSTRUCTURE DE LA PAGE SOURCE — TOLÉRANCE TOTALE\n- La page source peut être TOTALEMENT différente de ce que tu attends : autre mise en page, autre modèle, titre formaté autrement (suffixe du site, sous-titre, préfixe), sections dans un autre ordre, balises et classes différentes, navigation et pied de page visibles.\n- Aucune différence de structure, de style ou de présentation n'est un motif d'arrêt. Tu dois importer cette page malgré ses différences et la publier.\n- Tu ne compares jamais la mise en page : tu vérifies uniquement le CONTENU de l'article.\n- Si le titre importé contient un suffixe ou préfixe de site (« | Blog », « - UseWok », « — Site », etc.), retire uniquement cet ajout. Le titre de l'article doit rester exactement celui de la source.\n- Si l'import ajoute des éléments de page (menu, fil d'Ariane, bannière cookies, « Articles similaires », pied de page, mentions de navigation), supprime-les dans l'éditeur avant de publier. Aucun texte de navigation ne doit subsister dans l'article.\n\nCONTRAT DE QUALITÉ — NON NÉGOCIABLE\nMême avec une page très différente, la qualité ne baisse jamais. Avant de cliquer sur Publish, vérifie dans l'éditeur :\n- la première phrase ET la dernière phrase de l'article sont présentes (aucune troncature) ;\n- tous les titres de section et toutes les images de l'article sont présents et réellement chargés ;\n- aucun paragraphe coupé, aucun texte de navigation, aucune mention du type « Lire la suite » ;\n- le titre est complet, sans suffixe de site.\nSi un de ces points échoue, corrige-le dans l'éditeur. Si la correction est impossible sans perdre du contenu, arrête-toi avec DRAFT_INCOMPLETE. Une simple différence de mise en page n'est jamais un échec et n'autorise jamais à publier un article incomplet.\n\nRÈGLES\n- Ne bloque pas la publication sans raison valable.\n- Si un brouillon existe déjà pour cet article, VÉRIFIE qu'il a du contenu dans le corps (plus de 100 caractères). Si le brouillon est vide, SUPPRIME-LE et refais l'import. Ne publie jamais un brouillon vide.\n- Le bouton Publish peut être temporairement désactivé à cause du chargement de l'image ou d'un bug de sauvegarde. Recharge toujours la page avant d'abandonner.\n- Si le clic sur Publish ouvre une fenêtre, clique sur le bouton final de publication dans la fenêtre.\n- Retourne toujours l'URL publique finale, pas l'URL d'édition.\n- Si Medium affiche un message de limite de publication (24-hour limit, rate limit), vérifie d'abord si le brouillon a du contenu. Un brouillon vide ne peut pas être publié.\n\nRetourne ce JSON :\n{\n  \"success\": false,\n  \"stage\": \"\",\n  \"final_url\": null,\n  \"message\": \"\"\n}";

/** "Suffixe systématique" — REPLACE_EXISTING_STORY_BLOCK (verbatim). */
export const REPLACE_EXISTING_STORY_BLOCK = "\n\nMODE REPUBLICATION — REMPLACER UNE VERSION NON CONFORME\nAvant l'import, ouvre https://medium.com/me/stories/public et cherche une histoire dont le titre est exactement TITRE.\n- Aucune histoire ne correspond : continue normalement.\n- Une histoire correspond : ouvre son URL publique. Elle est CONFORME si le premier paragraphe du corps est exactement « Paid content commissioned by ... » et si chaque source apparaît sous la forme « Libellé : URL visible ».\n  · Conforme : ne la supprime pas, ne crée aucun doublon, retourne son URL publique vérifiée (ALREADY_PUBLISHED_VERIFIED).\n  · Non conforme : ouvre le menu ⋯ de l'histoire, choisis « Delete story » et confirme la suppression. Puis reprends l'import depuis https://medium.com/p/import avec URL SOURCE.\n- Ne corrige jamais le texte à la main dans l'éditeur : la conformité vient uniquement de la source réimportée.\n";

const DRAFT_HEAD = "\n\nBROUILLON DÉJÀ IMPORTÉ — CONTRÔLE DE CONFORMITÉ AVANT PUBLICATION\nUn brouillon existe déjà pour cet article : ";
const DRAFT_TAIL = "\n- Ouvre directement ce brouillon. N'ouvre pas https://medium.com/p/import tant que le contrôle ci-dessous n'a pas conclu « non conforme ».\n- CONTRÔLE OBLIGATOIRE DU CONTENU, en comparant avec URL SOURCE : le brouillon est CONFORME seulement si (a) le tout premier paragraphe du corps est exactement « Paid content commissioned by Omphalis. », (b) le corps contient la totalité de la source, y compris ses dernière phrases et tous ses intertitres, et (c) les sources figurent en paragraphes « Libellé : URL visible ».\n- Brouillon CONFORME : publie depuis ce brouillon et récupère l'URL publique finale.\n- Brouillon NON CONFORME (mention de sponsorisation absente, contenu tronqué ou différent de la source) : ne le corrige pas à la main. Supprime-le définitivement (menu ⋯ > Delete story, puis confirmation), puis reprends la procédure d'import normale depuis https://medium.com/p/import avec URL SOURCE.\n- Si le brouillon est introuvable ou vide, supprime-le s'il existe et reprends la procédure d'import normale.";

/** "Préfixe conditionnel (interpoler draftUrl)": only when the remembered draft has a recognised Medium edit URL. */
export function existingDraftBlock(draftUrl) {
  if (!draftUrl || !/medium\.com\/p\/[^/]+\/edit/i.test(draftUrl)) return '';
  return `${DRAFT_HEAD}${draftUrl}${DRAFT_TAIL}`;
}

/** {{source_url}} → source, {{title}} → JSON-quoted clean title, any other variable → empty (file rule). */
export function renderPrompt(template, vars) {
  return String(template).replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (_m, k) => (vars[k] ?? ''));
}

/** Prefix (only with a known draft) + mission + systematic suffix, no added separator; sponsor = the client brand. */
export function buildMediumPrompt({ sourceUrl, title, draftUrl = '', sponsor }) {
  const name = String(sponsor || '').trim();
  if (!name) throw new Error('Medium prompt needs the client brand (sponsorship line).');
  const mission = renderPrompt(MEDIUM_TEMPLATE, { source_url: sourceUrl, title: JSON.stringify(cleanContentTitle(title)) });
  return `${existingDraftBlock(draftUrl)}${mission}${REPLACE_EXISTING_STORY_BLOCK}`.replaceAll('Omphalis', name);
}

/** platformContent.cleanContentTitle (file): internal labels, control characters and version tails removed. */
export function cleanContentTitle(rawTitle) {
  let title = String(rawTitle || '').trim();
  title = title.replace(/[\u200B-\u200D\uFEFF\uFFFD\x00-\x1F\x7F-\x9F]/g, '');
  title = title.replace(/^(?:(?:Article|Post|Art|Task|Contenu)\s*\d*(?:\/\d+)?\s*(?:[—–-]\s*(?:X|LinkedIn|Blog|Hashnode|Medium|Twitter)\s*)?[—–-]\s*)/gi, '');
  title = title.replace(/\b(?:Article|Post|Art|Contenu|Content)\s*#?\d+(?:\/\d+)?\s*[:—–-]?\s*/gi, '');
  title = title.replace(/^(?:[\s\d\-._–—:•#|·])+\s*/, '');
  title = title.replace(/^[*_`]+|[*_`]+$/g, '').trim();
  title = title.replace(/\s*[\/|—–-]\s*(?:revised\s+|final\s+|new\s+)?(?:draft|version|v\d+|\d+)$/i, '').trim();
  title = title.replace(/^[*_`·\s]+|[*_`·\s]+$/g, '').trim();
  return title.trim() || String(rawTitle || '').trim();
}

/** urlValidation.ts (file): import, editor, draft and sign-in pages never count as a publication. */
export function isInvalidPublicUrl(url) {
  if (!url || typeof url !== 'string') return true;
  const t = url.trim();
  if (!/^https?:\/\//i.test(t)) return true;
  return [/medium\.com\/p\/import/i, /medium\.com\/p\/new/i, /medium\.com\/p\/[a-f0-9_-]+\/edit/i, /medium\.com\/m\/signin/i, /\/draft/i].some((p) => p.test(t));
}
export function isValidMediumPublicUrl(url) {
  if (isInvalidPublicUrl(url)) return false;
  const t = String(url).trim();
  return /medium\.com\/@[^/]+\/[^/]+/i.test(t) || /^https?:\/\/[a-z0-9_-]+\.medium\.com\/[^/]+/i.test(t) || /medium\.com\/[a-z0-9_-]+\/[^/]+/i.test(t);
}

/** Draft URL from the agent output, even when publication was refused (the submit URL carries the draft id). */
export function extractMediumDraftUrl(output) {
  const direct = String(output?.draft_url || '').trim();
  if (/medium\.com\/p\/[^/]+\/edit/i.test(direct)) return direct;
  const m = String(output?.final_url || output?.published_url || '').match(/medium\.com\/p\/([a-z0-9]+)/i);
  return m ? `https://medium.com/p/${m[1]}/edit` : '';
}

const REVIEW_STAGES = ['READY_FOR_MANUAL_PUBLISH', 'PUBLISHING_METHOD_UNAVAILABLE', 'NATIVE_ARTICLE_UNSUPPORTED', 'SOURCE_INCOMPLETE', 'SOURCE_URL_INVALID', 'NEEDS_REVIEW', 'AUTHOR_MISMATCH', 'AUTHOR_AMBIGUOUS', 'INPUT_NOT_PERSISTED', 'IMPORT_SUBMITTED_NO_EDITOR', 'DRAFT_INCOMPLETE', 'FORMATTING_UNRESOLVED', 'AMBIGUOUS_EXISTING_STORY', 'IMPORT_FIELD_BLOCKED', 'TABLE_CONTENT_MISSING', 'SOURCE_ATTRIBUTION_ERROR', 'PUBLISH_UI_NOT_READY'];

/**
 * browserUseCloud.cloudOutcome (file) for the agent's final JSON {success, stage, final_url, message}.
 * Statuses: SUCCESS · AUTH_REQUIRED · PUBLISH_LIMIT · NEEDS_REVIEW · PUBLISHED_UNVERIFIED · FAILED.
 * One deliberate difference, flagged in the file's own review: PUBLISHED_WITH_OMISSION is live but kept for human review.
 */
export function mediumOutcome(raw) {
  let output = raw || {};
  if (typeof output === 'string') { try { output = JSON.parse(output); } catch { output = { message: output }; } }
  const url = String(output.final_url || output.published_url || '').trim();
  const msg = String(output.message || output.error || '');
  const stage = String(output.stage || '');
  const valid = isValidMediumPublicUrl(url);
  if (stage === 'AUTH_REQUIRED' || (!stage && /AUTH_REQUIRED|captcha|cloudflare|login required|logged out|checkpoint|security verification|2fa/i.test(msg)) || output.error === 'AUTH_REQUIRED')
    return { status: 'AUTH_REQUIRED', stage: 'AUTH_REQUIRED', url: '', message: msg || 'Medium asks to sign in again (or a security check).' };
  if (stage === 'FIELD_NOT_INTERACTIVE') return { status: 'NEEDS_REVIEW', stage, url: '', message: msg || "Le champ Medium requis est absent ou non interactif; aucune soumission n'a été effectuée." };
  if (stage === 'IMPORT_FAILED' || output.error === 'IMPORT_FAILED') return { status: 'NEEDS_REVIEW', stage: 'IMPORT_FAILED', url: '', message: msg || "Échec de l'import Medium : le formulaire est toujours affiché." };
  if (['PUBLISH_LIMIT', 'PUBLISH_RATE_LIMIT', 'PUBLISH_DAILY_LIMIT'].includes(stage) || /24-hour publication limit|publication limit|publish(?:ing)? limit|too many (?:posts|stories)|limit reached/i.test(msg))
    return { status: 'PUBLISH_LIMIT', stage: 'PUBLISH_LIMIT', url: '', message: msg || 'Medium 24-hour publication limit: the conforming draft is kept for the next window.' };
  if (REVIEW_STAGES.includes(stage) || /NEEDS_REVIEW|DRAFT_SAVED_NOT_PUBLISHED|DRAFT_INCOMPLETE|SOURCE_INCOMPLETE/i.test(msg))
    return { status: 'NEEDS_REVIEW', stage: stage || 'NEEDS_REVIEW', url: '', message: msg || 'Contrôle bloquant non validé : revue humaine nécessaire.' };
  if (stage === 'PUBLISHED_UNVERIFIED') return { status: 'PUBLISHED_UNVERIFIED', stage, url, message: msg || 'Publication déclenchée mais page publique non vérifiée.' };
  if (stage === 'PUBLISHED_WITH_OMISSION' && valid) return { status: 'SUCCESS', stage, url, review: true, message: `Published with an omission: ${(output.omissions || []).join('; ') || msg || 'reported by the agent'}` };
  if (output.success === true && valid) return { status: 'SUCCESS', stage: stage === 'ALREADY_PUBLISHED_VERIFIED' ? stage : 'VERIFIED', url, message: msg };
  if (output.success === true) return { status: 'FAILED', stage: stage || 'URL_INVALID', url: '', message: 'URL publique Medium invalide ou non vérifiée (URL de formulaire ou brouillon).' };
  return { status: 'FAILED', stage: stage || 'FAILED', url: '', message: msg || 'Medium publication failed.' };
}

/** Statuses that never retry automatically (duplicate risk or a human action needed). */
export const NO_RETRY = ['AUTH_REQUIRED', 'PUBLISHED_UNVERIFIED', 'NEEDS_REVIEW'];
/** Global spacing between two Medium sessions (file: 15-minute interval, one browser profile). */
export const MEDIUM_START_GAP_MS = 15 * 60000;
export const MEDIUM_LIMIT_DELAY_MS = 24 * 3600000;
export const MEDIUM_MAX_STEPS = 60;
export const MEDIUM_MAX_MINUTES = 25;

// ---- Source document (mediumProactiveGenerator.buildMediumArticleHtml) ----
export function escapeHtml(value = '') {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/** cleanMediumIntro (file). */
export function cleanMediumIntro(rawIntro = '') {
  let s = String(rawIntro || '').trim();
  if (!s) return '';
  s = s.replace(/^#{1,6}\s*/g, '').replace(/#{1,6}/g, '');
  s = s.replace(/^(?:seo\s*(?:title|description)|meta\s*description|intro(?:duction)?|description|direct\s*answer|answer|chapo|résumé|summary|en\s*bref)\s*[:—–-]\s*/i, '');
  if (/paid (?:content|partnership) commissioned by|this article was commissioned/i.test(s)) return '';
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1');
  s = s.replace(/(^|[^\w*])\*([^*\n]+)\*([^\w*]|$)/g, '$1$2$3').replace(/(^|[^\w_])_([^_\n]+)_([^\w_]|$)/g, '$1$2$3');
  s = s.replace(/`([^`]+)`/g, '$1').replace(/~~([^~]+)~~/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return s.replace(/\s+/g, ' ').trim();
}
/** sourcesAsParagraphs (file): one source per paragraph, « Libellé : URL ». */
export function sourcesAsParagraphs(markdown) {
  const lines = String(markdown || '').split('\n');
  const start = lines.findIndex((l) => /^#{1,6}\s*(?:direct\s+)?(?:sources?|references?)\b/i.test(l.trim()));
  if (start === -1) return markdown;
  const head = lines.slice(0, start + 1);
  const items = lines.slice(start + 1).map((l) => l.trim()).filter(Boolean).map((l) => l.replace(/^(?:[-*•]|\d+\.)\s+/, '')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_m, label, url) => (label.trim().toLowerCase() === url.toLowerCase() ? url : `${label.trim()} : ${url}`)));
  return [...head, '', items.join('\n\n')].join('\n').trim();
}
/**
 * Article Markdown prepared for the import (file order): leading title removed, sources as paragraphs, every other
 * sponsorship line removed, then « Paid content commissioned by {brand}. » as the very first paragraph (plain text).
 */
export function mediumMarkdown({ title, body, brand, intro = '' }) {
  const clean = cleanContentTitle(title);
  let md = String(body || '').replace(/\r\n/g, '\n').trim();
  const lines = md.split('\n');
  const first = lines.findIndex((l) => l.trim());
  if (first >= 0 && /^#\s+/.test(lines[first]) && lines[first].replace(/^#\s+/, '').trim().toLowerCase() === clean.toLowerCase()) lines.splice(first, 1);
  md = lines.join('\n').trim();
  md = md.replace(/^#{1,6}\s*(?:intro(?:duction)?|description|seo\s*description|direct\s*answer|answer|chapo|résumé|summary|en\s*bref)\s*[:—–-]?\s*\n+/i, '').trim();
  md = md.replace(/^##\s*##\s*/, '## ');
  md = sourcesAsParagraphs(md);
  const disclaimer = `Paid content commissioned by ${String(brand || '').trim()}.`;
  md = md.split('\n').filter((line) => !/^[*_]{0,3}\s*paid content commissioned by[\s\S]*$/i.test(line.trim())).join('\n').trim();
  const lead = cleanMediumIntro(intro);
  return lead && !md.includes(lead.slice(0, 60)) ? `${disclaimer}\n\n${lead}\n\n${md}` : `${disclaimer}\n\n${md}`;
}
/** The complete standalone source document of the file (never indexed, canonical to usewok.com). */
export function mediumSourceHtml({ title, excerpt, author, cover = '', articleHtml }) {
  const t = escapeHtml(cleanContentTitle(title)), d = escapeHtml(excerpt), a = escapeHtml(author || 'UseWok'), c = escapeHtml(cover), canonical = 'https://usewok.com';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${t}</title>
  <meta name="description" content="${d}">
  <meta name="author" content="${a}">
  <meta property="og:site_name" content="${a}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${t}">
  <meta property="og:description" content="${d}">
  ${cover ? `<meta property="og:image" content="${c}">\n  <meta property="og:image:secure_url" content="${c}">` : ''}
  <meta property="og:url" content="${canonical}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${t}">
  <meta name="twitter:description" content="${d}">
  ${cover ? `<meta name="twitter:image" content="${c}">` : ''}
  <link rel="canonical" href="${canonical}">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #292929; background: #ffffff; max-width: 740px; margin: 32px auto; padding: 0 20px; }
    h1 { font-size: 2.2rem; font-weight: 700; line-height: 1.25; margin: 0 0 6px 0; color: #191919; }
    .article-subtitle { font-size: 1.15rem; font-weight: 400; line-height: 1.45; color: #6b6b6b; margin: 4px 0 14px 0; }
    figure.cover-figure { margin: 14px 0 10px 0; }
    figure.cover-figure:last-of-type { margin-bottom: 22px; }
    figure.cover-figure img { width: 100%; height: auto; border-radius: 4px; display: block; }
    figcaption { text-align: center; font-size: 0.85rem; color: #6b6b6b; margin-top: 6px; }
    h2 { font-size: 1.45rem; font-weight: 600; line-height: 1.3; margin: 24px 0 2px 0 !important; padding-bottom: 0 !important; color: #191919; }
    h3 { font-size: 1.25rem; font-weight: 600; line-height: 1.35; margin: 20px 0 2px 0 !important; padding-bottom: 0 !important; color: #191919; }
    h4 { font-size: 1.1rem; font-weight: 600; line-height: 1.4; margin: 16px 0 2px 0 !important; padding-bottom: 0 !important; color: #191919; }
    h1 + p, h2 + p, h3 + p, h4 + p, .article-body > h2 + p, .article-body > h3 + p { margin-top: 2px !important; padding-top: 0px !important; }
    p { margin: 0 0 0.9em 0; font-size: 1.08rem; line-height: 1.6; }
    mark { background-color: #fff3a8; padding: 2px 4px; border-radius: 2px; }
    blockquote { border-left: 3px solid #0a66c2; margin: 14px 0; padding-left: 16px; font-style: italic; color: #4b5563; }
    code { background: #f2f2f2; padding: 2px 4px; border-radius: 3px; font-family: monospace; font-size: 0.9em; }
    pre code { display: block; padding: 14px; overflow-x: auto; border-radius: 4px; line-height: 1.45; }
    ul, ol { margin: 0 0 1em 0; padding-left: 24px; font-size: 1.08rem; line-height: 1.6; }
    li { margin-bottom: 4px; }
    a { color: #1a8917; text-decoration: underline; }
    footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e6e6e6; font-size: 0.9rem; color: #6b6b6b; }
  </style>
</head>
<body>
  <article>
    <h1>${t}</h1>
    <div class="article-body">
      ${articleHtml}
    </div>
  </article>
</body>
</html>`;
}
