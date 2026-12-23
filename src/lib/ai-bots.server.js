// The 54 AI crawlers checked on every audit, with their type and platform, and how robots.txt treats each one.
// userQuery: fetches a page because a person asked an assistant · training: collects pages for model training ·
// search: builds the index an assistant answers from · other: everything else.
const L = (f) => `/assets/usewok/bots/${f}.png`;
const OAI = L("chatgpt-user"), ANT = L("claude-user"), PPX = L("perplexity-user"), GOO = L("gemini-deep-research"), META = L("meta-externalfetcher"),
  AMZ = L("novaact"), APL = L("applebot-extended"), GRK = L("grokbot"), EXA = L("exauser"), PAR = L("shap-user"), WBZ = L("omgili");

export const AI_BOTS = [
  ["ChatGPT-User", "userQuery", "ChatGPT · OpenAI", OAI], ["Claude-User", "userQuery", "Claude · Anthropic", ANT],
  ["Perplexity-User", "userQuery", "Perplexity", PPX], ["Manus-User", "userQuery", "Manus · Butterfly Effect", L("manus-user")],
  ["GoogleAgent-Mariner", "userQuery", "Google", L("googleagent-mariner")], ["NovaAct", "userQuery", "Amazon", AMZ],
  ["Gemini-Deep-Research", "userQuery", "Google", GOO], ["MistralAI-User", "userQuery", "Mistral", L("mistralai-user")],
  ["DuckAssistBot", "userQuery", "DuckDuckGo", L("duckassistbot")], ["quillbot.com", "userQuery", "QuillBot", L("quillbot-com")],
  ["meta-externalfetcher", "userQuery", "Meta", META], ["Claude-Code", "userQuery", "Anthropic", ANT],
  ["ExaUser", "userQuery", "Exa", EXA], ["Shap-User", "userQuery", "Parallel", PAR],
  ["GPTBot", "training", "ChatGPT · OpenAI", OAI], ["ClaudeBot", "training", "Claude · Anthropic", ANT],
  ["anthropic-ai", "training", "Claude · Anthropic", ANT], ["Google-Extended", "training", "Gemini · Google", GOO],
  ["Meta-ExternalAgent", "training", "Meta", META], ["Applebot-Extended", "training", "Apple", APL],
  ["Amazonbot", "training", "Amazon", AMZ], ["Bytespider", "training", "ByteDance", L("bytespider")],
  ["CCBot", "training", "Common Crawl", L("ccbot")], ["Ai2Bot", "training", "Allen Institute", L("ai2bot")],
  ["Ai2Bot-Dolma", "training", "Allen Institute", L("ai2bot")], ["cohere-ai", "training", "Cohere", L("cohere-ai")],
  ["cohere-training-data-crawler", "training", "Cohere", L("cohere-ai")], ["DeepSeekBot", "training", "DeepSeek", L("deepseekbot")],
  ["PanguBot", "training", "PanGu · Huawei", L("pangubot")], ["Webzio-Extended", "training", "Webz.io", L("webzio-extended")],
  ["FirecrawlAgent", "training", "Firecrawl", L("firecrawlagent")], ["Diffbot", "training", "Diffbot", L("diffbot")],
  ["Brightbot", "training", "Bright Data", L("brightbot")], ["FacebookBot", "training", "Meta", META],
  ["omgili", "training", "Webz.io", WBZ], ["Timpibot", "training", "Timpi", L("timpibot")], ["GrokBot", "training", "Grok · xAI", GRK],
  ["OAI-SearchBot", "search", "ChatGPT · OpenAI", OAI], ["Claude-SearchBot", "search", "Claude · Anthropic", ANT],
  ["PerplexityBot", "search", "Perplexity", PPX], ["Amzn-SearchBot", "search", "Amazon", AMZ],
  ["AzureAI-SearchBot", "search", "Microsoft", L("azureai-searchbot")], ["Google-CloudVertexBot", "search", "Google", GOO],
  ["meta-webindexer", "search", "Meta", META], ["Applebot", "search", "Apple", APL], ["Grok-DeepSearch", "search", "Grok · xAI", GRK],
  ["xAI-Grok", "search", "Grok · xAI", GRK], ["ExaSearchBot", "search", "Exa", EXA], ["ShapBot", "search", "Parallel", PAR],
  ["MyCentralAIScraperBot", "other", "Unknown", L("mycentralaiscraperbot")], ["Google-Agent", "other", "Google", GOO],
  ["omgilibot", "other", "Webz.io", WBZ], ["Claude-Web", "other", "Claude · Anthropic", ANT], ["YouBot", "other", "You.com", L("youbot")],
].map(([ua, type, platform, logo]) => ({ ua, type, platform, logo }));

// which user agents the live server test stands for (the request is sent with that crawler's real user agent)
const LIVE = { "ChatGPT-User": "gptbot", "OAI-SearchBot": "gptbot", GPTBot: "gptbot", ClaudeBot: "claudebot", "Claude-User": "claudebot",
  "Claude-SearchBot": "claudebot", PerplexityBot: "perplexitybot", "Perplexity-User": "perplexitybot" };

// Allowed: no rule closes any path · Partial: some paths are closed · Blocked: the whole site is closed, or the server
// refuses the crawler. `global`: the crawler has no group of its own and follows the * rules. `rules`: what applies to it.
export function crawlability(robots, refused = {}) {
  return AI_BOTS.map((b) => {
    const a = b.ua.toLowerCase();
    const own = robots.groups.find((g) => g.agents.includes(a));
    const g = own || robots.groups.find((x) => x.agents.includes("*"));
    const rules = g ? g.rules : [];
    const closed = rules.filter((r) => !r.allow && r.path);
    const all = closed.some((r) => r.path === "/" || r.path === "/*") && !rules.some((r) => r.allow && (r.path === "/" || r.path === "/*"));
    const code = refused[LIVE[b.ua]] || null;
    const status = all || code ? "blocked" : closed.length ? "partial" : "allowed";
    return { ...b, status, global: !own, code, group: own ? b.ua : g ? "*" : null, rules: rules.slice(0, 24).map((r) => `${r.allow ? "Allow" : "Disallow"}: ${r.path}`) };
  });
}