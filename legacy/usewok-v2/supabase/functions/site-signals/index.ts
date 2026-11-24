// Public Get started check: cheap, deterministic, measured signals only.
// No AI calls, no invented numbers. Independent from visibility-scan.
import { fetchPublic, textOf } from "../_shared/public-fetch.ts";
import { claimPublicUse } from "../_shared/public-caps.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const TIMEOUT = 3500;
const SOCIAL: Record<string, string> = {
  "linkedin.com": "LinkedIn", "x.com": "X", "twitter.com": "X", "youtube.com": "YouTube",
  "github.com": "GitHub", "facebook.com": "Facebook", "instagram.com": "Instagram", "tiktok.com": "TikTok",
};
const DIRECTORIES: Record<string, string> = {
  "producthunt.com": "Product Hunt", "g2.com": "G2", "capterra.com": "Capterra",
  "crunchbase.com": "Crunchbase", "trustpilot.com": "Trustpilot", "wikipedia.org": "Wikipedia",
};
const REFERENCE_SOURCES = [
  "g2.com", "capterra.com", "producthunt.com", "crunchbase.com", "trustpilot.com", "getapp.com",
  "softwareadvice.com", "alternativeto.net", "saasworthy.com", "slashdot.org", "sourceforge.net", "f6s.com",
  "saashub.com", "betalist.com", "uneed.best", "futurepedia.io", "theresanaiforthat.com", "futuretools.io",
  "medium.com", "substack.com", "hashnode.com", "dev.to", "reddit.com", "news.ycombinator.com",
] as const;

function normalize(raw: string) {
  return String(raw || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "")
    .split(/[/?#]/)[0].replace(/\.$/, "");
}

// Fetch only public websites (shared pinned, re-validated, size-capped fetch).
async function get(url: string) {
  const r = await fetchPublic(url, { timeoutMs: TIMEOUT, maxBytes: 600_000, accept: "text/html,*/*" });
  return { ok: r.ok, status: r.status, url: r.url, text: r.ok ? textOf(r) : "", robotsHeader: r.headers.get("x-robots-tag") || "" };
}


const PUBLISHERS = /(reddit|youtube|medium|linkedin|twitter|x\.com|facebook|wikipedia|g2|capterra|producthunt|crunchbase|trustpilot|github|quora|forbes|techcrunch|zapier|getapp|softwareadvice|alternativeto|saasworthy|slashdot|sourceforge|duckduckgo|google|bing|amazon|apple\.com|instagram|tiktok|substack|hashnode|dev\.to|stackoverflow|news\.ycombinator|f6s)/;
const DIRECTORY_HOSTS = /(g2\.com|capterra|producthunt|crunchbase|trustpilot|getapp|softwareadvice|alternativeto|saasworthy|slashdot|sourceforge|f6s|saashub|betalist|theresanaiforthat|futuretools)/;
const EDITORIAL_PATH = /\/(blog|articles?|resources?|guides?|insights?|news|stories|learn)(\/|$)|\/(alternative|compare|comparison|vs)(\/|-|$)|-vs-/i;
const COMPARISON_PATH = /(alternative|\/vs\/|-vs-|compare|comparison)/i;

async function search(q: string) {
  const ddg = await searchDdg(q);
  if (ddg?.length) return ddg;
  const bing = await searchBing(q);
  return bing?.length ? bing : null;
}

async function searchBing(q: string) {
  try {
    const res = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(q)}&count=20&setlang=en-US&cc=US&mkt=en-US`, {
      signal: AbortSignal.timeout(TIMEOUT),
      headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36", "accept-language": "en-US" },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const out: { host: string; url: string; title: string }[] = [];
    for (const m of html.matchAll(/<li class="b_algo"[\s\S]*?<h2[^>]*><a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      let url = m[1].replace(/&amp;/g, "&");
      const enc = url.match(/[?&]u=a1([^&]+)/);
      if (enc) { try { url = atob(enc[1].replace(/-/g, "+").replace(/_/g, "/")); } catch { /* keep */ } }
      try { out.push({ url, host: normalize(new URL(url).hostname), title: strip(m[2]) }); } catch { /* skip */ }
    }
    return out.filter((r) => !r.host.endsWith("bing.com"));
  } catch { return null; }
}

async function searchDdg(q: string) {
  try {
    const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, {
      signal: AbortSignal.timeout(TIMEOUT),
      headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36" },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const out: { host: string; url: string; title: string }[] = [];
    for (const m of html.matchAll(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      let url = m[1];
      const u = url.match(/uddg=([^&]+)/);
      if (u) url = decodeURIComponent(u[1]);
      try { out.push({ url, host: normalize(new URL(url).hostname), title: strip(m[2]) }); } catch { /* skip */ }
    }
    return out;
  } catch { return null; }
}

const STOP = new Set(["the","and","for","with","your","you","our","all","new","best","app","platform","software","tool","tools","system","home","official","site","online","that","from","into","more","teams","team","build","built","make"]);
function categoryWords(text: string, brand: string) {
  const b = brand.toLowerCase();
  return [...new Set(text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/)
    .filter((w) => w.length > 3 && !STOP.has(w) && !b.includes(w)))].slice(0, 3);
}

const strip = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const meta = (html: string, name: string) =>
  html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*>`, "i"))?.[0]
    .match(/content=["']([^"']*)["']/i)?.[1]?.trim() ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });
  try {
    const { website, brand } = await req.json();
    const domain = normalize(website);
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) return json({ error: "Invalid website" }, 400);
    if (!(await claimPublicUse(req, "site-signals", 20, 1500))) return json({ error: "Daily limit reached. Try again tomorrow." }, 429);

    const [home, robots, sitemap] = await Promise.all([
      get(`https://${domain}/`), get(`https://${domain}/robots.txt`), get(`https://${domain}/sitemap.xml`),
    ]);
    if (!home.ok) return json({ domain, reachable: false, status: home.status, checkedAt: new Date().toISOString() });

    const html = home.text;
    const finalHost = normalize(home.url);
    const canonicalHref = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0].match(/href=["']([^"']+)["']/i)?.[1] ?? "";
    const title = strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const description = meta(html, "description");
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => strip(m[1])).filter(Boolean);
    const robotsMeta = meta(html, "robots").toLowerCase();
    const noindex = robotsMeta.includes("noindex") || home.robotsHeader.toLowerCase().includes("noindex");
    const schemaTypes = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)]
      .flatMap((m) => [...m[1].matchAll(/"@type"\s*:\s*"([^"]+)"/g)].map((t) => t[1]));
    const links = [...html.matchAll(/href=["']([^"'#]+)["']/gi)].map((m) => m[1]);
    const hosts = new Set<string>();
    const paths = new Set<string>();
    for (const href of links) {
      try {
        const u = new URL(href, home.url);
        const h = normalize(u.hostname);
        if (h === finalHost || h.endsWith(`.${finalHost}`)) paths.add(u.pathname.toLowerCase());
        else hosts.add(h);
      } catch { /* ignore malformed links */ }
    }
    const match = (map: Record<string, string>) =>
      [...new Set([...hosts].flatMap((h) => Object.entries(map).filter(([d]) => h === d || h.endsWith(`.${d}`)).map(([, n]) => n)))];
    const social = match(SOCIAL);
    const directories = match(DIRECTORIES);
    const sitemapOk = sitemap.ok && /<(urlset|sitemapindex)/i.test(sitemap.text);
    const sitemapUrls = sitemapOk ? (sitemap.text.match(/<loc>/gi) || []).length : 0;
    const allPaths = [...paths, ...(sitemapOk ? [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].toLowerCase()) : [])];
    const has = (re: RegExp) => allPaths.some((p) => re.test(p));
    const blocksAll = robots.ok && /user-agent:\s*\*[\s\S]*?disallow:\s*\/\s*$/im.test(robots.text);
    const aiBlocked = robots.ok
      ? ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"].filter((b) => new RegExp(`user-agent:\\s*${b}[\\s\\S]*?disallow:\\s*/\\s*$`, "im").test(robots.text))
      : [];

    const brandName = String(brand || "").trim().slice(0, 60) || (title.split(/[\s|–—:-]+/)[0] || domain.split(".")[0]);
    const own = (h: string) => h === finalHost || h.endsWith(`.${finalHost}`) || h === domain;
    const words = categoryWords(`${title} ${description}`, brandName);
    const category = words.slice(0, 2).join(" ");
    const [mentions, comparisons, catA, catB, ...referenceChecks] = await Promise.all([
      search(`"${domain}" ${brandName} -site:${domain}`),
      search(`"${brandName}" alternatives OR vs OR comparison -site:${domain}`),
      category ? search(`best ${category} software`) : Promise.resolve(null),
      category ? search(`${category} alternatives`) : Promise.resolve(null),
      ...REFERENCE_SOURCES.map((host) => searchBing(`site:${host} ("${brandName}" OR "${domain}")`)),
    ]);
    const relevant = (r: { title: string; url: string }) => {
      const t = `${r.title} ${r.url}`.toLowerCase();
      return t.includes(brandName.toLowerCase()) || t.includes(domain.split(".")[0]);
    };
    const independent = mentions?.length ? [...new Set(mentions.filter((r) => !own(r.host) && relevant(r)).map((r) => r.host))] : null;
    const directoryHits = mentions?.length ? [...new Set(mentions.filter((r) => DIRECTORY_HOSTS.test(r.host) && relevant(r)).map((r) => r.host))] : null;
    const comparisonHits = comparisons?.length ? comparisons.filter((r) => !own(r.host) && /(alternative|vs|compar|best|top)/i.test(`${r.title} ${r.url}`)
      && r.title.toLowerCase().includes(brandName.toLowerCase())).length : null;
    const checkedReferenceSources = REFERENCE_SOURCES.filter((_, index) => Array.isArray(referenceChecks[index]));
    const referenceHits = REFERENCE_SOURCES.filter((_, index) => referenceChecks[index]?.some((result) => relevant(result)));
    let competitors: string[] | null = null;
    if (catA?.length && catB?.length) {
      const a = new Set(catA.map((r) => r.host).filter((h) => !own(h) && !PUBLISHERS.test(h)));
      competitors = [...new Set(catB.map((r) => r.host).filter((h) => a.has(h)))].slice(0, 5);
    }
    const searchSample = mentions?.length ?? 0;
    const uniqueSitePaths = [...new Set(allPaths.map((path) => {
      try { return new URL(path, home.url).pathname.toLowerCase().replace(/\/$/, "") || "/"; } catch { return path; }
    }))];
    const editorialPages = uniqueSitePaths.filter((path) => EDITORIAL_PATH.test(path));
    const comparisonContentPages = uniqueSitePaths.filter((path) => COMPARISON_PATH.test(path));

    return json({
      brandName, category, searchAvailable: Boolean(mentions?.length), searchSample,
      independentDomains: independent, directoryHits, comparisonHits, competitors,
      referenceCheckComplete: checkedReferenceSources.length > 0,
      referenceSourcesChecked: checkedReferenceSources.length,
      referenceHits,
      domain, finalHost, reachable: true, checkedAt: new Date().toISOString(),
      title, titleLength: title.length, description, descriptionLength: description.length,
      h1Count: h1s.length, h1: h1s[0] ?? "", canonical: canonicalHref, noindex,
      robotsFound: robots.ok, robotsBlocksAll: blocksAll, aiBlocked,
      sitemapFound: sitemapOk, sitemapUrls,
      siteUrlsChecked: uniqueSitePaths.length,
      editorialPages: editorialPages.slice(0, 100),
      editorialPageCount: editorialPages.length,
      comparisonContentPageCount: comparisonContentPages.length,
      schemaTypes: [...new Set(schemaTypes)].slice(0, 8),
      internalPages: paths.size,
      comparisonPages: has(/(alternative|\/vs\/|-vs-|compare)/),
      pricingPage: has(/pricing|plans/), blogPage: has(/blog|resources|guides?/), docsPage: has(/docs|help|faq/),
      aboutPage: has(/about|company|team/), legalPages: has(/privacy|terms|legal/),
      social, directories,
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Check failed" }, 500);
  }
});
