// Site-wide wording fixes applied to every saved page as it is served: plans are subscriptions (never one-time),
// the audience is SaaS (no e-commerce or Shopify wording), and the menus describe what UseWok really does.

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// [old title, start of old description, new title, new description]
const MENU = [
  ["Shops", "Find fast-growing shops", "AI Visibility Dashboard", "See how often ChatGPT, Gemini and Perplexity recommend your brand, every day."],
  ["Ads Library", "Discover winning ads", "Prompt Explorer", "Browse the questions buyers ask AI and see which brands get recommended."],
  ["Advertisers", "Find high-spending advertisers", "Competitor Radar", "Find the rivals AI cites instead of you and understand why."],
  ["Meta Ads Library", "Analyze a shop", "Defense Agent", "Watches what AI says about your brand around the clock and reacts to every change."],
  ["Google Ads Library", "Explore your competitors’ Google", "AI Squad", "Researcher, Strategist, Writer and Promoter working for your brand every day."],
  ["TikTok Ads Library", "Explore your competitors’ TikTok", "Content Strategist", "A publishing calendar built from the questions you can win."],
  ["Shop Analytics", "Get a complete view of any shop", "Brand Insights", "Sentiment, strengths and share of voice across every AI assistant."],
  ["Similar Shops", "Find shops like yours", "Article Writer", "Answer-first articles written to rank on Google and get cited by AI."],
  ["Email Library", "Browse winning emails", "Brand Mentions", "Your brand placed in the roundups and communities AI learns from."],
  ["Shop Emails", "Explore a shop’s email", "Backlinks", "Quality links from trusted sites that build authority for search and AI."],
  ["Folders", "Save ads, emails, and shops", "Folders", "Save prompts, articles and competitors into folders built your way."],
  ["Brandtracker", "Track shops in real time", "Brand Tracker", "Track your brand and your competitors across every AI answer."],
  ["MCP", "Connect Claude, ChatGPT, and more to UseWok to pull", "MCP", "Connect Claude, ChatGPT and more to UseWok to pull prompts, mentions and reports."],
  ["For Dropshipper", "Find search answers", "For SaaS Founders", "Get recommended by AI before buyers compare you."],
  ["For Freelance", "Find high-potential ecommerce", "For Agencies", "Deliver AI visibility to every client from one place."],
  ["For Media Buyers", "Run smarter ads", "For Growth Teams", "Turn AI answers into a steady source of qualified leads."],
  ["For DTC Owner", "Track competitors. Spot trends", "For Marketing Leads", "Track your share of voice in AI and report it in minutes."],
  ["For Creative Strategists", "Running ad campaigns means", "For Content Teams", "Publish answer-first content that search engines and AI cite."],
  ["Shopify Store Traffic Checker", "Check how much traffic any Shopify", "LLM Vision Simulator", "See your page exactly as ChatGPT, Claude and Perplexity read it."],
  ["Winning Native Ads Finder", "Find the native ads scaling", "AI Crawler Firewall Scanner", "Check whether GPTBot, ClaudeBot and PerplexityBot can reach your site."],
  ["Ecommerce Competitor Analysis", "Analyze any ecommerce store", "llms.txt Generator & Validator", "Create and validate the llms.txt file that guides AI through your site."],
  ["Competitor Ads Finder", "Find any ecommerce store", "AI Answer Block Simulator", "See whether your opening paragraph is the answer AI assistants quote."],
  ["Winning Product Finder", "Discover ten winning products", "JSON-LD Generator", "Generate TechArticle and mentions structured data search and AI understand."],
  ["ROAS Break Even Calculator", "Calculate your ROAS", "AEO FAQ Schema Builder", "Build an FAQ accordion with valid FAQPage schema in seconds."],
  ["Free UseWok Chrome Extension", "Get an edge on all of your competitors", "Quote Magnet", "Turn your key facts into short citation anchors AI loves to quote."],
  ["Shopify Subscription Calculator", "Compare Shopify subscription", "OpenGraph & Unfurl Previewer", "Preview how your link looks on Slack, LinkedIn, X and in AI chats."],
  ["Free Hook Generator", "Generate high-converting hooks", "VS & Alternatives Page Architect", "Plan comparison and alternatives pages that win high-intent AI answers."],
  ["Shopify Apps Detector", "Discover which Shopify apps", "Comparison Table Builder", "Build comparison tables in the format Perplexity and ChatGPT cite."],
  ["Shopify Theme Detector", "Instantly identify the Shopify theme", "AI Fluff Detector", "Spot filler sentences and measure the information gain of your article."],
  ["Shopify Product Exporter", "Extract and export complete product", "Wikipedia-Style Neutrality Audit", "Find promotional wording that stops AI from trusting your page."],
  ["ROI Calculator", "Calculate your return on investment", "Reddit & Hacker News Hook Creator", "Write openings that start real discussions on Reddit and Hacker News."],
  ["Customer Lifetime Value Calculator", "Estimate the total value a customer", "Article to X Thread & LinkedIn Carousel", "Turn any article into a ready-to-post X thread and LinkedIn carousel."],
  ["Ecom Profit Calculator", "Calculate your ecommerce profit", "Link Attribute Checker", "See which links pass authority and which are nofollow, sponsored or UGC."],
  ["Profit Margin Calculator", "Calculate profit margins for e-commerce", "B2B Clarity & Readability Index", "Score how clear and skimmable your B2B copy is for buyers and AI."],
];

const SUBSCRIPTION = "Every plan is a subscription billed monthly, quarterly (-15%) or yearly (-30%). Cancel anytime.";

const RULES = [
  [/Trusted by the biggest DTC brands/g, "Trusted by the biggest SaaS brands"],
  [/From \$89, one-time\./g, "From $89 per month."],
  [/Purchases are one-time and do not renew\.[^"<]*/g, SUBSCRIPTION],
  [/Each plan is a one-time purchase and does not renew\.[^<]*/g, SUBSCRIPTION],
  [/Starter, Professional and Business are one-time plans for 30 days, 90 days, or one year\./g, `Starter, Pro and Business are subscriptions billed monthly, quarterly (-15%) or yearly (-30%).`],
  [/The Starter plan is a one-time purchase\. It does not renew, and the quota matrix stays with the plan you buy\./g, "The Starter plan is a monthly subscription you can cancel anytime, and its quotas reset every month."],
  [/Does a plan renew itself\?/g, "Can I cancel anytime?"],
  [/No\. Each plan is a one-time purchase for 30 days, 90 days, or one year\. It does not renew\./g, "Yes. Plans are subscriptions billed monthly, quarterly or yearly. Cancel anytime from your billing settings and keep access until the end of the paid period."],
  [/UseWok packs for SaaS/g, "UseWok plans for SaaS"],
  [/One-time payment, no renewal\./g, "Monthly, quarterly or yearly subscription. Cancel anytime."],
  [/Number of result pages available per month to explore one-time email campaigns\.[^<]*/g, ""],
  [/purchases a one-time pack using/g, "subscribes using"],
  [/one-time pack purchases/g, "subscriptions"],
  [/one-time pack purchase/g, "subscription"],
  [/one-time pack sale/g, "subscription"],
  [/Earn on every pack/g, "Earn on every subscription"],
  [/AI agent credits?/g, "AI usage"],
  [/Find the shops that sell and read their strategy\./g, "Make AI your next source of customers"],
  [/See the whole market before anyone else does\./g, "Get shortlisted before buyers talk to sales"],
  [/Scale past your competitors, as a team\./g, "Turn AI discovery into qualified leads"],
  [/I follow 12 competing shops and I have to open one tab per shop to compare their ads\./g, "I track 12 competitors and have to ask each AI assistant one by one to see who it recommends."],
  [/>For Dropshippers</g, ">For SaaS Founders<"],
  [/>For Freelancers</g, ">For Agencies<"],
  [/>For DTC Owners</g, ">For Marketing Leads<"],
  [/Traffic, growth, creation date, Shopify theme, and more/g, "Prompts, mentions, competitors and more"],
];

for (const [ot, od, nt, nd] of MENU) {
  RULES.push([new RegExp(">" + esc(ot) + "<", "g"), ">" + nt + "<"]);
  RULES.push([new RegExp('alt="' + esc(ot) + '"', "g"), 'alt="' + nt + '"']);
  RULES.push([new RegExp(esc(od) + "[^<\"]*", "g"), nd]);
}

export function rewriteSiteCopy(html) {
  for (const [re, to] of RULES) html = html.replace(re, () => to);
  return html;
}