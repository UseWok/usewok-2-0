// Serves the saved UseWok HTML pages (in public/) under their clean URLs.
export async function serveStaticPage(request: Request, file: string): Promise<Response> {
  const url = new URL(request.url);
  const res = await fetch(new URL(file, url.origin));
  if (!res.ok) return new Response("Not found", { status: 404 });
  return new Response(res.body, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
