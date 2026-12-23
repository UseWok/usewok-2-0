// Agent readiness: five levels, each unlocked when every scored check of it and of the levels below passes.
// Optional checks are worth fixing but never change the level. Every result is read from the site itself.
// st: pass · fail · partial · na (not checked) · reach: what the result covers ("12 URLs", "Homepage", "All pages", "–")

export const LEVELS = [
  { n: 1, name: "Reachable", lead: "Agents can reach your site.", scored: ["robots_valid", "agents_open"], optional: ["content_signals", "aipref", "wba", "bots_through"] },
  { n: 2, name: "Findable", lead: "Agents can discover every page worth citing.", scored: ["sitemap_valid", "real_404", "nav_nojs", "indexable"], optional: ["link_headers", "llms", "sitemap_dates", "soft404", "canonical"] },
  { n: 3, name: "Readable", lead: "Agents can read and understand every page they cite.", scored: ["org_identity", "jsonld_parses", "render_nojs"],
    optional: ["article_dates", "markdown", "llms_full", "snippets", "main_landmark", "headings", "titles", "lang", "meta_desc", "og", "alt", "link_text", "page_type", "brand_linked"] },
  { n: 4, name: "Operable", lead: "Agents can sign in to your app and call it.", note: "For apps and APIs that agents sign in to or call", scored: [],
    optional: ["api_catalog", "mcp_card", "a2a_card", "skills", "auth_md", "ard", "webmcp", "oauth_discovery", "oauth_resource"] },
  { n: 5, name: "Transactable", lead: "Agents can buy from you on a person's behalf.", note: "For sites that sell, including software plans", scored: [], optional: ["ucp"] },
];

export const CHECK_NAMES = {
  robots_valid: "robots.txt is valid", agents_open: "AI agents aren't blocked", content_signals: "Content Signals", aipref: "AIPREF Content-Usage",
  wba: "Web Bot Auth keys", bots_through: "AI bot requests get through",
  sitemap_valid: "Sitemap is declared and valid", real_404: "Missing pages return 404", nav_nojs: "Navigation works without JavaScript",
  indexable: "Pages allow indexing", link_headers: "Agent-useful Link headers", llms: "llms.txt", sitemap_dates: "Sitemap dates are real",
  soft404: "Pages aren't soft 404s", canonical: "One canonical URL",
  org_identity: "Organization identity", jsonld_parses: "JSON-LD parses", render_nojs: "Content renders without JavaScript",
  article_dates: "Articles carry dates", markdown: "Markdown on request", llms_full: "llms-full.txt", snippets: "Pages allow snippets",
  main_landmark: "Content sits in a main landmark", headings: "Heading hierarchy", titles: "Pages have a title", lang: "Language is declared",
  meta_desc: "Meta description", og: "Open Graph", alt: "Images have alt text", link_text: "Links say where they go",
  page_type: "Page type is declared", brand_linked: "Brand entity is linked",
  api_catalog: "API catalog", mcp_card: "MCP server card", a2a_card: "A2A agent card", skills: "Agent skills index", auth_md: "auth.md",
  ard: "ARD capability manifest", webmcp: "WebMCP tools", oauth_discovery: "OAuth discovery", oauth_resource: "OAuth protected resource",
  ucp: "Universal Commerce Protocol",
};

const urlsOf = (L) => L.slice(0, 20).map((p) => p.url);
// a check run on every crawled page: the pages that fail it
function pages(list, bad) {
  const hit = list.filter(bad);
  return hit.length ? { st: "fail", reach: `${hit.length} ${hit.length === 1 ? "URL" : "URLs"}`, urls: urlsOf(hit) } : { st: "pass", reach: "–" };
}
const site = (ok, scope = "All pages") => (ok ? { st: "pass", reach: "–" } : { st: "fail", reach: scope });

// x: { robots, robotsBody, hasRobots, declared, sitemap: { count, lastmods }, probes, homeRes, home, html, crawl }
export function evaluateReadiness(x) {
  const H = x.html.length ? x.html : [x.home].filter(Boolean);
  const rd = (p) => p.rd || {};
  const P = x.probes || {};
  const crawl = x.crawl || [];
  const live = crawl.filter((b) => b.type === "userQuery" || b.type === "search");
  const stopped = live.filter((b) => b.status === "blocked");
  const lm = x.sitemap.lastmods || [];
  const org = H.some((p) => rd(p).org);
  const anyLd = H.some((p) => rd(p).ld > 0);
  const linkRel = String(x.homeRes?.link || "").toLowerCase();
  const art = H.filter((p) => rd(p).article);

  const R = {
    robots_valid: x.hasRobots && (x.robots.groups.length || x.robots.sitemaps.length) ? { st: "pass", reach: "–" } : { st: "fail", reach: "All pages" },
    agents_open: stopped.length ? { st: "fail", reach: `${stopped.length} ${stopped.length === 1 ? "bot" : "bots"}` } : { st: "pass", reach: "–" },
    content_signals: site(/^\s*content-signal\s*:/im.test(x.robotsBody || "")),
    aipref: site(/^\s*content-usage\s*:/im.test(x.robotsBody || "") || !!x.homeRes?.usage),
    wba: site(P.wba),
    bots_through: crawl.some((b) => b.code) ? { st: "fail", reach: "Homepage" } : { st: "pass", reach: "–" },

    sitemap_valid: x.sitemap.count && x.declared ? { st: "pass", reach: "–" } : x.sitemap.count ? { st: "partial", reach: "All pages" } : { st: "fail", reach: "All pages" },
    real_404: P.notFound == null ? { st: "na", reach: "–" } : site(P.notFound, "All pages"),
    nav_nojs: site((rd(x.home || {}).internal || 0) >= 3, "Homepage"),
    indexable: pages(H, (p) => p.index === "noindex"),
    link_headers: site(/rel="?(api-catalog|describedby|service-desc|service-doc|alternate|llms)/.test(linkRel), "All pages"),
    llms: site(P.llms),
    sitemap_dates: x.sitemap.count ? site(lm.length >= x.sitemap.count / 2 && new Set(lm).size > 1, "All pages") : { st: "na", reach: "–" },
    soft404: pages(H, (p) => rd(p).soft404),
    canonical: pages(H, (p) => p.flags.includes("no_canonical") || p.flags.includes("canonical_other")),

    org_identity: org ? pages(H, (p) => !rd(p).org) : { st: "fail", reach: "All pages" },
    jsonld_parses: anyLd ? pages(H, (p) => rd(p).ldBad || !rd(p).ld) : { st: "fail", reach: "All pages" },
    render_nojs: pages(H, (p) => p.flags.includes("js_only")),
    article_dates: pages(art, (p) => !rd(p).dated),
    markdown: site(P.markdown, "Homepage"),
    llms_full: site(P.llmsFull),
    snippets: pages(H, (p) => rd(p).nosnippet),
    main_landmark: pages(H, (p) => !rd(p).main),
    headings: pages(H, (p) => rd(p).skip || p.flags.includes("no_h1") || p.flags.includes("multi_h1")),
    titles: pages(H, (p) => p.flags.includes("no_title")),
    lang: pages(H, (p) => p.flags.includes("no_lang")),
    meta_desc: pages(H, (p) => p.flags.includes("no_desc")),
    og: pages(H, (p) => !rd(p).og),
    alt: pages(H, (p) => p.flags.includes("img_alt")),
    link_text: pages(H, (p) => rd(p).vague),
    page_type: pages(H, (p) => !rd(p).type),
    brand_linked: site(H.some((p) => rd(p).sameAs), "Homepage"),

    api_catalog: site(P.apiCatalog), mcp_card: site(P.mcp), a2a_card: site(P.a2a), skills: { st: "na", reach: "–" }, auth_md: site(P.authMd),
    ard: { st: "na", reach: "–" }, webmcp: site(H.some((p) => rd(p).webmcp)), oauth_discovery: site(P.oauthAs), oauth_resource: site(P.oauthPr),
    ucp: site(P.ucp),
  };

  // the level: every scored check of a level and of those below passes
  let level = 0;
  for (const L of LEVELS) {
    if (!L.scored.length || !L.scored.every((k) => R[k].st === "pass")) break;
    level = L.n;
  }
  const next = LEVELS.find((L) => L.n === level + 1);
  const progress = next && next.scored.length ? next.scored.filter((k) => R[k].st === "pass").length / next.scored.length : 0;
  const checks = LEVELS.flatMap((L) => [...L.scored.map((k) => ({ k, scored: true })), ...L.optional.map((k) => ({ k, scored: false }))]
    .map((c) => ({ key: c.k, lvl: L.n, scored: c.scored, ...R[c.k] })));
  return { level, progress, checks };
}