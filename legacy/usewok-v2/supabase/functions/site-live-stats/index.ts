import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const BASE = "https://analytics.usewok.com";
const DOMAIN = "usewok.com";
let cache: { at: number; body: string } | null = null;

async function mcp(key: string, method: string, params: unknown, session?: string) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (session) headers["Mcp-Session-Id"] = session;
  const res = await fetch(`${BASE}/mcp`, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }) });
  const text = await res.text();
  if (!res.ok) throw new Error(`[${res.status}] ${text.slice(0, 300)}`);
  const dataLine = text.split("\n").find((l) => l.startsWith("data:"));
  const json = JSON.parse(dataLine ? dataLine.slice(5) : text);
  if (json.error) throw new Error(JSON.stringify(json.error));
  return { result: json.result, session: res.headers.get("mcp-session-id") ?? session };
}

function parseToolResult(result: any) {
  if (result?.structuredContent) return result.structuredContent;
  const t = result?.content?.find((c: any) => c.type === "text")?.text;
  try { return JSON.parse(t); } catch { return t; }
}

const FLAG = (cc: string) => cc && cc.length === 2 ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0))) : "";

function shape(raw: any) {
  const visitors: any[] = Array.isArray(raw?.visitors) ? raw.visitors : [];
  const now = Date.now();
  const buckets = Array.from({ length: 10 }, () => new Set<string>());
  const all = new Set<string>();
  const countries = new Map<string, { name: string; code: string; ids: Set<string> }>();
  for (const v of visitors) {
    const id = String(v.visitor_id ?? v.id ?? "");
    const ts = Date.parse(v.last_seen ?? v.last_seen_at ?? v.last_at ?? v.at ?? v.timestamp ?? "");
    if (!id || !Number.isFinite(ts)) continue;
    const ago = Math.floor((now - ts) / 60000);
    if (ago < 0 || ago > 9) continue;
    buckets[ago].add(id); all.add(id);
    const code = String(v.country_code ?? v.country ?? "").slice(0, 2).toUpperCase();
    const name = String(v.country_name ?? v.country ?? code);
    if (code) {
      const c = countries.get(code) ?? { name, code, ids: new Set() };
      c.ids.add(id); countries.set(code, c);
    }
  }
  return {
    total: all.size,
    minutes: buckets.map((b, i) => ({ ago: i, visitors: b.size })).reverse(),
    countries: [...countries.values()].map((c) => ({ name: c.name, flag: FLAG(c.code), visitors: c.ids.size }))
      .sort((a, b) => b.visitors - a.visitors).slice(0, 3),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const h = { ...corsHeaders, "Content-Type": "application/json" };
  if (cache && Date.now() - cache.at < 25000) return new Response(cache.body, { headers: h });
  const key = Deno.env.get("DATABULL_API_KEY");
  if (!key) return new Response(JSON.stringify({ error: "not_configured" }), { status: 503, headers: h });
  try {
    const init = await mcp(key, "initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "usewok-footer", version: "1" } });
    const call = await mcp(key, "tools/call", { name: "get_realtime", arguments: { site: DOMAIN, domain: DOMAIN } }, init.session ?? undefined);
    const raw = parseToolResult(call.result);
    const body = JSON.stringify(shape(raw));
    cache = { at: Date.now(), body };
    return new Response(body, { headers: h });
  } catch (e) {
    console.error("databull failed", String(e));
    return new Response(JSON.stringify({ error: "unavailable" }), { status: 502, headers: h });
  }
});
