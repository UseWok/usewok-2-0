import { brandName } from "@/components/team/team-format";
import { dayLabel } from "@/components/market/chart-path";

// The strategy document the team prepared (demonstration content, in English): why each choice was made, the data
// behind every claim, the plan and what stays in your hands. A claim is { t, s: sources }.
const S = (title, domain, at, note, url) => ({ title, domain, at, note, url });
const C = (t, s) => ({ t, s });
const SCAN = (n) => S(`AI answer scan · ${n} answers`, "usewok.com", "Dec 2026", "ChatGPT, Gemini, Perplexity and Google AI Overviews, asked your tracked buyer questions every day.");
const MARKET = (what, note) => S(`Market · ${what}`, "usewok.com", "Dec 18, 2026", note);
const GSC = (note) => S("Google Search Console", "search.google.com", "Dec 20, 2026", note, "https://search.google.com/search-console");

function weeks(n, from = Date.now()) {
  return Array.from({ length: n }, (_, i) => dayLabel(new Date(from - (n - 1 - i) * 7 * 864e5).toISOString()));
}

export function strategyDoc(team) {
  const B = brandName(team.brand), P = team.strategy || [];
  const p = (i, k, f) => P[i]?.[k] ?? f;
  const past = weeks(12), span = weeks(16, Date.now() + 6 * 7 * 864e5);
  return {
    brand: B,
    title: ["How ", B, " becomes the answer buyers get from AI"],
    lede: `Your agents studied how assistants answer your buyers, chose where ${B} can win fastest and turned it into a ten-week plan. Every underlined claim opens its source.`,
    // the hero: the headline figures and the curve the whole plan is built to move
    kpis: [
      { label: `${B} named in AI answers`, value: "41%", delta: 52 },
      { label: "Recommended first", value: "14%", delta: 27 },
      { label: "Target by February", value: "60%", delta: null },
      { label: "AI answers analysed", value: "312", delta: null },
      { label: "Sources reviewed", value: "47", delta: null },
    ],
    hero: { type: "trend", h: 300, labels: span, target: 60,
      line: [27, 29, 28, 31, 33, 32, 35, 37, 39, 41, null, null, null, null, null, null],
      forecast: [null, null, null, null, null, null, null, null, null, 41, 44, 48, 52, 55, 58, 60],
      bars: [210, 230, 240, 236, 262, 280, 300, 318, 340, 362],
      marks: [{ i: 6, agent: "writer", label: "Nova published the integration guide" }, { i: 8, agent: "promoter", label: "Pulse shared it on LinkedIn" }] },
    sections: [
      {
        id: "diagnosis", kicker: "Diagnosis", title: "Where you stand today", by: ["atlas"], verb: "Researched by",
        body: [
          ["When buyers ask an assistant which tool to choose, ", C(`a competitor is named in 63% of the answers, ${B} in 41%`, [SCAN(312), MARKET("share of voice", `Profound 63%, Peec AI 52%, ${B} 41%, Otterly 38%.`)]), ". Awareness is not the problem: ", C(`when ${B} is named, it is recommended first in one answer out of three`, [SCAN(128)]), "."],
          ["The answers lean on very few pages. ", C("Four domains supply 58% of every citation", [MARKET("cited sources", "g2.com 19%, reddit.com 16%, hubspot.com 13%, zapier.com 10%."), S("G2 · integration category page", "g2.com", "Dec 12, 2026", "The listing cited most often on integration questions.", "https://www.g2.com")]), `, and none of them belongs to ${B} yet. That is where the plan starts.`],
        ],
        viz: { type: "share", title: "Share of AI answers naming each brand", sub: "Last 30 days · 312 answers", foot: "AI answer scan",
          rows: [{ name: "Profound", domain: "tryprofound.com", v: 63 }, { name: "Peec AI", domain: "peec.ai", v: 52 }, { name: B, domain: team.brand, v: 41, you: true }, { name: "Otterly", domain: "otterly.ai", v: 38 }, { name: "Semrush", domain: "semrush.com", v: 34 }] },
      },
      {
        id: "p0", kicker: "Priority 1", title: p(0, "title", "Improve visibility for buyer-intent queries"), by: ["atlas", "aura", "nova"], verb: "Chosen by",
        body: [
          [p(0, "why", "Competitors are recommended on the questions buyers ask before choosing."), " ", C("Searches for “CRM integration” grew 38% over the last twelve weeks", [S("Google Trends · “crm integration”", "trends.google.com", "Dec 2026", "Worldwide, last 12 weeks: +38%.", "https://trends.google.com"), GSC("Impressions on integration queries up 41% on the previous period.")]), ", and these questions are asked right before a purchase."],
          ["The plan: a step-by-step integration guide, a fair comparison page and an FAQ written from the exact questions buyers type. ", C("Pages with numbered setup steps are cited 2.4 times more often on how-to questions", [SCAN(96), MARKET("cited page formats", "Numbered guides 2.4×, feature pages 1×, blog posts 0.7×.")]), "."],
          [p(0, "results", "Results are measured every week.")],
        ],
        viz: { type: "trend", title: "Visibility on buyer-intent questions", sub: "Weekly · bars: searches for these questions", foot: "AI answer scan · Google Trends", labels: past,
          line: [29, 31, 30, 33, 35, 34, 38, 41, 44, 49, 54, 58], bars: [320, 340, 355, 350, 380, 410, 420, 445, 470, 500, 520, 540],
          marks: [{ i: 7, agent: "writer", label: "Nova refreshed the integration guide" }, { i: 9, agent: "promoter", label: "Pulse shared it on LinkedIn" }] },
      },
      {
        id: "p1", kicker: "Priority 2", title: p(1, "title", "Update declining product pages"), by: ["nova", "orbit"], verb: "Handled by",
        body: [
          [p(1, "why", "Some product pages lost organic clicks this month."), " ", C("Together they lost 1,140 clicks in 28 days", [GSC("/features −24%, /integrations −21%, /pricing −22% on the previous 28 days.")]), "."],
          ["Orbit found the cause first: ", C("their titles no longer match how people search, and two of them take more than 4 seconds to load", [S("Site audit · 124 pages", "usewok.com", "Dec 19, 2026", "Largest paint 4.3 s on /features, 4.1 s on /integrations."), S("PageSpeed Insights", "pagespeed.web.dev", "Dec 19, 2026", "Mobile performance score 52.", "https://pagespeed.web.dev")]), ". Nova rewrites the copy, Orbit fixes the metadata and the speed, then both check the live page."],
          [p(1, "results", "Results are measured every week.")],
        ],
        viz: { type: "pages", title: "Organic clicks per page", sub: "28 days before → since the first fixes", foot: "Google Search Console",
          rows: [{ page: "/features", before: 1820, after: 2150 }, { page: "/integrations", before: 1340, after: 1460 }, { page: "/pricing", before: 1610, after: 1590 }] },
      },
      {
        id: "p2", kicker: "Priority 3", title: p(2, "title", "Distribute the latest product update"), by: ["pulse", "nova"], verb: "Run by",
        body: [
          [p(2, "why", "The release is live but has not been shared outside the site."), " ", C("Reddit, LinkedIn and Medium appear in 31% of the answers about your category", [SCAN(312), MARKET("cited platforms", "reddit.com 16%, linkedin.com 9%, medium.com 6%.")]), "."],
          ["Pulse adapts the release to each place: a short thread for LinkedIn, a canonical article on Medium, a genuine answer where Reddit already discusses the problem. Nothing is posted without your approval."],
          [p(2, "results", "Waiting for the first publication.")],
        ],
        viz: { type: "matrix", title: "Which platforms each assistant cites", sub: "Share of citations per assistant · last 30 days", foot: "AI answer scan",
          cols: ["ChatGPT", "Gemini", "Perplexity", "AI Overviews"],
          rows: [{ name: "Reddit", domain: "reddit.com", cells: [62, 34, 51, 22] }, { name: "G2", domain: "g2.com", cells: [41, 56, 30, 68] }, { name: "LinkedIn", domain: "linkedin.com", cells: [28, 17, 24, 19] }, { name: "Medium", domain: "medium.com", cells: [21, 12, 16, 9] }, { name: "YouTube", domain: "youtube.com", cells: [8, 26, 6, 31] }] },
      },
      {
        id: "plan", kicker: "Plan", title: "The next ten weeks", by: ["aura"], verb: "Planned by",
        body: [
          ["Aura sequenced the work so each step feeds the next: research first, then the contents that close the largest gaps, then distribution once the pages are verified."],
          ["Every Monday the plan is re-assessed against the results. ", C("An initiative that has not moved visibility after three weeks is dropped", [S("Team rules · Aura", "usewok.com", "Set Dec 2026", "Weekly re-assessment; stop rule after three weeks without movement.")]), " and its time goes to the next opportunity."],
        ],
        wide: true,
        viz: { type: "plan", title: "Ten-week plan", sub: "Today is in week 4", foot: "Updated every Monday", weeks: 10, now: 3.4,
          lanes: [0, 1, 2].map((i) => ({ t: p(i, "title", ["Buyer-intent visibility", "Product pages", "Distribution"][i]), agents: p(i, "agents", [["atlas", "aura", "nova"], ["nova", "orbit"], ["pulse", "nova"]][i]), a: [0, 1, 3][i], b: [6, 7, 10][i], done: p(i, "progress", [0.62, 0.4, 0.15][i]) })) },
      },
      {
        id: "impact", kicker: "Expected impact", title: "What it should change by February", by: ["aura", "atlas"], verb: "Forecast by",
        body: [
          [C("Visibility on buyer questions should reach 60% by mid-February", [S("Forecast · Aura", "usewok.com", "Dec 21, 2026", "From the 12-week trend and the lift measured on comparable pages."), SCAN(312)]), ", up from 41% when the plan started, and clicks from Google should be back to their October level."],
          ["These are targets, not promises: the forecast is redrawn every week from what is measured."],
        ],
        viz: { type: "funnel", title: "From the buyer's question to your site", sub: "Share of tracked AI answers · today → February target", foot: "AI answer scan · forecast by Aura",
          rows: [{ label: "Buyer questions tracked", now: 100 }, { label: `${B} named`, now: 41, target: 60 }, { label: "Recommended first", now: 14, target: 24 }, { label: "Linked to your site", now: 6, target: 12 }] },
      },
      {
        id: "control", kicker: "Human control", title: "What stays in your hands", by: ["orbit", "aura"], verb: "Guarded by",
        body: [
          ["Your team works on its own, never in the dark. Every article waits for your approval before it is scheduled, every figure it publishes is sourced, and every change to your site is checked on the live page."],
          ["You can pause any agent or capability at any time from this page."],
        ],
        viz: { type: "control", title: "Guardrails", sub: "Always on", foot: "Settings · Autonomy",
          items: [["Human review", "Contents wait for your approval before they are scheduled"], ["Sourced claims", "Every figure links to where it comes from"], ["Verified changes", "Orbit re-checks each fix on the live page"], ["Pause anytime", "One switch stops an agent or a capability"]] },
      },
    ],
  };
}