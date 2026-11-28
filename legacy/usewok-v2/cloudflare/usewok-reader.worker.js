// UseWok reader: always-current, JavaScript-free copy of every published article
// for importers (Medium "Import a story", agents, link previews).
const SOURCE = "https://insnzavveznkcwyzluvg.supabase.co/functions/v1/feeds/article/";
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const parts = url.pathname.replace(/\.html$/i, "").split("/").filter(Boolean);
    const slug = parts[parts.length - 1];
    if (!slug || slug === "blog" || !/^[a-z0-9][a-z0-9-]*$/i.test(slug)) {
      return Response.redirect("https://usewok.com/blog", 302);
    }
    let res = await fetch(SOURCE + slug);
    for (let i = 0; i < 2 && res.status >= 500; i++) {
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      res = await fetch(SOURCE + slug);
    }
    const body = await res.text();
    return new Response(res.ok ? body : res.status === 404 ? "Article not found" : "Temporarily unavailable", {
      status: res.ok ? 200 : res.status === 404 ? 404 : 503,
      headers: {
        "content-type": res.ok ? "text/html; charset=utf-8" : "text/plain; charset=utf-8",
        "cache-control": "public, max-age=60",
        "x-robots-tag": "noindex, nofollow",
        "access-control-allow-origin": "*",
      },
    });
  },
};
