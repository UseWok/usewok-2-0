// Serves the saved UseWok HTML pages (in public/) under their clean URLs.
// The page design stays untouched; only invisible wiring and the requested currency are adapted.

import { withJsonLd } from "@/lib/ai-facts";
import { rewriteSiteCopy } from "@/lib/site-copy";
import { notFoundPage } from "@/lib/not-found-page";
import { withSettingsV3 } from "@/lib/settings-v3";
import { linkFreeTools } from "@/lib/free-tools-page";

const DEV = import.meta.env.DEV;

const SNIPPET =
  "<style>#lovable-badge{display:none!important}</style>" +
  "<style>.rich-text.cc-blog table[data-table=\"table\"]{display:table;width:100%}</style>" +
  "<style>@media screen and (min-width:768px) and (max-width:991px){.header{--_responsive---nav--nav-height:4.375em;--_responsive---padding--padding-horizontal:1.25em}" +
  ".header .nav_button_wrap{display:none}" +
  ".nav_menu_container{width:calc(100% - 1.25em);top:.5em;left:.625em;right:.625em}.nav_menu_eyebrow{top:.75em}.nav_menu_outer{top:-1em}" +
  ".page-wrapper:has(.header>[data-announce]){padding-top:2.375em}.header:has(>[data-announce]) .nav_menu_container{max-height:calc(100dvh - 1em - 1.71875em)}}</style>" +
  "<script>document.addEventListener('touchstart',function(){},{passive:true});</script><script src=\"/tt-tap.js?v=3\" defer></script>" +
  "<script src=\"/tt-mega.js?v=1\" defer></script>";

export const SNIPPET_VERSION = "s108";

// The onboarding pages were saved while a real account was filled in: its photo, its name and a
// timer that revealed the page after 2.5 s (even while a finished account was being redirected).
// None of that may ever reach a visitor; the page stays hidden until the onboarding script shows it.
function scrubOnboardingSnapshot(html) {
  return html
    .replace(/(<img\b[^>]*?\bsrc=)"data:image\/(?:webp|png|jpe?g);base64,[^"]*"/gi, `$1"${MISSING_PICTURE}"`)
    .replace(/(class="truncate text-body font-medium">)Elie</g, "$1<")
    .replace(
      '<script>setTimeout(function(){document.documentElement.classList.add("tt-onb-ready")},2500)</script>',
      '<script>setTimeout(function(){if(!window.ttOnbLeaving)document.documentElement.classList.add("tt-onb-ready")},8000)</script>',
    );
}

const MISSING_PICTURE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// The editor's preview keeps its loader until the page says it mounted. A saved HTML page has no
// React mount to observe (and the platform's observer would report "unmounted" on every animation),
// so the parsed document itself is the mount.
const MOUNT_PING =
  "<script>(function(){if(window.self===window.top)return;function p(){try{window.parent.postMessage({type:\"sandbox:onMounted\"},\"*\")}catch(e){}}" +
  "if(document.readyState===\"loading\")document.addEventListener(\"DOMContentLoaded\",p,{once:true});else p();window.addEventListener(\"load\",p);" +
  // The editor may start listening after the page is already parsed, so the signal is repeated
  // for the first seconds and answered again whenever the editor asks for it.
  "var n=0,t=setInterval(function(){p();if(++n>20)clearInterval(t)},250);" +
  "window.addEventListener(\"message\",function(e){var d=e&&e.data;if(d&&(d.type===\"sandbox:requestMounted\"||d.type===\"sandbox:ping\"))p();});})();</script>";

// Editor-only wiring: error reporting, hot reload notices and visual editing. Never served to visitors.
const DEV_RUNTIME = DEV
  ? '<script type="module" src="/node_modules/@base44/vite-plugin/dist/injections/unhandled-errors-handlers.js"></script>' +
    '<script type="module" src="/node_modules/@base44/vite-plugin/dist/injections/sandbox-hmr-notifier.js"></script>' +
    '<script type="module" src="/node_modules/@base44/vite-plugin/dist/injections/navigation-notifier.js"></script>' +
    '<script type="module">if(window.self!==window.top){const m=new URLSearchParams(location.search).get("sandbox-bridge");' +
    'import(m==="local"?"https://localhost:3201/index.mjs":"/node_modules/@base44/vite-plugin/dist/statics/index.mjs")' +
    '.then(mod=>{if(typeof mod.setupVisualEditAgent==="function")mod.setupVisualEditAgent()}).catch(()=>{})}</script>' +
    MOUNT_PING
  : "";

const EU_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

// Cloudflare supplies the country code; no location prompt or IP storage is needed.
export function currencyFromRequest(request) {
  const country = request.headers.get("cf-ipcountry");
  if (!country) return "eur";
  return EU_COUNTRIES.has(String(country).trim().toUpperCase()) ? "eur" : "usd";
}

// Headers on every page: the pages themselves are unchanged, only transport-level hardening is added.
function pageHeaders() {
  return {
    "content-type": "text/html; charset=utf-8",
    // Always revalidated: the browser keeps its copy but asks first and gets a quick 304 while the page is
    // unchanged, so a deployed update is picked up on the very next load, never a day later.
    "cache-control": "no-cache",
    "x-robots-tag": "noimageindex",
    vary: "cf-ipcountry",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(self), geolocation=(), payment=(), usb=()",
    "cross-origin-opener-policy": "same-origin-allow-popups",
    "strict-transport-security": "max-age=31536000; includeSubDomains",
  };
}

// A page is a 1.6 MB string; building it once per instance instead of on every request is what keeps
// the served pages as fast as the original static files.
const PAGE_CACHE = new Map();
const PAGE_CACHE_LIMIT = 40;

// On the live site the saved files are served by the host under their extension-less address
// (/privacy-policy.html answers with a redirect to /privacy-policy), so they are read from there.
function assetPath(file) {
  return DEV ? file : file.replace(/\.html$/, "");
}

// The saved pages live in /static-pages/: kept at the root, the host answered /workspace, /pricing…
// with the raw file itself and this wiring (and every update made through it) never reached visitors.
async function fetchPage(file, origin) {
  const target = new URL(assetPath("/static-pages" + file), origin);
  if (DEV) {
    // Retry only the local page read during a preview server restart. Keep the normal page wiring.
    for (const delay of [150, 450]) {
      try {
        const page = await fetch(target);
        if (page.status < 500) return page;
        await page.body?.cancel();
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
      }
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    return fetch(target);
  }
  const res = await fetch(target);
  if (res.ok) return res;
  await res.body?.cancel();
  return fetch(new URL(`/static-pages${file}`, origin));
}

export async function serveStaticPage(request, file, options = {}) {
  try {
    return await buildStaticPage(request, file, options);
  } catch {
    return new Response('UseWok is temporarily unavailable. Reload to retry.', {status:503,headers:{'cache-control':'no-store','retry-after':'5'}});
  }
}

async function buildStaticPage(request, file, options) {
  const url = new URL(request.url);
  const currency = currencyFromRequest(request);
  // Live data merged into the page (the blog's articles): its own version joins the page's, so a new article shows at once.
  const dyn = options.dynamic ? await options.dynamic(url.pathname).catch(() => null) : null;
  const version = `${SNIPPET_VERSION}|${options.version ?? ""}${dyn ? `|${url.pathname}|${dyn.version}` : ""}`;
  const key = `${file}|${currency}|${version}`;
  const headers = pageHeaders();

  const memo = PAGE_CACHE.get(key);
  if (memo) return answer(request, memo, headers);

  // Behind the editor's preview proxy the request URL reads https://localhost:<port> while the dev
  // server only speaks plain http, so the file is read from the dev server directly.
  const fileOrigin = DEV ? devOrigin(request) : url.origin;
  const res = await fetchPage(file, fileOrigin);
  if (!res.ok) return notFoundPage();

  let html = await res.text();
  if (options.transform) html = options.transform(html);
  if (dyn) html = dyn.apply(html);
  html = html.replace(
    /(<link\b[^>]*\brel=["']?(?:icon|shortcut\s+icon|apple-touch-icon)["']?[^>]*\bhref=)["']?[^\s>"']+["']?/gi,
    '$1"/favicon-usewok.png?v=1"',
  );
  html = html.replace(/(\bsrc=["']?\/(?:tt-[\w-]+|tt-img\/[\w-]+|usewok-session)\.js)(\?[^"' >]*)?/g, `$1?v=${SNIPPET_VERSION}`);
  // Workspace: every view script is deferred (same order, downloaded in parallel, never blocking the parse of the page);
  // only the session, account, theme, workspace gate and loader scripts stay blocking because the page reads them at once.
  if (file === "/workspace.html") {
    html = html.replaceAll('https://v3-origin.trendtrack.io/brand/social-card.jpg', '/logo.png')
      .replace('app.trendtrack.io/antoine-valton</p>', 'UseWok</p>');
    html = withSettingsV3(html).replace(/(\/tt-(?:ex-comp(?:-chart)?|df-(?:panel|flow|chart)|homestats|explore-detail(?:-charts|-views)?|pd-(?:gsc(?:-map|-parts)?|seo))\.js\?v=)[^"' >]+/g, `$1${options.version}`);
    html = html.replace(/<script src="(\/(?:tt-[\w-]+|tt-img\/[\w-]+)\.js\?v=[^"]*)"><\/script>/g, (tag, src) =>
      /\/tt-(?:account|theme-sync|workspaces|gate|wsload)\.js/.test(src) ? tag : `<script src="${src}" defer></script>`,
    );
  }
  // The saved pages carry the capture tool's own security policy (images and requests from this site only),
  // which blocked every site logo and cover picture. The real headers of the response apply instead.
  html = html.replace(/<meta http-equiv=["']?content-security-policy["']?\s+content="[^"]*">/gi, "");
  html = rewriteSiteCopy(html).replace('/uw-site-config.js','/uw-site-config.js?v=3');
  if(file==='/blog.html'||file==='/blog-post.html'||options.version==='docs2')html=html.replace(/<script src="\/tt-sitetr\.js[^>]*><\/script>/,'<script src="/tt-reader.js?v=1"></script><script src="/tt-sitetr.js?v=s97"></script>');
  html = html.replace(/<a href=\/terms class=footer-link>Legal<\/a>/g, '$&<a href=/docs class=footer-link>Documentation</a>');
  if (file !== "/workspace.html") html = linkFreeTools(html);
  if (file.startsWith("/onboarding")) html = scrubOnboardingSnapshot(html);
  if (file !== '/signup.html') html = html.replace(/(<a\b[^>]*\bdata-ph-action=start\b[^>]*\bhref=)\/signup(?=[\s>])/gi, '$1/signup#access-signup-form');
  if (currency === "usd") html = html.replace(/€/g, "$");
  if (options.jsonLd) html = withJsonLd(html, options.jsonLd(currency));
  // Pictures from the previous host no longer exist: they become an empty transparent picture instead of a broken icon.
  html = html
    .replace(/\/__l5e\/assets-v1\/[\w-]+\/[\w.-]+\.(?:webp|png|jpe?g|svg)(?:\s+\d+w)?/g, MISSING_PICTURE);

  // Deferred, so the wiring never delays the first paint or the page's own animation timing.
  // Browsers must not translate the page on their own: an automatic machine translation rewrote
  // half the interface and broke the layout. Translation happens only when the visitor asks for it.
  html = html.replace(/<html(\s[^>]*)?>/i, (tag, attrs = "") =>
    /translate=/i.test(attrs) ? tag : `<html${attrs} translate="no">`,
  );

  const headSnippet =
    '<meta name="google" content="notranslate">' +
    (file === '/workspace.html' ? '' : `<script src="/tt-mobile.js?v=${SNIPPET_VERSION}" defer></script>`) +
    "<script>window.__USEWOK_AUTH__=window.__USEWOK_AUTH__||{url:'https://auth.usewok.com',key:'sb_publishable_usewok'};</script>" +
    `<script>window.ttCurrency='${currency}';</script>` +
    '<link rel="stylesheet" href="/tt-dot-visibility.css?v=4">' +
    '<script src="/tt-currency.js?v=1" defer></script>' +
    '<script src="/tt-article-links.js?v=1" defer></script>' +
    // Not deferred: the page's own scripts (onboarding, workspace) read the session as soon as they run;
    // a session script arriving after them sent a signed-in visitor to /login.
    (file === '/workspace.html' ? '' : `<script src="/usewok-session.js?v=${SNIPPET_VERSION}"></script>`) +
    `<script src="/tt-auth-links.js?v=${SNIPPET_VERSION}" defer></script>` +
    (options.headSnippet ?? "");

  const opening = /<html[^>]*>/i.exec(html);
  if (opening) {
    const at = opening.index + opening[0].length;
    html = html.slice(0, at) + headSnippet + html.slice(at);
  } else {
    html = headSnippet + html;
  }
  // The editor's mount observer reports "unmounted" on every DOM change unless the page carries one of
  // its markers, which kept the preview's loader up forever. An empty hidden marker satisfies it.
  if (DEV) {
    const body = /<body[^>]*>/i.exec(html);
    const marker = '<div data-dynamic-content="usewok-page" hidden></div>';
    if (body) html = html.slice(0, body.index + body[0].length) + marker + html.slice(body.index + body[0].length);
  }
  // Minified pages often omit </body>; the editor wiring then goes at the very end of the document.
  if (DEV_RUNTIME) {
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, DEV_RUNTIME + "</body>") : html + DEV_RUNTIME;
  }
  html += SNIPPET + (options.snippet ?? "");
  if (file !== "/workspace.html") html = lightenPage(await inlineScripts(html, fileOrigin));

  // Kept in this instance's memory only: a new deployment starts new instances, so an old page can never
  // outlive the code it was built from (the shared edge copy used before could, across deployments).
  const etag = fingerprint(html);
  // the page knows its own version, so it can tell when a newer one has been deployed (tt-version.js)
  html += `<script>window.ttBuild=${JSON.stringify(etag)};</script>`;
  const built = { html, etag };
  remember(key, built);
  return answer(request, built, headers);
}

// Speed without touching the design. The small scripts the page must run before it paints are written into the page
// itself (same code, same order, no round trip each); the landing's tab drawings below the fold are deferred (they find
// their place with currentScript, which deferred scripts keep); pictures after the first screen load as they come near.
const INLINE_SCRIPTS = /<script src="(\/(?:uw-site-config|usewok-session|tt-led|tt-promo|tt-sitetr|tt-reader)\.js(?:\?[^"]*)?)"><\/script>/g;

async function inlineScripts(html, origin) {
  const srcs = [...new Set([...html.matchAll(INLINE_SCRIPTS)].map((m) => m[1]))];
  const code = new Map(await Promise.all(srcs.map(async (src) => {
    const res = await fetch(new URL(src, origin)).catch(() => null);
    const text = res?.ok ? await res.text() : null;
    return [src, text && text.length < 30000 && !/<\/script|<!--|currentScript/i.test(text) ? text : null];
  })));
  return html.replace(INLINE_SCRIPTS, (tag, src) => (code.get(src) ? `<script>${code.get(src)}</script>` : tag));
}

function lightenPage(html) {
  let n = 0;
  return html
    .replace(/<script src="(\/tt-(?:analyze|erosion|warroom|bento)\.js[^"]*)"><\/script>/g, '<script src="$1" defer></script>')
    .replace(/<img\b(?![^>]*\bloading=)/gi, (tag) => (++n > 12 ? '<img loading="lazy" decoding="async"' : tag));
}

// Content fingerprint of the built page: an identical page answers 304, any change gives a new tag.
function fingerprint(text) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 + c, 2654435761);
  }
  return `W/"${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}-${text.length.toString(36)}"`;
}

function answer(request, built, headers) {
  const h = { ...headers, etag: built.etag };
  const tags = (request.headers.get("if-none-match") || "").split(/\s*,\s*/);
  if (!DEV && tags.includes(built.etag)) return new Response(null, { status: 304, headers: h });
  return new Response(built.html, { status: 200, headers: h });
}

// The preview reaches the dev server through public tunnel hostnames the server cannot call back into,
// so the file is always read from the dev server on its local port.
function devOrigin(request) {
  const host = request.headers.get("host") || "";
  const port = /:(\d+)$/.exec(host)?.[1] || /-(\d{4,5})-/.exec(host)?.[1] || "5173";
  return `http://localhost:${port}`;
}

function remember(key, built) {
  if (DEV) return;
  if (PAGE_CACHE.size >= PAGE_CACHE_LIMIT) PAGE_CACHE.clear();
  PAGE_CACHE.set(key, built);
}