// The five agents, the shared memory and the capabilities of the AI team: who they are and what they do. The figures,
// the current work and the statuses come from the workspace (src/lib/team.server.js).
export const AGENTS = [
  {
    key: "aura", name: "Aura", role: "Growth Strategist", glyph: "strategy", chat: "strategy",
    summary: "Sets the growth strategy and coordinates the other four agents.",
    knows: "Business goals, audience, positioning and every result the team has measured.",
    responsibilities: ["Define the business priorities", "Choose the customer segments to focus on", "Select the opportunities worth pursuing", "Coordinate the four other agents", "Decide which contents to create or refresh", "Plan the campaigns", "Re-assess the strategy against the results", "Drop initiatives that are not relevant enough"],
    ask: ["Why did you choose these priorities?", "What changed this week?", "What are you planning next?", "Which segment should we focus on?"],
    askLine: "Ask Aura anything about your strategy.", thinking: "Weighing your priorities",
  },
  {
    key: "atlas", name: "Atlas", role: "Research & AI Visibility", glyph: "research", chat: "research",
    summary: "Studies the market, the competitors and how AI assistants talk about you.",
    knows: "Competitors, positioning, product documentation and audience.",
    responsibilities: ["Analyse the competitors", "Monitor the buyers' questions", "Find search opportunities", "Track presence in AI assistants", "Review the cited sources", "Spot competitive gaps", "Detect inaccurate descriptions of the company", "Flag information that is out of date"],
    ask: ["Why is my competitor appearing more often?", "Why did you choose this topic?", "What changed this week?", "What are you planning next?"],
    askLine: "Ask Atlas anything about your market.", thinking: "Comparing what AI assistants say",
  },
  {
    key: "nova", name: "Nova", role: "Content Creator", glyph: "writer", chat: "writer",
    summary: "Creates and improves the company's contents.",
    knows: "Brand voice, products, existing contents and the guidelines to respect.",
    responsibilities: ["Write articles", "Refresh existing contents", "Produce guides", "Write useful comparisons", "Improve product pages", "Write integration and use-case pages", "Enrich the FAQs", "Prepare social posts", "Respect the company's positioning and editorial tone"],
    ask: ["What are you writing right now?", "Why did you pick this topic?", "Which content performs best?", "What will you refresh next?"],
    askLine: "Ask Nova anything about your content.", thinking: "Going through your contents",
  },
  {
    key: "orbit", name: "Orbit", role: "Technical SEO", glyph: "techseo", chat: "techseo",
    summary: "Watches over the website's technical health and keeps improving it.",
    knows: "Site structure, audits, indexing and the pages that changed.",
    responsibilities: ["Detect broken links", "Fix internal links", "Optimise internal linking", "Improve metadata", "Check that pages are reachable", "Find indexing problems", "Work on compatible structured data", "Verify every change made"],
    ask: ["Is my site healthy?", "What did you fix this week?", "Can AI crawlers read my pages?", "What should be fixed first?"],
    askLine: "Ask Orbit anything about your website.", thinking: "Checking the latest audit",
  },
  {
    key: "pulse", name: "Pulse", role: "Distribution & Authority", glyph: "promoter", chat: "promoter",
    summary: "Distributes the contents and grows the company's presence outside its site.",
    knows: "Connected networks, published contents and the sites that mention you.",
    responsibilities: ["Publish on the connected social networks", "Adapt contents to each platform", "Reuse the contents that perform", "Monitor brand mentions", "Find editorial opportunities", "Look for lost links", "Find relevant partners", "Build resources worth citing"],
    ask: ["Where should we publish next?", "Which post worked best?", "Who mentioned us recently?", "What is your next campaign?"],
    askLine: "Ask Pulse anything about your distribution.", thinking: "Looking at your channels",
  },
];
export const AGENT = Object.fromEntries(AGENTS.map((a) => [a.key, a]));

// Each memory: who relies on it, what it changes in their work, and sentence starters that make it quick to fill in.
export const KNOWLEDGE = [
  { key: "company", label: "Company", icon: "Building2", hint: "Identity, history and goals of the company", uses: ["aura", "nova", "pulse"],
    why: "Aura anchors every priority on your goals.", starters: ["We exist to ", "This year our main goal is ", "We started because "] },
  { key: "products", label: "Products", icon: "Package", hint: "Products, features and value propositions", uses: ["nova", "aura", "atlas"],
    why: "Nova describes your offer exactly as you would.", starters: ["Our flagship product ", "The feature customers love most is ", "What we do not offer is "] },
  { key: "audience", label: "Audience", icon: "Users", hint: "Ideal customers, needs and use cases", uses: ["aura", "nova", "pulse"],
    why: "Every content is written for the buyers who matter.", starters: ["Our ideal customers are ", "They come to us when ", "Before buying they usually ask "] },
  { key: "positioning", label: "Positioning", icon: "Target", hint: "Selling points and differentiation", uses: ["aura", "atlas", "nova"],
    why: "AI assistants learn the one reason to pick you.", starters: ["We are the only ones who ", "Customers choose us over others because ", "In one sentence, we are "] },
  { key: "competitors", label: "Competitors", icon: "Swords", hint: "Main competitors and how they position", uses: ["atlas", "aura"],
    why: "Atlas watches the right rivals and their gaps.", starters: ["Our main competitor is ", "They win when ", "We beat them on "] },
  { key: "voice", label: "Brand voice", icon: "MessageCircle", hint: "Editorial tone and communication principles", uses: ["nova", "pulse"],
    why: "Every article and post sounds like you.", starters: ["Our tone is ", "We never say ", "We always address readers as "] },
  { key: "content", label: "Content", icon: "FileText", hint: "Existing contents, topics and productions", uses: ["nova", "orbit"],
    why: "Nova builds on what exists instead of repeating it.", starters: ["Our best performing page is ", "Topics we already cover well: ", "We want more content about "] },
  { key: "performance", label: "Performance", icon: "TrendingUp", hint: "Traffic, conversions and results history", uses: ["aura", "atlas"],
    why: "Aura bets on what already converts for you.", starters: ["Most of our customers find us through ", "Our best converting page is ", "Last quarter we grew "] },
  { key: "guidelines", label: "Guidelines", icon: "ShieldCheck", hint: "Rules, restrictions and claims to avoid", uses: ["nova", "pulse", "orbit"],
    why: "Nothing published ever crosses your red lines.", starters: ["Never claim ", "Always mention ", "Legal requires us to "] },
  { key: "pricing", label: "Pricing", icon: "Tag", hint: "Validated prices", uses: ["nova", "atlas"],
    why: "AI answers quote your real prices, not guesses.", starters: ["Our plans start at ", "The most popular plan is ", "Every plan includes "] },
  { key: "integrations", label: "Integrations", icon: "Plug", hint: "Integrations available", uses: ["nova", "orbit"],
    why: "Your integrations show up in buyers' comparisons.", starters: ["We integrate natively with ", "The most used integration is ", "Coming soon: "] },
];
export const KNOWLEDGE_KEYS = KNOWLEDGE.map((k) => k.key);

export const CAPS = [
  { key: "research", label: "Market research", agents: ["atlas"], detail: "Read public pages, AI answers and search data about your market and competitors. Read-only: nothing is published." },
  { key: "monitoring", label: "AI visibility monitoring", agents: ["atlas"], detail: "Ask your buyers' questions to the AI assistants every day and record how they answer about you." },
  { key: "articles", label: "Article publication", agents: ["nova", "pulse"], detail: "Publish articles to your connected blog or CMS. With human review on, every article waits for approval first." },
  { key: "website", label: "Website improvements", agents: ["nova", "orbit"], detail: "Update existing pages and articles through your connected CMS." },
  { key: "technical", label: "Technical corrections", agents: ["orbit"], detail: "Fix links, metadata and structured data. Limited to what your CMS connection allows; server settings stay untouched." },
  { key: "social", label: "Social publishing", agents: ["pulse"], detail: "Publish posts on the social networks you connected, adapted to each platform." },
];
export const CAP_KEYS = CAPS.map((c) => c.key);