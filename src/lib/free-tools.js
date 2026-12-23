// The catalog of free tools, shared by the public pages and the workspace.
// a: the tool's own colour. packs: the engine files it needs (public/tt-tools*.js), loaded in this order.
export const TOOL_CATS = [
  ["all", "All"], ["check", "Check your visibility"], ["write", "Write what AI quotes"], ["build", "Build AI-ready code"], ["share", "Promote and measure"],
];
const E = "tt-tools-edit", D = "tt-tools-dist", S = "tt-tools-schema", L = "tt-tools-live";

export const FREE_TOOLS = [
  { id: "recommend", slug: "ai-visibility-checker", cat: "check", a: "#a594ff", packs: [L], name: "AI Visibility Checker", menu: "", live: 1, d: "Ask real buyer questions and see if Google's AI answer names you, or who it cites instead.", next: ["citations", "geo", "answer"] },
  { id: "geo", slug: "geo-score-checker", cat: "check", a: "#5fe0b5", packs: [L], name: "GEO Score Checker", menu: "", d: "Grade any page on 18 signals AI engines rely on, and compare it with a competitor.", next: ["vision", "robots", "jsonld"] },
  { id: "citations", slug: "ai-citation-finder", cat: "check", a: "#6fd3ff", packs: [L], name: "AI Citation Finder", menu: "", live: 1, d: "Type any question and see the live AI answer with every site it cites as a source.", next: ["recommend", "links", "vs"] },
  { id: "vision", slug: "llm-vision-simulator", cat: "check", a: "#7ee7e0", packs: [], name: "LLM Vision Simulator", menu: "LLM Vision Simulator", d: "Read your page the way GPTBot and ClaudeBot do: raw text, no JavaScript.", next: ["robots", "geo", "llms"] },
  { id: "robots", slug: "ai-crawler-checker", cat: "check", a: "#ff9d7e", packs: [], name: "AI Crawler Checker", menu: "AI Crawler Firewall Scanner", d: "See which AI crawlers your robots.txt and your firewall really let in.", next: ["vision", "llms", "geo"] },
  { id: "links", slug: "link-attribute-checker", cat: "check", a: "#a8e05f", packs: [S], name: "Dofollow Link Checker", menu: "Link Attribute Checker", d: "List every link on a page: dofollow, nofollow, sponsored, risky or broken.", next: ["citations", "og", "utm"] },
  { id: "serp", slug: "serp-snippet-preview", cat: "check", a: "#8ab4ff", packs: [L], name: "SERP Snippet Preview", menu: "", d: "Preview your title and description on Google, measured in real pixels.", next: ["og", "geo", "read"] },
  { id: "og", slug: "open-graph-preview", cat: "check", a: "#ffa6d8", packs: [S], name: "Open Graph Preview", menu: "OpenGraph & Unfurl Previewer", d: "See your link card on X, LinkedIn, Slack, Telegram and iMessage before you share.", next: ["serp", "utm", "jsonld"] },

  { id: "answer", slug: "ai-answer-block-simulator", cat: "write", a: "#d7a6ff", packs: [], name: "AI Answer Block Simulator", menu: "AI Answer Block Simulator", d: "Score a paragraph the way an AI answer would quote it, then copy the HTML.", next: ["fluff", "faq", "quote"] },
  { id: "fluff", slug: "ai-fluff-detector", cat: "write", a: "#ff8fa3", packs: [E], name: "AI Fluff Detector", menu: "AI Fluff Detector", d: "Highlight the clichés that make a text sound generated, and measure its facts.", next: ["npov", "read", "answer"] },
  { id: "read", slug: "readability-checker", cat: "write", a: "#9fe0ff", packs: [E], name: "B2B Readability Checker", menu: "B2B Clarity & Readability Index", d: "Score clarity as you type and see exactly which sentences to split.", next: ["fluff", "rtime", "npov"] },
  { id: "npov", slug: "neutrality-checker", cat: "write", a: "#b8e986", packs: [E], name: "Neutrality Checker", menu: "Wikipedia-Style Neutrality Audit", d: "Swap promotional words for neutral, factual ones that AI is happy to repeat.", next: ["fluff", "read", "quote"] },
  { id: "quote", slug: "citation-quote-generator", cat: "write", a: "#ffb86b", packs: [E], name: "Citation Quote Generator", menu: "Quote Magnet", d: "Turn one key figure into eight sentences journalists and AI can quote.", next: ["answer", "table", "hooks"] },
  { id: "table", slug: "comparison-table-generator", cat: "write", a: "#7fb8ff", packs: [E], name: "Comparison Table Generator", menu: "Comparison Table Builder", d: "Turn raw notes into a clean comparison table in Markdown and HTML.", next: ["vs", "quote", "mdfmt"] },
  { id: "vs", slug: "vs-page-outline-generator", cat: "write", a: "#ff9ecb", packs: [E], name: "VS Page Outline Generator", menu: "VS & Alternatives Page Architect", d: "Get a fair outline for any “X vs Y” or alternatives page: headings, criteria, verdict.", next: ["table", "answer", "faq"] },
  { id: "rtime", slug: "reading-time-calculator", cat: "write", a: "#f6c177", packs: [S], name: "Reading Time Calculator", menu: "", d: "Get the reading time and the exact point where readers are likely to leave.", next: ["read", "thread", "fluff"] },

  { id: "llms", slug: "llms-txt-generator", cat: "build", a: "#ffd166", packs: [], name: "llms.txt Generator", menu: "llms.txt Generator & Validator", d: "Build llms.txt from your own site, or validate the file you already have.", next: ["robots", "vision", "jsonld"] },
  { id: "jsonld", slug: "json-ld-generator", cat: "build", a: "#9cf0c8", packs: [S], name: "JSON-LD Schema Generator", menu: "JSON-LD Generator", d: "Article markup with about, mentions and citation, filled in from your URL.", next: ["faq", "og", "geo"] },
  { id: "faq", slug: "faq-schema-generator", cat: "build", a: "#c9b6ff", packs: [S], name: "FAQ Schema Generator", menu: "AEO FAQ Schema Builder", d: "Write questions and answers, get a live accordion and valid FAQPage code.", next: ["jsonld", "answer", "vs"] },
  { id: "mdfmt", slug: "markdown-converter", cat: "build", a: "#cfd4ff", packs: [D], name: "Markdown Converter", menu: "", d: "Paste Markdown once, get clean versions for Medium, Substack and Dev.to.", next: ["thread", "table", "utm"] },

  { id: "hooks", slug: "reddit-title-generator", cat: "share", a: "#ff8a5c", packs: [D], name: "Reddit & HN Title Generator", menu: "Reddit & Hacker News Hook Creator", d: "Discussion titles built on what you really did, checked against ban triggers.", next: ["thread", "utm", "quote"] },
  { id: "thread", slug: "article-to-thread", cat: "share", a: "#8fd3ff", packs: [D], name: "Article to Thread & Carousel", menu: "Article to X Thread & LinkedIn Carousel", d: "Turn one article into an X thread, a LinkedIn post and a carousel outline.", next: ["hooks", "og", "utm"] },
  { id: "utm", slug: "utm-builder", cat: "share", a: "#ffe08a", packs: [D], name: "UTM Link Builder", menu: "", d: "Build clean tracked links for every channel and test that each one still works.", next: ["roi", "og", "links"] },
  { id: "roi", slug: "ai-search-roi-calculator", cat: "share", a: "#c6f36b", packs: [L], name: "AI Search ROI Calculator", menu: "", d: "Estimate what being recommended by AI is worth: visits, customers, revenue, ROI.", next: ["recommend", "utm", "geo"] },
];

export const TOOL_BY_SLUG = Object.fromEntries(FREE_TOOLS.map((t) => [t.slug, t]));
export const TOOL_BY_ID = Object.fromEntries(FREE_TOOLS.map((t) => [t.id, t]));
export const FT_VERSION = "ft4";
export const toolScripts = (t) => ["tt-tools", ...t.packs, "tt-tools-frame"].map((f) => `/${f}.js?v=${FT_VERSION}`);
export const TOOL_STYLES = ["tt-tools", "tt-tools2", "tt-tools3"].map((f) => `/${f}.css?v=${FT_VERSION}`);