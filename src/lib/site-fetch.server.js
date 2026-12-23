// Fetches a public web page for the free tools, safely: only public http(s) addresses, every redirect
// re-checked, a 9 second limit and a capped body. Private networks and the platform itself are never reached.

const UA = {
  browser: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  perplexitybot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
};
const MAX_BYTES = 1_500_000;
const BLOCKED_HOST = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|base44\.app|base44\.com)$/i;

function privateIp(host) {
  const h = host.replace(/^\[|\]$/g, "");
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const [a, b] = h.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (h.includes(":")) return true; // IPv6 literals are not needed by any tool
  return /^\d+$/.test(h) || /^0x/i.test(h);
}

export function publicUrl(value) {
  let u;
  try {
    u = new URL(String(value || "").trim());
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
  if (u.port && u.port !== "80" && u.port !== "443") return null;
  const host = u.hostname.toLowerCase();
  if (!host.includes(".") || BLOCKED_HOST.test(host) || privateIp(host)) return null;
  return u;
}

async function readCapped(res) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {});
  const all = new Uint8Array(Math.min(size, MAX_BYTES));
  let at = 0;
  for (const c of chunks) {
    const part = c.subarray(0, Math.max(0, all.length - at));
    all.set(part, at);
    at += part.length;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(all);
}

// → { ok, status, url, body, type, ms } or { ok: false, error }
export async function fetchSite(value, ua = "browser", accept = "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8") {
  let url = publicUrl(value);
  if (!url) return { ok: false, error: "invalid_url" };
  const started = Date.now();
  const signal = AbortSignal.timeout(9000);
  try {
    for (let hop = 0; hop < 5; hop++) {
      const res = await fetch(url.href, {
        redirect: "manual",
        signal,
        headers: { "user-agent": UA[ua] || (String(ua).includes("/") ? String(ua).slice(0, 300) : UA.browser), accept, "accept-language": "en-US,en;q=0.9" },
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        const next = publicUrl(new URL(res.headers.get("location"), url).href);
        if (!next) return { ok: false, error: "blocked_redirect" };
        url = next;
        continue;
      }
      const body = await readCapped(res);
      return { ok: true, status: res.status, url: url.href, body, type: res.headers.get("content-type") || "", robots: res.headers.get("x-robots-tag") || "", link: res.headers.get("link") || "", usage: res.headers.get("content-usage") || "", ms: Date.now() - started };
    }
    return { ok: false, error: "blocked_redirect" };
  } catch (error) {
    return { ok: false, error: error?.name === "TimeoutError" || error?.name === "AbortError" ? "timeout" : "unreachable" };
  }
}

const decode = (s) => String(s || "")
  .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/\s+/g, " ").trim();

function meta(html, key) {
  const re = new RegExp(`<meta[^>]+(?:name|property)=["']${key}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0] || "";
  return decode(tag.match(/content=["']([^"']*)["']/i)?.[1]);
}

// The words a site uses to describe itself: title, H1, description and name.
export function siteSummary(html) {
  return {
    title: decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]).slice(0, 200),
    // animated headings often repeat the same line several times in the markup
    h1: decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]).replace(/^(.{6,}?)(?:\s+\1)+$/, "$1").slice(0, 200),
    description: (meta(html, "description") || meta(html, "og:description")).slice(0, 400),
    name: (meta(html, "og:site_name") || meta(html, "application-name")).slice(0, 80),
  };
}