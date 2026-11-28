export const FIRST_PUBLICATIONS = ['Competitor comparisons', 'Product use-case walkthroughs', 'Category roundups & reviews'];
const ANGLES = ['Comparisons', 'Product-led stories', 'Category roundups & reviews'];
/** Preserve explicit saved direction; pre-signup choices only fill unanswered fields. */
export function seedPublication(answers = {}) {
  const index = FIRST_PUBLICATIONS.indexOf(answers.publish_first);
  if (index < 0) return answers;
  const brief = answers.campaign_brief || {};
  const campaign = brief.campaign || {};
  return { ...answers, campaign_brief: { ...brief, campaign: { first_publication: answers.publish_first, angles: [ANGLES[index]], ...campaign } } };
}