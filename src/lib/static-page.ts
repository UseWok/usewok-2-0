// Serves the saved UseWok HTML pages (in public/) under their clean URLs.
// The page design stays untouched; only invisible wiring and the requested currency are adapted.
import { currencyFromRequest } from '@/lib/currency';
import { allowAuthConnection } from '@/lib/auth-connect-policy';

const SNIPPET =
  "<style>#lovable-badge{display:none!important}</style>" +
  // The saved blog resets every table to display:block; restore normal table layout for editor cards only.
  "<style>.rich-text.cc-blog table[data-table=\"table\"]{display:table;width:100%}</style>" +
  // Tablet (768-991px) reuses the mobile header values verbatim; the page's own scroll/menu script already runs below 992px.
  "<style>@media screen and (min-width:768px) and (max-width:991px){.header{--_responsive---nav--nav-height:4.375em;--_responsive---padding--padding-horizontal:1.25em}" +
  "body[data-scrolling-started=\"true\"][data-nav-status=\"closed\"] .header{padding:0.75em}.header .nav_button_wrap{display:none}" +
  ".nav_menu_container{width:calc(100% - 1.25em);top:.5em;left:.625em;right:.625em}.nav_menu_eyebrow{top:.75em}.nav_menu_outer{top:-1em}" +
  ".page-wrapper:has(.header>[data-announce]){padding-top:2.375em}.header:has(>[data-announce]) .nav_menu_container{max-height:calc(100dvh - 1em - 1.71875em)}}</style>" +
  "<style>@media screen and (max-width:991px){body[data-nav-status=\"open\"] .header:not(:has(>[data-announce])){padding-top:0.75em}.header .menu-button{transition:color var(--animation),background-color var(--animation),box-shadow var(--animation),outline-color var(--animation),translate .3s cubic-bezier(.32,.72,0,1)}}</style>" +
  "<script>document.addEventListener('touchstart',function(){},{passive:true});</script><script src=\"/tt-tap.js?v=3\" defer></script>";
// Registers the device cache (public/tt-sw.js) on the real site only: never inside the editor frame
// or the preview, so editing always shows the latest files. localStorage "tt-sw-test" enables it for local checks.
function SW_SNIPPET(): string {
  return "<script>(function(){try{if(window.parent!==window||!('serviceWorker' in navigator))return;" +
    "if(!/(^|\\.)usewok\\.com$|^usewok-2-0\\.lovable\\.app$/.test(location.hostname)&&!localStorage.getItem('tt-sw-test'))return;" +
    "navigator.serviceWorker.register('/tt-sw.js?v=3',{scope:'/'}).catch(function(){});}catch(e){}})();</script>";
}
// These run before the saved page's own link router, so a signed-in visitor never requests /login.
const AUTH_SNIPPET = "<script src=\"/usewok-session.js?v=2\"></script><script src=\"/tt-auth-links.js?v=3\"></script>" + SW_SNIPPET();
export const SNIPPET_VERSION = "s33";

export function browserAuthConfig(): string {
  const config = { url: import.meta.env['VITE_SUPABASE_URL'], key: import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'] };
  return `<script>window.__USEWOK_AUTH__=${JSON.stringify(config).replace(/</g, '\\u003c')};</script>`;
}

type StaticPageOptions = {
  html?: string;
  snippet?: string;
  /** Injected right after the opening <html> tag so it runs before the page body starts painting. */
  headSnippet?: string;
  version?: string;
  /** Live data merged into the page (e.g. articles); its version joins the ETag. */
  dynamic?: (path: string) => Promise<{ version: string; apply: (html: string) => string }>;
};

const TRANSFORMED = new Map<string, string>();

export async function serveStaticPage(request: Request, file: string, options: StaticPageOptions = {}): Promise<Response> {
  const url = new URL(request.url);
  const currency = currencyFromRequest(request);
  const snippet = SNIPPET + (options.snippet ?? "");
  const dyn = options.dynamic ? await options.dynamic(url.pathname).catch(() => null) : null;
  const snippetVersion = `${SNIPPET_VERSION}-${options.version ?? ''}-${currency}${dyn ? "-" + dyn.version : ""}`;
  const res = options.html ? new Response(options.html) : await fetch(new URL(file, url.origin));
  if (!res.ok) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "content-type": "text/html; charset=utf-8",
    "cache-control": "public, max-age=300, stale-while-revalidate=86400",
    // Pages stay indexed, but none of their images may appear in image search (owner rule).
    "x-robots-tag": "noimageindex",
    // Shared caches must keep the two fixed-currency variants separate.
    "vary": "cf-ipcountry",
  });
  const upstreamTag = res.headers.get("etag");
  if (upstreamTag) {
    const etag = `W/"${upstreamTag.replace(/^W\//, "").replace(/"/g, "")}-${snippetVersion}"`;
    headers.set("etag", etag);
    if (request.headers.get("if-none-match") === etag) {
      res.body?.cancel().catch(() => {});
      return new Response(null, { status: 304, headers });
    }
  }

  // The saved document is rewritten once per version and currency, then reused for every request.
  const memoKey = options.html && !dyn ? `${file}|${snippetVersion}` : '';
  const memo = memoKey ? TRANSFORMED.get(memoKey) : undefined;
  let html = memo ?? await res.text();
  if (!memo) {
  // Browser icon only: keep every on-page logo and saved design unchanged.
  html = html.replace(/(<link\b[^>]*\brel=["']?(?:icon|shortcut\s+icon|apple-touch-icon)["']?[^>]*\bhref=)["']?[^\s>"']+["']?/gi, '$1"/favicon-usewok.png?v=1"');
  html = allowAuthConnection(html, import.meta.env['VITE_SUPABASE_URL']);
  html = html.replace(/(\bsrc=["']?\/(?:tt-[\w-]+|usewok-session)\.js)(\?[^"' >]*)?/g, `$1?v=${SNIPPET_VERSION}`);
  if (currency === 'usd') html = html.replace(/€/g, '$');
  if (memoKey) { if (TRANSFORMED.size > 32) TRANSFORMED.clear(); TRANSFORMED.set(memoKey, html); }
  }
  if (dyn) { html = dyn.apply(html); headers.set("cache-control", "public, max-age=30, stale-while-revalidate=300"); }
  const currencyHead = `<script>window.ttCurrency='${currency}';</script><script src="/tt-currency.js?v=1"></script>`;
  const headSnippet = '<script src="https://rankai.ai/apply.js" data-rankai-id="cmxehvc8k00032o57hi9j25cw" crossorigin="anonymous" defer></script>' + browserAuthConfig() + currencyHead +
    '<link rel="stylesheet" href="/tt-dot-visibility.css?v=3"><script src="/tt-article-links.js?v=1"></script>' +
    AUTH_SNIPPET + (options.headSnippet ?? "");
  const opening = /<html[^>]*>/i.exec(html);
  if (opening) {
    const at = opening.index + opening[0].length;
    html = html.slice(0, at) + headSnippet + html.slice(at);
  } else {
    html = headSnippet + html;
  }
  return new Response(html + snippet, { status: 200, headers });
}
