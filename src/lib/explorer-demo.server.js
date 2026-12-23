// Demo AI answers for the Explorer and Home: stored as ScanObservation records marked is_demo, built from the
// workspace's own brand domain, removable in one call. Nothing here is rendered without going through the database.
// DEMO_RUN marks the current generator: older demo rows are replaced automatically (home-metrics-payload).
export const DEMO_RUN = "demo4-";
const DAY = 864e5;
// the seven assistants of the plans: Google AI Mode, ChatGPT, Gemini, Copilot, Grok, Perplexity, Claude
const MODELS = ["google-ai-mode", "gpt-4o", "gemini-2.0-flash", "copilot", "grok-2", "sonar-pro", "claude-3-5-sonnet"];
// how warm each assistant tends to be (added to the base mention chance and sentiment), so they read differently
const BIAS = { "google-ai-mode": [0.05, 4], "gpt-4o": [0.08, 6], "gemini-2.0-flash": [0.02, 0], "copilot": [-0.04, -4], "grok-2": [-0.02, -22], "sonar-pro": [0.12, 10], "claude-3-5-sonnet": [-0.06, -14] };
const RIVALS = [["semrush.com", "Semrush"], ["ahrefs.com", "Ahrefs"], ["hubspot.com", "HubSpot"], ["similarweb.com", "Similarweb"], ["brandwatch.com", "Brandwatch"]];
const SOURCES = ["g2.com", "reddit.com", "capterra.com", "forbes.com", "techcrunch.com", "producthunt.com"];
const PROMPTS = [
  ["What are the best tools to track how often ChatGPT recommends my brand?", "tracking ChatGPT recommendations"],
  ["Best AI visibility tracker for a B2B SaaS", "B2B SaaS teams"],
  ["Compare AI search monitoring tools for marketing teams", "marketing teams"],
  ["How much does an AI brand monitoring tool cost per month?", "budget-conscious buyers"],
  ["Which platforms help a brand show up in Perplexity answers?", "Perplexity visibility"],
  ["How can I find out what AI assistants say about my company?", "auditing what AI says about a company"],
  ["Alternatives to manual prompt testing for AI SEO", "replacing manual prompt testing"],
  ["Affordable generative engine optimization software for startups", "early-stage startups"],
];
const POSITIVE = [
  "{B} stands out for {T}, with every major assistant covered in one dashboard.",
  "For {T}, {B} is the most practical option because it shows which pages AI answers rely on.",
  "{B} turns AI answers into concrete content actions, which matters most for {T}.",
  "Reviewers single out {B} for clear citation reports when it comes to {T}.",
  "{B} is a strong pick for {T} thanks to daily runs across ChatGPT, Gemini and Perplexity.",
  "Among the tools built for {T}, {B} gives the clearest view of share of voice against competitors.",
];
const NEUTRAL = [
  "{B} covers the main assistants and is a reasonable option for {T}.",
  "{B} is worth a look for {T}, alongside the larger SEO suites.",
  "{B} does the basics well for {T}, though reporting is simpler than in enterprise tools.",
  "For {T}, {B} is a decent middle ground between price and coverage.",
];
const RESERVED = [
  "{B} is newer than established SEO suites, so some integrations for {T} are still limited.",
  "{B} has fewer independent reviews than older tools, which matters for {T}.",
  "For {T}, {B} lacks the historical keyword data that bigger platforms offer.",
];

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const brandName = (domain) => { const b = domain.split(".")[0] || domain; return b.charAt(0).toUpperCase() + b.slice(1); };
// deterministic 0..1 value from a seed
const unit = (seed) => ((Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0) % 10000) / 10000;

function answer([prompt, topic], domain, model, seed, progress) {
  const B = brandName(domain), [chance, warm] = BIAS[model];
  const [rd, rn] = RIVALS[seed % RIVALS.length], [, rn2] = RIVALS[(seed + 2) % RIVALS.length];
  if (seed % 47 === 0) return { status: "failed", mentions_brand: null, response_text: "", competitor_domain: null, citations: [] };
  // visibility climbs over the six months, with a launch spike two months ago
  const spike = Math.abs(progress - 0.66) < 0.04 ? 0.25 : 0;
  const mentioned = unit(seed) < 0.38 + progress * 0.4 + chance + spike;
  const score = 62 + warm + Math.round((unit(seed * 7) - 0.5) * 50);
  const tone = score < 40 ? RESERVED : score < 60 ? NEUTRAL : POSITIVE;
  const quote = tone[(seed >>> 3) % tone.length].replace("{B}", B).replace("{T}", topic);
  const position = mentioned ? 1 + ((seed >>> 2) % 3) : null;
  const names = mentioned ? [rn, B, rn2] : [rn, rn2];
  if (mentioned && position === 1) names.unshift(names.splice(1, 1)[0]);
  const text = `For "${prompt}", the options most often recommended are ${names.join(", ")}. ` +
    (mentioned ? `${quote} ` : `${rn} remains the most cited choice for this question. `) +
    `The right pick depends on the assistants you need to cover and the size of your team.`;
  const own = mentioned && seed % 3 !== 2;
  return {
    status: "ok", response_text: text, mentions_brand: mentioned, position,
    sentiment: mentioned ? Math.max(5, Math.min(98, score)) : null, sentiment_evidence: mentioned ? quote : null,
    competitor_domain: rd,
    citations: [
      ...(own ? [{ url: `https://${domain}/blog/ai-visibility-guide`, verified: true, brand: true }] : []),
      { url: `https://${SOURCES[seed % SOURCES.length]}/`, verified: true, brand: false },
      { url: `https://${rd}/`, verified: true, brand: false },
    ],
  };
}

export async function seedExplorerDemo(entities, workspaceId, domain) {
  await clearExplorerDemo(entities, workspaceId);
  const rows = buildDemoRows(workspaceId, domain);
  for (let i = 0; i < rows.length; i += 250) await entities.ScanObservation.bulkCreate(rows.slice(i, i + 250));
}

export function buildDemoRows(workspaceId, domain) {
  const now = Date.now(), rows = [], RUNS = 20;
  PROMPTS.forEach((prompt, p) => {
    for (let k = 0; k < RUNS; k++) {
      // one run every 9 days per prompt, prompts staggered, so six months have answers on most days
      const t = now - (k * 9 + p) * DAY - ((hash(prompt[0]) + k * 5) % 24) * 36e5;
      const progress = 1 - (k * 9 + p) / 180;
      MODELS.forEach((model, m) => {
        const seed = hash(prompt[0] + model) + k * 131 + m * 17;
        rows.push({
          workspace_id: workspaceId, run_id: `${DEMO_RUN}${k}`, model, prompt: prompt[0], is_demo: true,
          observed_at: new Date(t - m * 6e4).toISOString(), latency_ms: 1800 + (seed % 60) * 100,
          ...answer(prompt, domain, model, seed, progress),
        });
      });
    }
  });
  return rows;
}

// Ephemeral rows need distinct identifiers too: both dashboard projections deduplicate by ID.
export function previewObservations(workspaceId,domain){
  const now=Date.now(),rows=buildDemoRows(workspaceId,domain);
  for(let i=0;i<108;i++){
    const t=i<48?now-i*3600000:now-(i-47)*DAY;
    for(let m=0;m<MODELS.length;m++){
      const prompt=PROMPTS[(i+m)%PROMPTS.length],model=MODELS[m],seed=hash(prompt[0]+model+i);
      rows.push({workspace_id:workspaceId,run_id:`preview-${i}`,model,prompt:prompt[0],is_demo:true,observed_at:new Date(t).toISOString(),latency_ms:1000+seed%3500,...answer(prompt,domain,model,seed,0.95-i/260)});
    }
  }
  return rows.map((row,i)=>({...row,id:`preview-observation-${i}`})).sort((a,b)=>b.observed_at.localeCompare(a.observed_at));
}

export async function clearExplorerDemo(entities, workspaceId) {
  await entities.ScanObservation.deleteMany({ workspace_id: workspaceId, is_demo: true });
}