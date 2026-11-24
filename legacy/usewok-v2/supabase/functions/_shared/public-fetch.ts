// Outbound fetches to caller-chosen addresses go only to real public websites:
// the host must be a public domain, every DNS answer a globally routable address,
// the TCP socket is opened to the verified IP (TLS still validates the real host
// name, so DNS rebinding cannot reach private networks) and every redirect hop is
// re-validated. Plain HTTP/1.1, uncompressed, size-capped, hard deadline.
import { directoryIdentity, publicAddress } from "./directory-rules.js";

export type PublicFetchResult = { ok: boolean; status: number; url: string; headers: Headers; bytes: Uint8Array<ArrayBuffer>; tooLarge?: boolean };

const enc = new TextEncoder();
const dec = new TextDecoder();

function concat(parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

function indexOf(buf: Uint8Array, seq: number[], from = 0) {
  outer: for (let i = from; i <= buf.length - seq.length; i++) {
    for (let j = 0; j < seq.length; j++) if (buf[i + j] !== seq[j]) continue outer;
    return i;
  }
  return -1;
}

function dechunk(body: Uint8Array) {
  const parts: Uint8Array[] = [];
  let pos = 0;
  while (pos < body.length) {
    const lineEnd = indexOf(body, [13, 10], pos);
    if (lineEnd < 0) break;
    const size = parseInt(dec.decode(body.subarray(pos, lineEnd)).split(";")[0].trim(), 16);
    if (!Number.isFinite(size) || size <= 0) break;
    parts.push(body.subarray(lineEnd + 2, Math.min(body.length, lineEnd + 2 + size)));
    pos = lineEnd + 2 + size + 2;
  }
  return concat(parts);
}

async function once(target: URL, ip: string, opts: { deadline: number; maxBytes: number; accept: string; userAgent: string }) {
  const port = Number(target.port || (target.protocol === "https:" ? 443 : 80));
  let conn: Deno.Conn | Deno.TlsConn | null = null;
  const timer = setTimeout(() => { try { conn?.close(); } catch { /* closed */ } }, Math.max(1, opts.deadline - Date.now()));
  try {
    const raw = await Deno.connect({ hostname: ip, port });
    conn = raw;
    if (target.protocol === "https:") conn = await Deno.startTls(raw, { hostname: target.hostname });
    const path = `${target.pathname || "/"}${target.search}`;
    await conn.write(enc.encode(`GET ${path} HTTP/1.1\r\nHost: ${target.host}\r\nUser-Agent: ${opts.userAgent}\r\nAccept: ${opts.accept}\r\nAccept-Encoding: identity\r\nConnection: close\r\n\r\n`));
    const parts: Uint8Array[] = [];
    let size = 0, tooLarge = false;
    const limit = opts.maxBytes + 65_536; // body cap + room for headers
    const chunk = new Uint8Array(65_536);
    while (true) {
      let n: number | null;
      // Many servers close without a TLS close_notify; treat that as end of response.
      try { n = await conn.read(chunk); } catch (e) { if (parts.length && (e as Error)?.name === "UnexpectedEof") break; throw e; }
      if (n === null) break;
      parts.push(chunk.slice(0, n));
      size += n;
      if (size > limit) { tooLarge = true; break; }
    }
    const all = concat(parts);
    const headEnd = indexOf(all, [13, 10, 13, 10]);
    if (headEnd < 0) return null;
    const lines = dec.decode(all.subarray(0, headEnd)).split("\r\n");
    const status = Number(lines[0].split(" ")[1]) || 0;
    const headers = new Headers();
    for (const line of lines.slice(1)) {
      const i = line.indexOf(":");
      if (i > 0) { try { headers.append(line.slice(0, i).trim(), line.slice(i + 1).trim()); } catch { /* invalid header */ } }
    }
    let body = all.subarray(headEnd + 4);
    if ((headers.get("transfer-encoding") || "").toLowerCase().includes("chunked")) body = dechunk(body);
    if (body.length > opts.maxBytes) tooLarge = true;
    const bytes = new Uint8Array(body.subarray(0, opts.maxBytes));
    return { status, headers, bytes, tooLarge };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    try { conn?.close(); } catch { /* closed */ }
  }
}

export async function fetchPublic(url: string, opts: { timeoutMs?: number; maxBytes?: number; accept?: string; userAgent?: string } = {}): Promise<PublicFetchResult> {
  const { timeoutMs = 5000, maxBytes = 2_000_000, accept = "*/*", userAgent = "UseWokBot/1.0 (+https://usewok.com)" } = opts;
  const deadline = Date.now() + timeoutMs;
  const fail = (status = 0, at = url): PublicFetchResult => ({ ok: false, status, url: at, headers: new Headers(), bytes: new Uint8Array() });
  let current = url;
  for (let redirects = 0; redirects < 4; redirects++) {
    try {
      if (Date.now() >= deadline || !directoryIdentity(current)) return fail(0, current);
      const target = new URL(current);
      target.hostname = target.hostname.replace(/\.$/, "");
      const addresses = await Promise.all([
        Deno.resolveDns(target.hostname, "A").catch(() => [] as string[]),
        Deno.resolveDns(target.hostname, "AAAA").catch(() => [] as string[]),
      ]);
      const ips = addresses.flat();
      if (!ips.length || ips.some((ip) => !publicAddress(ip))) return fail(0, current);
      const ip = ips.find((a) => !a.includes(":")) ?? ips[0];
      const res = await once(target, ip, { deadline, maxBytes, accept, userAgent });
      if (!res) return fail(0, current);
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const next = res.headers.get("location");
        if (!next) return fail(res.status, current);
        current = new URL(next, target).toString();
        continue;
      }
      return { ok: res.status >= 200 && res.status < 300, status: res.status, url: current, headers: res.headers, bytes: res.bytes, tooLarge: res.tooLarge };
    } catch { return fail(0, current); }
  }
  return fail(0, current);
}

export const textOf = (r: PublicFetchResult) => dec.decode(r.bytes);
