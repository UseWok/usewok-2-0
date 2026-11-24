// Get started helpers: site metadata + competitor suggestions (Gemini 2.5 Flash Lite via Cheaper Inference).
// Domains are verified by a real HTTP fetch before being returned; nothing is invented.
import { inferenceRequest } from "../_shared/cheaper-inference.ts";
import { fetchPublic, textOf } from "../_shared/public-fetch.ts";
import { claimPublicUse } from "../_shared/public-caps.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const cache = new Map<string, unknown>();

function domainOf(raw: string) {
  const d = String(raw || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#:]/)[0].replace(/\.$/, "");
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) || /^\d+(\.\d+)+$/.test(d) || /(^|\.)(localhost|local|internal)$/.test(d)) return "";
  return d;
}
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

async function fetchPage(domain: string, ms = 4500) {
  // Public addresses only (pinned DNS, re-validated redirects, size cap).
  const r = await fetchPublic(`https://${domain}`, { timeoutMs: ms, maxBytes: 200_000, accept: "text/html,*/*", userAgent: "Mozilla/5.0 (compatible; UseWokBot/1.0)" });
  if (!r.status || (!r.ok && r.status >= 500)) return null;
  return { ok: r.status < 400 || r.status === 403, html: textOf(r) };
}

function meta(html: string, domain: string) {
  const pick = (re: RegExp) => { const m = html.match(re); return m ? decode(m[1]) : ""; };
  const site = pick(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)/i) || pick(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name/i);
  const title = pick(/<title[^>]*>([^<]{1,200})<\/title>/i);
  const description = pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i) || pick(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)/i) || pick(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description/i);
  const name = site || (title.split(/\s[|\-–—:·]\s/)[0] || "").trim();
  return { domain, name: name.slice(0, 60), description: description.slice(0, 220), logo: `https://www.google.com/s2/favicons?domain=${domain}&sz=128` };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const { action, url, brand, description } = await req.json();
    const domain = domainOf(url);
    if (!domain) return json({ error: "invalid_url", message: "Enter a valid website." }, 400);
    const key = `${action}:${domain}`;
    if (cache.has(key)) return json(cache.get(key));

    if (action !== "meta" && action !== "competitors") return json({ error: "unknown_action" }, 400);
    // Paid AI lookups are capped harder than metadata reads.
    const allowed = action === "competitors" ? await claimPublicUse(req, "onboarding-competitors", 8, 400) : await claimPublicUse(req, "onboarding-meta", 40, 3000);
    if (!allowed) return json({ error: "rate_limited", message: "Daily limit reached. Try again tomorrow." }, 429);
    if (action === "meta") {
      const page = await fetchPage(domain);
      if (!page) return json({ error: "unreachable", message: "We couldn't reach this website." }, 422);
      const out = meta(page.html, domain); cache.set(key, out); return json(out);
    }

    if (action === "competitors") {
      const data = await inferenceRequest("/chat/completions", {
        model: "google/gemini-2.5-flash-lite",
        temperature: 0.2,
        messages: [
          { role: "system", content: "You list real, well-known direct competitors of a software product. Reply with JSON only: {\"competitors\":[{\"name\":\"...\",\"domain\":\"example.com\"}]}. Use official root domains. Never invent companies. Exclude the product itself." },
          { role: "user", content: `Product: ${String(brand || "").slice(0, 80)} (${domain}). ${String(description || "").slice(0, 300)}\nGive 5 candidates: the best-known and most relevant direct competitors first.` },
        ],
      }, 20000);
      const text = String(data?.choices?.[0]?.message?.content || "");
      let list: { name: string; domain: string }[] = [];
      try { list = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)).competitors || []; } catch { list = []; }
      const seen = new Set([domain]);
      const candidates = list.map((c) => ({ name: String(c?.name || "").slice(0, 40), domain: domainOf(c?.domain) }))
        .filter((c) => c.name && c.domain && !seen.has(c.domain) && seen.add(c.domain));
      const checked = await Promise.all(candidates.slice(0, 6).map(async (c) => ((await fetchPage(c.domain, 4000))?.ok ? { ...c, logo: `https://www.google.com/s2/favicons?domain=${c.domain}&sz=128` } : null)));
      const out = { competitors: checked.filter(Boolean).slice(0, 3) };
      cache.set(key, out); return json(out);
    }
    return json({ error: "unknown_action" }, 400);
  } catch (e) {
    return json({ error: "failed", message: e instanceof Error ? e.message : "Request failed" }, 500);
  }
});
