// Questionnaire: three researched suggestions (best-known first), up to three chosen (owner rule, Nov 13).
export const COMPETITOR_LIMIT = 3;

/** Suggestions shown: the chosen ones first, then researched ones, unique by domain, at most COMPETITOR_LIMIT. */
export function competitorOptions(list = [], selected = null) {
  const chosen = Array.isArray(selected) ? selected : selected?.domain ? [selected] : [];
  const seen = new Set();
  return [...chosen, ...list].filter((item) => item?.domain && !seen.has(item.domain) && seen.add(item.domain)).slice(0, COMPETITOR_LIMIT);
}

/** Competitors chosen in the questionnaire (`picked`; older answers kept one in `competitor`). */
export const chosenCompetitors = (answers = {}) => (Array.isArray(answers.picked) ? answers.picked : answers.competitor?.domain ? [answers.competitor] : []).filter((c) => c?.domain);

/** Toggles one suggestion; never more than COMPETITOR_LIMIT; `competitor` mirrors the first for older readers. */
export function toggleCompetitor(answers, c) {
  const cur = chosenCompetitors(answers);
  const next = cur.some((x) => x.domain === c.domain) ? cur.filter((x) => x.domain !== c.domain) : cur.length >= COMPETITOR_LIMIT ? cur : [...cur, c];
  return { ...answers, picked: next, competitor: next[0] || null };
}

export function onboardingRegion(answers, marketLabel) {
  return answers.market === 'OTHER' ? String(answers.customRegion || '').trim() : marketLabel(answers.market || 'WORLD');
}

export function validOnboardingMarket(answers) {
  return Boolean(answers.market && chosenCompetitors(answers).length && (answers.market !== 'OTHER' || String(answers.customRegion || '').trim().length >= 2));
}

export function mergeBrandMetadata(current, metadata, edited) {
  return {
    ...current,
    logo: metadata.logo || current.logo,
    brandName: edited ? current.brandName : metadata.name || current.brandName,
    description: current.description || metadata.description || '',
    author: current.author || metadata.name || current.brandName || '',
  };
}

export function completedOnboardingAnswers(answers, region) {
  const archived = [...(Array.isArray(answers.previousCompetitors) ? answers.previousCompetitors : []), ...(Array.isArray(answers.competitors) ? answers.competitors : [])];
  const previousCompetitors = archived.filter((item, index) => archived.findIndex((other) => JSON.stringify(other) === JSON.stringify(item)) === index);
  const chosen = chosenCompetitors(answers);
  return {...answers, region, competitor: chosen[0] || null, competitors: chosen, ...(previousCompetitors.length > 1 ? {previousCompetitors} : {})};
}