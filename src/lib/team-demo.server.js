// The Team page on sample data: what a running team looks like, shown with the "Sample data" tag until the
// workspace has its own AI answers and contents.
const at = (now, h, m, daysAgo = 0) => {
  const d = new Date(now - daysAgo * 864e5);
  d.setUTCHours(h, m, 0, 0);
  return d.toISOString();
};

export function demoTeam(now, brand) {
  const word = brand.split(".")[0];
  const w = word.charAt(0).toUpperCase() + word.slice(1);
  return {
    verified: 24,
    agents: {
      aura: { state: "Planning", current: "Updating your growth strategy", metric: [3, "strategic priorities"],
        impact: [["Strategic priorities defined", 3], ["Opportunities evaluated", 18], ["Initiatives launched", 4], ["Strategy adjustments", 2]],
        latest: { text: "Moved CRM integrations to the top of the plan after Atlas's findings.", to: "/workspace/studio", where: "Studio" },
        next: "Review the results of the integration guide once it is live." },
      atlas: { state: "Monitoring", current: "Analyzing buyer questions", metric: [12, "opportunities identified"],
        impact: [["Buyer questions monitored", 75], ["Competitor gaps identified", 12], ["Inaccurate brand descriptions detected", 4], ["Opportunities passed to Nova", 3]],
        latest: { text: "Identified an opportunity around CRM integrations.", to: "/workspace/market", where: "Market" },
        next: "Monitor the visibility of newly updated pages." },
      nova: { state: "Working", current: "Updating your integration guide", metric: [6, "contents published"],
        impact: [["Articles published", 4], ["Existing contents updated", 6], ["Website pages improved", 3], ["Social contents prepared", 5]],
        latest: { text: `Published "How ${w} connects to your CRM in 5 minutes".`, to: "/workspace/studio", where: "Studio" },
        next: "Refresh the pricing comparison with the new plans." },
      orbit: { state: "Verifying", current: "Checking your website", metric: [14, "technical fixes verified"],
        impact: [["Pages audited", 124], ["Broken links fixed", 14], ["Metadata improvements", 8], ["Verified technical fixes", 22]],
        latest: { text: "Fixed 14 broken links on the documentation pages and verified them live.", to: "/workspace/results", where: "Results" },
        next: "Add structured data to the integration pages." },
      pulse: { state: "Scheduled", current: "Preparing your next campaign", metric: [3, "publications distributed"],
        impact: [["Social posts published", 8], ["Editorial opportunities identified", 5], ["Verified brand mentions", 3], ["New referring domains obtained", 2]],
        latest: { text: "Distributed the integration guide on LinkedIn and Medium.", to: "/workspace/results/social", where: "Results" },
        next: "Publish the product update thread on Thursday morning." },
    },
    strategy: [
      { id: "s1", title: "Improve visibility for buyer-intent queries", agents: ["atlas", "aura", "nova"], status: "In progress", progress: 0.62,
        objective: "Be named in AI answers to the questions buyers ask right before choosing a tool.",
        why: `Atlas found 12 buyer questions where competitors are recommended and ${brand} is not.`,
        interventions: [["Integration guide refreshed", "Nova", 1], ["Comparison page drafted", "Nova", 3], ["12 gaps mapped", "Atlas", 5]],
        results: "Visibility on these questions went from 41% to 58% in three weeks." },
      { id: "s2", title: "Update declining product pages", agents: ["nova", "orbit"], status: "In progress", progress: 0.4,
        objective: "Bring the product pages that lost clicks back to their previous level.",
        why: "Three product pages lost more than 20% of their organic clicks this month.",
        interventions: [["Metadata rewritten on 3 pages", "Orbit", 2], ["Features page refreshed", "Nova", 4]],
        results: "Clicks on the refreshed features page are up 18% since the update." },
      { id: "s3", title: "Distribute the latest product update", agents: ["pulse", "nova"], status: "Scheduled", progress: 0.15,
        objective: "Make the new release visible where your buyers already are.",
        why: "The release is live on the site but has not been shared outside it yet.",
        interventions: [["LinkedIn post prepared", "Nova", 0], ["Thread scheduled for Thursday", "Pulse", 0]],
        results: "Waiting for the first publication." },
    ],
    activity: [
      { id: "a1", at: at(now, 9, 24), agent: "atlas", text: "Atlas identified an opportunity", detail: "Buyers ask which tools connect to their CRM; three competitors are named, you are not.", why: "It is a buyer-intent question asked 75 times a month.", to: "/workspace/market" },
      { id: "a2", at: at(now, 9, 37), agent: "aura", text: "Aura prioritized the opportunity", handoff: "atlas", detail: "Added CRM integrations as the first item of the plan and briefed Nova.", why: "Highest expected impact for the effort, and it fits your positioning.", to: "/workspace/studio" },
      { id: "a3", at: at(now, 10, 5), agent: "nova", text: "Nova prepared an improvement", handoff: "aura", detail: "Rewrote the integration guide with a step-by-step setup and an FAQ.", why: "The existing guide did not answer the question buyers ask.", to: "/workspace/studio" },
      { id: "a4", at: at(now, 10, 22), agent: "orbit", text: "Orbit verified the changes", handoff: "nova", detail: "Checked links, metadata and that AI crawlers can read the updated page.", why: "Every change is verified before it is distributed.", to: "/workspace/results" },
      { id: "a5", at: at(now, 10, 40), agent: "pulse", text: "Pulse prepared distribution", handoff: "orbit", detail: "Prepared a LinkedIn post and a Medium version with the canonical link.", why: "Spreading the guide helps assistants find and cite it.", to: "/workspace/results/social" },
    ],
    knowledge: {
      company: `${w} helps teams understand and grow how AI assistants and search engines recommend them.`,
      products: "AI visibility tracking, content studio, technical SEO audits and an autonomous AI marketing team.",
      audience: "Marketing leads and founders of B2B SaaS companies, 10 to 200 employees, Europe and North America.",
      positioning: "The only tool that measures AI visibility and acts on it automatically, with every action verified.",
      competitors: "Profound, Peec AI, Otterly, Semrush AI Toolkit.",
      voice: "Clear, confident and concrete. Short sentences, real numbers, no hype.",
      content: "12 articles, 4 guides and 2 comparison pages; strongest topics: AI visibility and GEO.",
      performance: "58% visibility rate in AI answers, 3,400 organic clicks a month, up 19% on the previous period.",
      guidelines: "Never claim guaranteed rankings. Never name customers without approval.",
      pricing: "Starter $89/month, Pro $169/month, Business $299/month.",
      integrations: "WordPress, Webflow, Shopify, Ghost, LinkedIn, X, Google Search Console.",
    },
  };
}