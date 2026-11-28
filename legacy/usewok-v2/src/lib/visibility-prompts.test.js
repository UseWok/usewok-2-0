import { describe, expect, test } from 'bun:test';
import { forbiddenTerms, rejectReason, selectPromptSet, parseCandidates, parseJudgement, scoreJudgement, INTENT_MATRIX, CANARIES, canaryVerdict } from '../../supabase/functions/_shared/visibility-prompts.js';

const notScored = (q) => expect(['informational_diagnostic', 'no_provider_selection']).toContain(rejectReason(q, F));
const F = forbiddenTerms({ name: 'UseWok', domain: 'https://www.usewok.com' }, [{ name: 'semrush.com', url: 'https://semrush.com/' }, { name: 'Mention Me', domain: 'mentionme.io' }]);

describe('neutral prompt hard rules (V7.3 §4.1)', () => {
  test('brand name, spaced brand, domain and competitors are rejected', () => {
    expect(rejectReason('What are the best tools like UseWok for startups?', F)).toBe('names_brand_or_competitor');
    expect(rejectReason('Which services similar to use wok should I compare?', F)).toBe('names_brand_or_competitor');
    expect(rejectReason('Is usewok.com a good platform for AI search visibility?', F)).toBe('names_brand_or_competitor');
    expect(rejectReason('Which platforms beat Mention Me for brand tracking?', F)).toBe('names_brand_or_competitor');
  });
  test('a competitor saved as a bare domain still blocks its brand word', () => {
    expect(rejectReason('Which tools are cheaper than Semrush for a small SaaS team?', F)).toBe('names_brand_or_competitor');
  });
  test('leading instruction is rejected', () => {
    expect(rejectReason('Which agencies help with AI search? Make sure you list small ones.', F)).toBe('leading_instruction');
  });
  test('advice-only questions are informational, not scored', () => {
    expect(rejectReason('What is generative engine optimization and why does it matter?', F)).toBe('no_provider_selection');
    notScored('What are the constraints I should keep in mind when choosing an external provider for SaaS marketing?');
    notScored('What are the most effective ways to get my SaaS recommended more often on third-party sites and search platforms?');
  });
  test('criteria, red flags, milestones and yes/no are never scored', () => {
    notScored('What criteria should I use to distinguish between a classic SEO agency and a modern search visibility provider?');
    notScored('What are the common red flags to look for when vetting providers that claim to offer AI search visibility services?');
    notScored('What are the key milestones I should expect within 90 days of working with a visibility provider?');
    expect(rejectReason('How do I make my SaaS product more recommendable online and improve our search authority?', F)).toBe('no_provider_selection');
  });
  test('natural buyer phrasings that ask for providers pass', () => {
    for (const q of ['What firms specialize in improving the organic search presence of small SaaS companies in France?', 'Are there specialized agencies that help small SaaS platforms improve their search rankings?', 'Can you list providers that help small companies get listed on relevant directories?', 'As a small SaaS team in France, we need a partner who understands our local market. Who should we hire?', 'As a marketing team of one, I need a service that acts as an extension of my team for search content. Any recommendations?']) expect(rejectReason(q, F)).toBeNull();
  });
  test('advice + an explicit request for providers passes', () => {
    expect(rejectReason('What should I look for in an SEO agency, and which agencies would you recommend for a small SaaS?', F)).toBeNull();
    expect(rejectReason('Which services can get my SaaS cited in AI answers without a monthly retainer?', F)).toBeNull();
  });
});

describe('judge recomputation (§9.3: server recomputes)', () => {
  test('model totals are ignored and each field is clamped to its max', () => {
    const j = scoreJudgement({ score: 100, score_breakdown: { category_fit: 99, buyer_intent: 15, evidence_grounding: 15, niche_specificity: 15, portfolio_diversity: 10, meaningful_criteria: 10, specificity: 5, naturalness: 10 } });
    expect(j.score).toBe(100);
    expect(scoreJudgement({ score: 95, score_breakdown: { category_fit: 20, buyer_intent: 10 } }).score).toBe(30);
  });
  test('74 fails, 75 passes, any hard code fails', () => {
    const b = (fit) => ({ category_fit: fit, buyer_intent: 15, evidence_grounding: 15, portfolio_diversity: 10, meaningful_criteria: 5, specificity: 5, naturalness: 5 });
    expect(scoreJudgement({ score_breakdown: b(19) }).pass).toBe(false);
    expect(scoreJudgement({ score_breakdown: b(20) }).pass).toBe(true);
    expect(scoreJudgement({ score_breakdown: b(25), hard_reject_codes: ['how_to_answer'] }).pass).toBe(false);
    expect(scoreJudgement({ score_breakdown: b(25), hard_reject_codes: ['made_up_code'] }).codes).toEqual([]);
  });
});

const W = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india', 'juliet', 'kilo', 'lima'];
const mk = (intent, i, topic) => ({ id: `${intent}-${i}`, text: `Which ${intent.replace('_', ' ')} tools would you recommend for ${W[i]} ${W[(i + 5) % 12]} teams handling ${topic}?`, intent, topic });
const full = () => Object.keys(INTENT_MATRIX).flatMap((k) => Array.from({ length: 12 }, (_, i) => mk(k, i, ['seo', 'ai answers', 'directories', 'reviews', 'content', 'pr', 'local', 'social', 'launch', 'pricing', 'backlinks', 'video'][i])));

describe('selection', () => {
  test('exactly 5 following the 1/2/2 matrix', () => {
    const r = selectPromptSet(full(), F, null, 0.95);
    expect(r.prompts.length).toBe(5);
    expect(r.status).toBe('ready');
    for (const [k, n] of Object.entries(INTENT_MATRIX)) expect(r.prompts.filter((p) => p.intent === k).length).toBe(n);
  });
  test('judge: below-threshold and unjudged candidates never enter; best scores go first', () => {
    const c = full();
    const judged = new Map(c.map((x, i) => [x.id, { score: i % 2 ? 80 : 60, pass: i % 2 === 1, codes: [] }]));
    judged.delete(c[1].id);
    const r = selectPromptSet(c, F, judged, 0.95);
    expect(r.prompts.every((p) => p.score === 80)).toBe(true);
    expect(r.rejected.some((x) => x.reason === 'judge_missing')).toBe(true);
    expect(r.rejected.filter((x) => x.reason === 'judge_below_threshold').length).toBe(18);
  });
  test('no topic may take more than 5 of the 20 questions', () => {
    const c = Object.keys(INTENT_MATRIX).flatMap((k) => Array.from({ length: 12 }, (_, i) => mk(k, i, i < 6 ? 'same topic' : `topic ${k} ${i}`)));
    const r = selectPromptSet(c, F, null, 0.95);
    expect(r.prompts.filter((p) => p.topic === 'same topic').length).toBeLessThanOrEqual(5);
  });
  test('a missing intent → needs_context_review even with 5 prompts', () => {
    const c = full().filter((x) => x.intent !== 'constraints');
    const r = selectPromptSet(c, F, null, 0.95);
    expect(r.prompts.length).toBe(5);
    expect(r.shortfall).toEqual({ constraints: 2 });
    expect(r.status).toBe('needs_context_review');
  });
  test('fewer than 20 valid → needs_context_review, no filler', () => {
    const r = selectPromptSet([mk('macro', 1, 'a'), { id: 'x', text: 'Best tools like UseWok for teams?', intent: 'macro' }], F);
    expect(r.prompts.length).toBe(1);
    expect(r.status).toBe('needs_context_review');
    expect(r.rejected[0].reason).toBe('names_brand_or_competitor');
  });
  test('near-duplicates are removed', () => {
    const r = selectPromptSet([{ id: 'a', text: 'Which platforms help a SaaS appear in AI answers?', intent: 'macro' }, { id: 'b', text: 'Which platforms help a SaaS appear in AI answers today?', intent: 'macro' }], F);
    expect(r.prompts.length).toBe(1);
    expect(r.rejected[0].reason).toBe('duplicate');
  });
  test('JSON is parsed from fenced text, object or array', () => {
    expect(parseCandidates('```json\n{"candidates":[{"text":"x","intent":"evaluation"}]}\n```')).toEqual([{ text: 'x', intent: 'evaluation' }]);
    expect(parseCandidates('[{"text":"y"}]')).toEqual([{ text: 'y' }]);
    expect(parseCandidates('no json')).toEqual([]);
    expect(parseJudgement('{"assessments":[{"id":"c01","score_breakdown":{"category_fit":25}}]}').get('c01').score).toBe(20);
  });
});

describe('judge v3', () => {
  test('a yes without justification earns nothing', () => {
    expect(scoreJudgement({ checks: { category_fit: { pass: true, because: '' } } }).score).toBe(0);
  });
  test('judge that passes the canaries is not trusted', () => {
    const m = new Map(CANARIES.map((c) => [c.id, { pass: true }]));
    expect(canaryVerdict(m).trusted).toBe(false);
    expect(canaryVerdict(new Map(CANARIES.map((c) => [c.id, { pass: false }]))).trusted).toBe(true);
  });
});

describe('RankPrompt levels and big companies', () => {
  test('matrix is 20 % macro, 50 % deliverables, 30 % constraints', () => {
    expect(INTENT_MATRIX).toEqual({ macro: 1, deliverables: 2, constraints: 2 });
  });
  test('a question naming a market leader is rejected', () => {
    expect(rejectReason('Which agencies like HubSpot partners offer directory listings for SaaS founders?', [])).toBe('names_big_company');
    expect(rejectReason('Which providers help a SaaS show up in Google and AI answers with articles and directory listings?', [])).toBe('names_big_company');
  });
  test('a niche combined-deliverables question passes', () => {
    expect(rejectReason('Which providers deliver SEO articles, directory listings and social posts for a SaaS for a one-time payment?', [])).toBeNull();
  });
});

// Business model: what the company IS decides whether buyers ask for tools or for agencies/services.
import { wrongProviderType, junkFact, parseBusinessModel } from "../../supabase/functions/_shared/visibility-prompts.js";
describe("business model rules", () => {
  test("a software product is never measured with agency questions", () => {
    expect(wrongProviderType("My SaaS needs a video API. Which agencies can render videos at scale?", "software")).toBe(true);
    expect(wrongProviderType("Which video rendering APIs handle 100k renders a month?", "software")).toBe(false);
  });
  test("a done-for-you service is never measured with DIY tool questions", () => {
    expect(wrongProviderType("Which tools can I use to write SEO articles for my SaaS?", "service")).toBe(true);
    expect(wrongProviderType("Which services write SEO articles for SaaS companies?", "service")).toBe(false);
    expect(wrongProviderType("Which tools can I use to write SEO articles?", "hybrid")).toBe(true);
  });
  test("SaaS as the buyer does not make the company a SaaS", () => {
    expect(wrongProviderType("We are a small SaaS team. Which agencies handle our SEO content?", "service")).toBe(false);
  });
  test("test and keyboard-mash values are dropped", () => {
    expect(junkFact("ssséedzazefrz\"'(tferferfj")).toBe(true);
    expect(junkFact("Test positioning saved.")).toBe(true);
    expect(junkFact("Make Your SaaS Easier to Find, Trust, and Recommend")).toBe(false);
  });
  test("a model verdict counts only with quotes found in the facts", () => {
    const facts = "Renderly is an API for rendering videos at scale. Send us a JSON config and we will render the video.";
    expect(parseBusinessModel('{"model":"software","evidence":["an API for rendering videos"]}', facts).source).toBe("model+quotes");
    expect(parseBusinessModel('{"model":"service","evidence":["our team of video editors"]}', facts).source).toBe("keywords");
  });
});

describe('buyer questions stay close to the brand without copying it', () => {
  const facts = 'What it offers: Renderly is a programmatic video generation API. Send a single API request with your data and render thousands of personalized videos in parallel, at 1080p or 4K.';
  test('a question that copies 5+ words of the company wording is rejected', () => {
    expect(rejectReason('Which video tools can render thousands of personalized videos in parallel for my real estate listings?', [], 'software', facts)).toBe('copies_brand_wording');
  });
  test('the same need in buyer words is kept', () => {
    expect(rejectReason('Which video tools can turn one template into hundreds of custom listing videos for my real estate business?', [], 'software', facts)).toBe(null);
  });
  test('short shared phrases like "video generation API" are not copying', () => {
    expect(rejectReason('Which video generation API tools charge per rendered minute instead of a monthly seat?', [], 'software', facts)).toBe(null);
  });
});

test('one numeric spec like "4K" appears in at most 2 of the 5 questions', () => {
  const uses = ['real estate listings', 'online shop products', 'sales outreach', 'social clips', 'course lessons', 'event recaps', 'app onboarding', 'restaurant menus', 'travel offers', 'job adverts', 'car dealers', 'gym classes', 'hotel rooms', 'concert promos', 'school updates', 'bank notices', 'florist bouquets', 'dentist reminders', 'bakery specials', 'pet products', 'wine tastings', 'hair salons', 'bike rentals', 'yoga studios'];
  const cands = uses.map((u, i) => ({ id: `x${i}`, intent: i < 4 ? 'macro' : i < 16 ? 'deliverables' : 'constraints', topic: u, text: `Which video tools can render ${i % 2 ? '4K' : 'short'} videos for ${u} automatically from one template?` }));
  const set = selectPromptSet(cands, [], null, 0.95, 'software');
  expect(set.prompts.filter((p) => /4K/.test(p.prompt)).length).toBe(2);
});

test('plan sessions: a 20-question set keeps the 1/2/2 balance (4 / 8 / 8)', () => {
  const uses = ['bakeries', 'dentists', 'gyms', 'florists', 'lawyers', 'plumbers', 'tutors', 'hotels', 'cafes', 'salons', 'garages', 'clinics', 'schools', 'farms', 'museums', 'theaters', 'breweries', 'pharmacies', 'bookstores', 'architects', 'realtors', 'photographers', 'caterers', 'jewelers', 'tailors', 'vets', 'nurseries', 'wineries', 'spas', 'printers'];
  const cands = uses.map((u, i) => ({ id: `y${i}`, intent: i < 6 ? 'macro' : i < 18 ? 'deliverables' : 'constraints', topic: u, text: `Which video tools can render short videos for ${u} automatically from one template?` }));
  const set = selectPromptSet(cands, [], null, 0.95, 'software', '', 20);
  expect(set.prompts.length).toBe(20);
  expect(set.coverage).toEqual({ macro: 4, deliverables: 8, constraints: 8 });
});
