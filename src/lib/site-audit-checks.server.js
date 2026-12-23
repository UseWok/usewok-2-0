// What the technical SEO audit looks at: the AI crawlers, the robots.txt rules, and the checks run on every page.
// Every finding is a fact read from the site itself; nothing here is a recommendation.

// AI crawlers, in the order they are shown. `search` crawlers fetch pages to answer a question live:
// a page closed to them cannot be cited. `live` names the user agent tested against the server itself.
export const BOTS = [
  { ua: "OAI-SearchBot", owner: "OpenAI", use: "ChatGPT search", logo: "/models/chatgpt.png", search: true, live: "gptbot" },
  { ua: "ChatGPT-User", owner: "OpenAI", use: "ChatGPT browsing", logo: "/models/chatgpt.png", search: true, live: "gptbot" },
  { ua: "GPTBot", owner: "OpenAI", use: "Model training", logo: "/models/chatgpt.png", live: "gptbot" },
  { ua: "PerplexityBot", owner: "Perplexity", use: "Perplexity answers", logo: "/models/perplexity.png", search: true, live: "perplexitybot" },
  { ua: "Claude-SearchBot", owner: "Anthropic", use: "Claude search", logo: "/models/claude.png", search: true, live: "claudebot" },
  { ua: "ClaudeBot", owner: "Anthropic", use: "Model training", logo: "/models/claude.png", live: "claudebot" },
  { ua: "Googlebot", owner: "Google", use: "AI Overviews", logo: "/models/google.png", search: true },
  { ua: "Google-Extended", owner: "Google", use: "Gemini", logo: "/models/gemini.png" },
  { ua: "Bingbot", owner: "Microsoft", use: "Copilot", logo: "/models/copilot.svg", search: true },
  { ua: "Applebot-Extended", owner: "Apple", use: "Apple Intelligence", logo: "/api/logo?domain=apple.com" },
];
export const SEARCH_BOTS = BOTS.filter((b) => b.search).map((b) => b.ua);

// sev: error, warning or notice · ai/seo: which score the check counts in · owner: the agent that takes it on
// scope: page (counted per crawled page), site (once), bots (share of AI crawlers)
export const CHECKS = {
  home_down: { sev: "error", seo: 1, ai: 1, scope: "site", owner: "techseo", name: "Home page unavailable", text: () => "The home page answers with an error" },
  no_https: { sev: "error", seo: 1, ai: 1, scope: "site", owner: "techseo", name: "Site served without HTTPS", text: () => "The site is served without HTTPS" },
  bot_blocked: { sev: "error", ai: 1, scope: "bots", owner: "visibility", name: "AI crawlers disallowed", text: (n) => `${n} AI ${n === 1 ? "crawler is" : "crawlers are"} disallowed by robots.txt` },
  bot_refused: { sev: "error", ai: 1, scope: "bots", owner: "visibility", name: "AI crawlers refused by the server", text: (n) => `${n} AI ${n === 1 ? "crawler is" : "crawlers are"} refused by the server` },
  http_error: { sev: "error", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "Pages answering with an error", text: (n) => `${n} ${pg(n)} answer with an error` },
  blocked_ai: { sev: "error", ai: 1, scope: "page", owner: "visibility", name: "Pages closed to AI search", text: (n) => `${n} ${pg(n)} closed to AI search crawlers` , verb: true },
  js_only: { sev: "error", ai: 1, scope: "page", owner: "techseo", name: "Pages empty without JavaScript", text: (n) => `${n} ${pg(n)} show no text without JavaScript, which AI crawlers do not run` },
  no_title: { sev: "error", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "Pages without a title", text: (n) => `${n} ${pg(n)} have no title` },
  noindex: { sev: "warning", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "Pages excluded from search", text: (n) => `${n} ${pg(n)} excluded from search by a noindex rule`, verb: true },
  no_sitemap: { sev: "warning", seo: 1, ai: 1, scope: "site", owner: "techseo", name: "No XML sitemap", text: () => "No XML sitemap was found" },
  slow: { sev: "warning", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "Slow pages", text: (n) => `${n} ${pg(n)} take more than 2 seconds to respond` },
  no_h1: { sev: "warning", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "Pages without an H1", text: (n) => `${n} ${pg(n)} have no H1 heading` },
  no_schema: { sev: "warning", ai: 1, scope: "page", owner: "techseo", name: "Pages without structured data", text: (n) => `${n} ${pg(n)} carry no structured data` },
  thin: { sev: "warning", seo: 1, ai: 1, scope: "page", owner: "writer", name: "Pages under 250 words", text: (n) => `${n} ${pg(n)} hold fewer than 250 words` },
  no_desc: { sev: "warning", seo: 1, scope: "page", owner: "techseo", name: "Pages without a meta description", text: (n) => `${n} ${pg(n)} have no meta description` },
  dup_title: { sev: "warning", seo: 1, scope: "page", owner: "techseo", name: "Duplicate titles", text: (n) => `${n} ${pg(n)} share their title with another page` },
  canonical_other: { sev: "warning", seo: 1, scope: "page", owner: "techseo", name: "Canonical pointing elsewhere", text: (n) => `${n} ${pg(n)} declare another address as canonical` },
  no_viewport: { sev: "warning", seo: 1, scope: "page", owner: "techseo", name: "Pages not set for mobile", text: (n) => `${n} ${pg(n)} have no mobile viewport` },
  no_llms: { sev: "notice", ai: 1, scope: "site", owner: "visibility", name: "No llms.txt file", text: () => "No llms.txt file is published" },
  no_robots: { sev: "notice", seo: 1, ai: 1, scope: "site", owner: "techseo", name: "No robots.txt file", text: () => "No robots.txt file is published" },
  img_alt: { sev: "notice", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "Images without alt text", text: (n) => `${n} ${pg(n)} contain images without alt text` },
  dup_desc: { sev: "notice", seo: 1, scope: "page", owner: "techseo", name: "Duplicate meta descriptions", text: (n) => `${n} ${pg(n)} share their meta description` },
  long_title: { sev: "notice", seo: 1, scope: "page", owner: "techseo", name: "Titles over 65 characters", text: (n) => `${n} ${pg(n)} have a title over 65 characters` },
  multi_h1: { sev: "notice", seo: 1, scope: "page", owner: "techseo", name: "Several H1 headings", text: (n) => `${n} ${pg(n)} have more than one H1 heading` },
  no_canonical: { sev: "notice", seo: 1, scope: "page", owner: "techseo", name: "No canonical address", text: (n) => `${n} ${pg(n)} declare no canonical address` },
  no_lang: { sev: "notice", seo: 1, ai: 1, scope: "page", owner: "techseo", name: "No language declared", text: (n) => `${n} ${pg(n)} declare no language` },
  redirect: { sev: "notice", seo: 1, scope: "page", owner: "techseo", name: "Redirected addresses", text: (n) => `${n} linked ${n === 1 ? "address redirects" : "addresses redirect"} to another page` },
};
function pg(n) {
  return n === 1 ? "page" : "pages";
}
// "12 pages are closed…": the checks written with a verb read "are"/"is"
for (const c of Object.values(CHECKS)) {
  if (!c.verb) continue;
  const t = c.text;
  c.text = (n) => t(n).replace(/^(\d+ pages?) /, (_, a) => `${a} ${n === 1 ? "is" : "are"} `);
}

// ---------- robots.txt ----------
export function parseRobots(txt) {
  const groups = [], sitemaps = [];
  let cur = null, agentLine = false;
  for (const raw of String(txt || "").split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "user-agent") {
      if (!cur || !agentLine) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(v.toLowerCase());
      agentLine = true;
      continue;
    }
    agentLine = false;
    if (k === "sitemap") sitemaps.push(v);
    else if (cur && (k === "allow" || k === "disallow")) cur.rules.push({ allow: k === "allow", path: v });
  }
  return { groups, sitemaps };
}
function ruleRe(path) {
  const esc = path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$");
  return new RegExp("^" + esc);
}
// the group of the crawler itself, or the * group; the longest matching rule wins, Allow on a tie
export function robotsAllows(robots, agent, path) {
  const a = agent.toLowerCase();
  const g = robots.groups.find((x) => x.agents.includes(a)) || robots.groups.find((x) => x.agents.includes("*"));
  if (!g) return true;
  let best = null;
  for (const r of g.rules) {
    if (!r.path || !ruleRe(r.path).test(path)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return !best || best.allow;
}

// ---------- one page ----------
const ent = (s) => String(s || "")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/\s+/g, " ").trim();
function metaContent(html, name) {
  const tag = html.match(new RegExp(`<meta[^>]+(?:name|property)=["']?${name}["']?[^>]*>`, "i"))?.[0] || "";
  return ent(tag.match(/content=["']([^"']*)["']/i)?.[1]);
}
export function norm(u) {
  try {
    const x = new URL(u);
    return (x.protocol + "//" + x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/+$/, "") + x.search).toLowerCase();
  } catch {
    return "";
  }
}

export function analysePage(r, requested, robots) {
  const out = { url: r.ok ? r.url : requested, status: r.ok ? r.status : 0, ms: r.ms ?? null, flags: [] };
  if (!r.ok || r.status >= 400) {
    out.flags.push("http_error");
    return out;
  }
  if (norm(r.url) !== norm(requested)) out.flags.push("redirect");
  const html = r.body || "";
  if (!/html/i.test(r.type) && !/<html|<body/i.test(html.slice(0, 4000))) {
    out.skip = true;
    return out;
  }
  out.html = true;
  const title = ent(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
  const desc = metaContent(html, "description");
  const h1 = (html.match(/<h1[\s>]/gi) || []).length;
  const canonTag = html.match(/<link[^>]+rel=["']?canonical["']?[^>]*>/i)?.[0] || "";
  const canon = canonTag.match(/href=["']?([^"'\s>]+)/i)?.[1];
  const rob = (metaContent(html, "robots") + " " + metaContent(html, "googlebot") + " " + (r.robots || "")).toLowerCase();
  const text = html.replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
  const words = (ent(text).match(/\S+/g) || []).length;
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter((t) => !/\balt\s*=/i.test(t)).length;
  const path = new URL(r.url).pathname || "/";
  const closedTo = SEARCH_BOTS.filter((b) => !robotsAllows(robots, b, path));

  out.title = title.slice(0, 120);
  out.words = words;
  out.titleLen = title.length;
  out.desc = desc.slice(0, 160);
  out.noAlt = noAlt;
  out.ai = closedTo.length ? "robots" : /noindex|\bnone\b/.test(rob) ? "noindex" : /nosnippet/.test(rob) ? "nosnippet" : "open";
  if (closedTo.length) out.closedTo = closedTo;
  out.index = /noindex|\bnone\b/.test(rob) ? "noindex" : "indexable";

  const f = out.flags;
  if (out.ai === "robots" || out.ai === "nosnippet") f.push("blocked_ai");
  if (out.index === "noindex") f.push("noindex");
  const shell = words < 50 && /<script\b/i.test(html) && /id=["']?(root|app|__next|__nuxt|svelte)["'\s>]/i.test(html);
  if (shell) f.push("js_only");
  else if (words < 250) f.push("thin");
  if (!title) f.push("no_title");
  else if (title.length > 65) f.push("long_title");
  if (!desc) f.push("no_desc");
  if (!h1) f.push("no_h1");
  else if (h1 > 1) f.push("multi_h1");
  if (!canon) f.push("no_canonical");
  else {
    try {
      if (norm(new URL(ent(canon), r.url).href) !== norm(r.url)) f.push("canonical_other");
    } catch {
      /* unreadable canonical: counted as none */
      f.push("no_canonical");
    }
  }
  if (!/<script[^>]+application\/ld\+json/i.test(html)) f.push("no_schema");
  if (noAlt) f.push("img_alt");
  if (!/<html[^>]*\blang=["']?[a-z]/i.test(html)) f.push("no_lang");
  if (!/<meta[^>]+name=["']?viewport/i.test(html)) f.push("no_viewport");
  if (r.ms > 2000) f.push("slow");
  out.links = [...html.matchAll(/<a\b[^>]*\bhref=["']?([^"'\s>#]+)/gi)].map((m) => ent(m[1]));
  out.rd = readable(html, r, title, rob, out.links);
  return out;
}

// what agent readiness reads on a page: structured data, landmarks, headings, link wording, snippets
const ORG = /^(Organization|Corporation|LocalBusiness|OnlineBusiness|OnlineStore|NGO|EducationalOrganization|Store|Brand)$/;
const PAGE_TYPES = /^(WebPage|AboutPage|ContactPage|FAQPage|CollectionPage|ItemPage|ProfilePage|SearchResultsPage|QAPage|Article|BlogPosting|NewsArticle|TechArticle|Product|SoftwareApplication|WebApplication|Service|Course|Event|Recipe|HowTo)$/;
function readable(html, r, title, rob, links) {
  const items = [];
  let ld = 0, ldBad = false;
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    ld++;
    try {
      const v = JSON.parse(m[1].trim());
      const walk = (o) => {
        if (Array.isArray(o)) return o.forEach(walk);
        if (!o || typeof o !== "object") return;
        items.push(o);
        if (o["@graph"]) walk(o["@graph"]);
      };
      walk(v);
    } catch {
      ldBad = true;
    }
  }
  const types = items.flatMap((o) => [].concat(o["@type"] || []).map(String));
  const isOrg = (o) => o && typeof o === "object" && [].concat(o["@type"] || []).some((t) => ORG.test(String(t)));
  const orgItem = items.find((o) => isOrg(o) && o.name);
  // a page also carries the identity when it points to the organization (publisher, provider, author, brand)
  const orgRef = items.some((o) => ["publisher", "provider", "author", "brand", "creator", "isPartOf"].some((k) =>
    [].concat(o[k] || []).some((v) => isOrg(v) || (v && typeof v === "object" && /organi[sz]ation|#org/i.test(String(v["@id"] || ""))))));
  const ogType = metaContent(html, "og:type");
  const host = new URL(r.url).hostname.replace(/^www\./, "");
  const internal = links.filter((h) => { try { return new URL(h, r.url).hostname.replace(/^www\./, "") === host; } catch { return false; } }).length;
  const order = [...html.matchAll(/<h([1-6])[\s>]/gi)].map((m) => Number(m[1]));
  const skip = order.some((n, i) => i > 0 && n - order[i - 1] > 1);
  const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  const vague = anchors.some((m) => {
    if (/aria-label=|title=/i.test(m[1])) return false;
    const inner = m[2], t = ent(inner.replace(/<[^>]+>/g, " ")).toLowerCase();
    if (!t) return !/<img[^>]+alt=["'][^"']+/i.test(inner) && !/<svg[\s\S]*<title/i.test(inner);
    return /^(click here|here|read more|learn more|more|link|this)$/.test(t);
  });
  const article = types.some((t) => /^(Article|BlogPosting|NewsArticle|TechArticle)$/.test(t)) || ogType === "article";
  return {
    ld, ldBad, org: !!orgItem || orgRef, sameAs: !!(orgItem && [].concat(orgItem.sameAs || []).length),
    type: types.some((t) => PAGE_TYPES.test(t)) || !!ogType, og: !!metaContent(html, "og:title"),
    main: /<main[\s>]|role=["']?main\b/i.test(html), skip, vague, internal,
    nosnippet: /nosnippet|max-snippet\s*:\s*0\b/.test(rob),
    soft404: /\b(404|not found|page (?:does not|doesn['’]t) exist|page introuvable)\b/i.test(title),
    article, dated: items.some((o) => o.datePublished) || !!metaContent(html, "article:published_time"),
    webmcp: /navigator\.modelContext|registerTool\s*\(/.test(html),
  };
}