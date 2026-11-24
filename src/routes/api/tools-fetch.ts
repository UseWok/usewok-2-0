import { createFileRoute } from "@tanstack/react-router";

const UA: Record<string, string> = {
  browser: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  perplexitybot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
};

// Blocks loopback, private, link-local and metadata addresses so the tool only reads public sites.
function publicUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (!["http:", "https:"].includes(u.protocol) || u.username || u.password) return null;
    const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!h.includes(".") || h.endsWith(".local") || h.endsWith(".internal") || h === "localhost") return null;
    if (/^(0|10|127|169\.254|192\.168)\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(h)) return null;
    if (h.includes(":")) return null; // IPv6 literals
    if (u.port && !["80", "443"].includes(u.port)) return null;
    return u;
  } catch { return null; }
}

export const Route = createFileRoute("/api/tools-fetch")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const q = new URL(request.url).searchParams;
        let url = publicUrl(q.get("url") ?? "");
        if (!url) return Response.json({ ok: false, error: "invalid_url" });
        const ua = UA[q.get("ua") ?? "browser"] ?? UA["browser"]!;
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 9000);
        try {
          let res: Response | null = null;
          for (let hop = 0; hop < 5; hop++) {
            res = await fetch(url, { headers: { "user-agent": ua, accept: "text/html,text/plain,*/*" }, redirect: "manual", signal: ctl.signal });
            if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
              const next = publicUrl(new URL(res.headers.get("location")!, url).href);
              if (!next) return Response.json({ ok: false, error: "blocked_redirect" });
              url = next;
              continue;
            }
            break;
          }
          if (!res) return Response.json({ ok: false, error: "unreachable" });
          const text = (await res.text()).slice(0, 1_500_000);
          return Response.json({ ok: true, status: res.status, url: url.href, body: text });
        } catch (e) {
          return Response.json({ ok: false, error: ctl.signal.aborted ? "timeout" : "unreachable" });
        } finally {
          clearTimeout(timer);
        }
      },
    },
  },
});
