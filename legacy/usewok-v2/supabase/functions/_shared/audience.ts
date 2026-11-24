// Free, rule-based B2B/B2C detection. No LLM. Every signal is stored so the
// decision is explainable in the admin.
import { directoryIdentity, publicAddress } from "./directory-rules.js";
import { Agent, fetch as pinnedFetch } from "npm:undici@6.21.3";
const B2B = [
  ["book a demo", 3], ["request a demo", 3], ["talk to sales", 3], ["contact sales", 3], ["for teams", 2],
  ["enterprise", 2], ["sso", 2], ["saml", 2], ["soc 2", 3], ["gdpr", 1], ["api", 1], ["integrations", 1],
  ["workflow", 1], ["pipeline", 1], ["crm", 2], ["b2b", 3], ["per seat", 2], ["per user", 2], ["your team", 1],
  ["customers like", 1], ["roi", 1], ["dashboard", 1], ["onboarding", 1], ["compliance", 2], ["agency", 1],
] as const;
const B2C = [
  ["download on the app store", 3], ["get it on google play", 3], ["add to cart", 3], ["free shipping", 3],
  ["shop now", 3], ["for you", 1], ["your family", 2], ["kids", 2], ["personal", 1], ["fitness", 2],
  ["recipes", 2], ["dating", 3], ["game", 2], ["fans", 1], ["students", 1], ["b2c", 3], ["subscribe and save", 2],
  ["gift", 2], ["travel", 1], ["music", 1], ["wellness", 2],
] as const;

export type Audience = { audience: "b2b" | "b2c" | "mixed" | "unknown"; confidence: number; signals: { signal: string; side: string; weight: number }[] };

function strip(html: string) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

export function classifyHtml(html: string): Audience {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
  const desc = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1] ?? "";
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => m[1]).join(" ");
  const ld = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(" ");
  const links = [...html.matchAll(/<a[^>]+href=["']([^"']+)/gi)].map((m) => m[1]).slice(0, 200).join(" ");
  const text = `${title} ${desc} ${h1} ${strip(html).slice(0, 20000)} ${links}`.toLowerCase();
  const signals: Audience["signals"] = [];
  let b = 0, c = 0;
  for (const [s, w] of B2B) if (text.includes(s)) { b += w; signals.push({ signal: s, side: "b2b", weight: w }); }
  for (const [s, w] of B2C) if (text.includes(s)) { c += w; signals.push({ signal: s, side: "b2c", weight: w }); }
  if (/softwareapplication|saas/i.test(ld)) { b += 1; signals.push({ signal: "JSON-LD software", side: "b2b", weight: 1 }); }
  if (/"product"|"offer"/i.test(ld) && /shop|cart/i.test(text)) { c += 2; signals.push({ signal: "JSON-LD product/offer + shop", side: "b2c", weight: 2 }); }
  if (/\/pricing/.test(links) && /\/(docs|developers)/.test(links)) { b += 2; signals.push({ signal: "pricing + docs links", side: "b2b", weight: 2 }); }
  const total = b + c;
  if (total < 3) return { audience: "unknown", confidence: Math.min(40, total * 12), signals };
  const share = Math.max(b, c) / total;
  const confidence = Math.round(Math.min(100, share * 70 + Math.min(total, 15) * 2));
  let audience: Audience["audience"] = b >= c ? "b2b" : "b2c";
  if (share < 0.65) audience = "mixed";
  if (confidence < 65 && audience !== "mixed") audience = "unknown";
  return { audience, confidence, signals };
}

// Fetch only public websites: real public domain, globally routable DNS
// answers, socket pinned to the verified IP, redirects re-validated per hop.
export async function classifyUrl(url: string): Promise<Audience> {
  const blocked = (signal: string): Audience => ({ audience: "unknown", confidence: 0, signals: [{ signal: signal.slice(0, 120), side: "none", weight: 0 }] });
  try {
    if (!directoryIdentity(url)) return blocked("non-public URL");
    let current = new URL(/^https?:/i.test(url) ? url : `https://${url}`);
    for (let redirects = 0; redirects < 4; redirects++) {
      current.hostname = current.hostname.replace(/\.$/, "");
      const addresses = await Promise.all([
        Deno.resolveDns(current.hostname, "A").catch(() => [] as string[]),
        Deno.resolveDns(current.hostname, "AAAA").catch(() => [] as string[]),
      ]);
      const ips = addresses.flat();
      if (!ips.length || ips.some((ip) => !publicAddress(ip))) return blocked("private network address");
      const selected = ips.find((ip) => !ip.includes(":")) ?? ips[0];
      const family = selected.includes(":") ? 6 : 4;
      const dispatcher = new Agent({ connect: { lookup: (_host, options, callback) => {
        if (options.all) callback(null, [{ address: selected, family }]); else callback(null, selected, family);
      } } });
      let res;
      try {
        res = await pinnedFetch(current, { dispatcher, redirect: "manual", headers: { "User-Agent": "UseWokBot/1.0 (+https://usewok.com)" }, signal: AbortSignal.timeout(6000) });
      } catch (e) { await dispatcher.close(); return blocked(`fetch failed: ${(e as Error).message}`); }
      try {
        if ([301, 302, 303, 307, 308].includes(res.status)) {
          const next = res.headers.get("location");
          await res.body?.cancel();
          if (!next) return blocked("invalid redirect");
          const nextUrl = new URL(next, current);
          if (!directoryIdentity(nextUrl.toString())) return blocked("redirect to non-public URL");
          current = nextUrl;
          continue;
        }
        if (!res.ok) return blocked(`HTTP ${res.status}`);
        return classifyHtml((await res.text()).slice(0, 400000));
      } finally { await dispatcher.close(); }
    }
    return blocked("too many redirects");
  } catch (e) {
    return blocked(`fetch failed: ${(e as Error).message}`);
  }
}
