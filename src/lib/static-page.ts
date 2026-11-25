// Serves the saved UseWok HTML pages (in public/) under their clean URLs.
// The page bytes stay untouched; a tiny invisible snippet is appended:
// - hides the platform-injected "Edit with Lovable" badge (not part of the design)
// - registers a passive touchstart listener so :active press animations fire on iOS/mobile
const SNIPPET =
  "<style>#lovable-badge{display:none!important}</style>" +
  "<script>document.addEventListener('touchstart',function(){},{passive:true});</script><script src=\"/tt-tap.js?v=3\" defer></script>";
// Registers the device cache (public/tt-sw.js) on the real site only: never inside the editor frame
// or the preview, so editing always shows the latest files. localStorage "tt-sw-test" enables it for local checks.
function SW_SNIPPET(): string {
  return "<script>(function(){try{if(window.parent!==window||!('serviceWorker' in navigator))return;" +
    "if(!/(^|\\.)usewok\\.com$|^usewok-2-0\\.lovable\\.app$/.test(location.hostname)&&!localStorage.getItem('tt-sw-test'))return;" +
    "navigator.serviceWorker.register('/tt-sw.js?v=3',{scope:'/'}).catch(function(){});}catch(e){}})();</script>";
}
// These run before the saved page's own link router, so a signed-in visitor never requests /login.
const AUTH_SNIPPET = "<script src=\"/tt-session.js?v=1\"></script><script src=\"/tt-auth-links.js?v=2\"></script>" + SW_SNIPPET();
export const SNIPPET_VERSION = "s10";

type StaticPageOptions = {
  snippet?: string;
  /** Injected right after the opening <html> tag so it runs before the page body starts painting. */
  headSnippet?: string;
  version?: string;
};

export async function serveStaticPage(request: Request, file: string, options: StaticPageOptions = {}): Promise<Response> {
  const url = new URL(request.url);
  const snippet = SNIPPET + (options.snippet ?? "");
  const snippetVersion = options.version ?? SNIPPET_VERSION;
  const res = await fetch(new URL(file, url.origin));
  if (!res.ok || !res.body) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "content-type": "text/html; charset=utf-8",
    "cache-control": "public, max-age=300, stale-while-revalidate=86400",
    // Pages stay indexed, but none of their images may appear in image search (owner rule).
    "x-robots-tag": "noimageindex",
  });
  const upstreamTag = res.headers.get("etag");
  if (upstreamTag) {
    const etag = `W/"${upstreamTag.replace(/^W\//, "").replace(/"/g, "")}-${snippetVersion}"`;
    headers.set("etag", etag);
    if (request.headers.get("if-none-match") === etag) {
      res.body.cancel().catch(() => {});
      return new Response(null, { status: 304, headers });
    }
  }

  const encoder = new TextEncoder();
  const headSnippet = AUTH_SNIPPET + (options.headSnippet ?? "");
  let pending: Uint8Array | null = headSnippet ? new Uint8Array(0) : null;
  const body = res.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        if (!pending || !headSnippet) return controller.enqueue(chunk);
        const merged = new Uint8Array(pending.length + chunk.length);
        merged.set(pending);
        merged.set(chunk, pending.length);
        // ASCII-only scan of the first bytes: find the end of the <html ...> tag.
        const text = new TextDecoder("latin1").decode(merged.subarray(0, Math.min(merged.length, 8192)));
        const start = text.search(/<html[\s>]/i);
        const end = start >= 0 ? text.indexOf(">", start) : -1;
        if (end >= 0) {
          controller.enqueue(merged.subarray(0, end + 1));
          controller.enqueue(encoder.encode(headSnippet));
          controller.enqueue(merged.subarray(end + 1));
          pending = null;
        } else if (merged.length > 8192) {
          controller.enqueue(merged);
          pending = null;
        } else {
          pending = merged;
        }
      },
      flush(controller) {
        if (pending && pending.length) controller.enqueue(pending);
        controller.enqueue(encoder.encode(snippet));
      },
    }),
  );
  return new Response(body, { status: 200, headers });
}
