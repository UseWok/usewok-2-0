// Serves the saved UseWok HTML pages (in public/) under their clean URLs.
// The page bytes stay untouched; a tiny invisible snippet is appended:
// - hides the platform-injected "Edit with Lovable" badge (not part of the design)
// - registers a passive touchstart listener so :active press animations fire on iOS/mobile
const SNIPPET =
  "<style>#lovable-badge{display:none!important}</style>" +
  "<script>document.addEventListener('touchstart',function(){},{passive:true});</script><script src=\"/tt-tap.js?v=3\" defer></script>";
const SNIPPET_VERSION = "s4";

type StaticPageOptions = {
  snippet?: string;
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
  const body = res.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      flush(controller) {
        controller.enqueue(encoder.encode(snippet));
      },
    }),
  );
  return new Response(body, { status: 200, headers });
}
