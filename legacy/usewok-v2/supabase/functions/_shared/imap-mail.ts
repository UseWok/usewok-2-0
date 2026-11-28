// Minimal read-only IMAP client (TLS 993) for the IONOS catch-all inbox: finds the newest mail sent to one
// client address and returns its subject, a text snippet, verification codes and links. Never deletes or flags mail.
import { extractVerification } from './directory-engine.js';

const enc = new TextEncoder(), dec = new TextDecoder();
export const IMAP_HOSTS = () => [Deno.env.get('DIRECTORY_IONOS_IMAP_HOST'), 'imap.ionos.fr', 'imap.ionos.com'].filter(Boolean) as string[];

class Imap {
  conn!: Deno.TlsConn; buf = ''; tag = 0;
  async open(host: string) {
    this.conn = await Promise.race([Deno.connectTls({ hostname: host, port: 993 }), new Promise<never>((_, no) => setTimeout(() => no(new Error('imap connect timeout')), 8000))]);
    await this.until((l) => l.startsWith('* OK'), 8000);
  }
  async until(done: (line: string) => boolean, ms = 15000) {
    const out: string[] = []; const end = Date.now() + ms; const chunk = new Uint8Array(65536);
    for (;;) {
      let i;
      while ((i = this.buf.indexOf('\r\n')) >= 0) { const line = this.buf.slice(0, i); this.buf = this.buf.slice(i + 2); out.push(line); if (done(line)) return out; }
      if (Date.now() > end) throw new Error('imap timeout');
      const n = await Promise.race([this.conn.read(chunk), new Promise<null>((r) => setTimeout(() => r(null), Math.max(1, end - Date.now())))]);
      if (n === null) throw new Error('imap closed');
      this.buf += dec.decode(chunk.subarray(0, n));
    }
  }
  async cmd(c: string, ms = 15000) {
    const t = `u${++this.tag}`;
    await this.conn.write(enc.encode(`${t} ${c}\r\n`));
    const lines = await this.until((l) => l.startsWith(`${t} `), ms);
    const status = lines[lines.length - 1].slice(t.length + 1);
    if (!status.startsWith('OK')) throw new Error(`imap ${c.split(' ')[0]} refused`);
    return lines.slice(0, -1).join('\r\n');
  }
  close() { try { this.conn.close(); } catch { /* closed */ } }
}
const quote = (s: string) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

async function session<T>(fn: (c: Imap) => Promise<T>): Promise<T> {
  const user = Deno.env.get('DIRECTORY_IONOS_EMAIL'), pass = Deno.env.get('DIRECTORY_IONOS_PASSWORD');
  if (!user || !pass) throw new Error('IONOS mailbox secrets missing');
  let last: unknown;
  for (const host of IMAP_HOSTS()) {
    const c = new Imap();
    try { await c.open(host); await c.cmd(`LOGIN ${quote(user)} ${quote(pass)}`); await c.cmd('SELECT INBOX'); const r = await fn(c); await c.cmd('LOGOUT').catch(() => {}); return r; }
    catch (e) { last = e; } finally { c.close(); }
  }
  throw last instanceof Error ? last : new Error('imap unavailable');
}

/** Checks that the shared inbox signs in. */
export const checkInbox = () => session(async (c) => { const s = await c.cmd('STATUS INBOX (MESSAGES)'); return { ok: true, messages: Number(s.match(/MESSAGES (\d+)/)?.[1] || 0) }; });

function decodeBody(raw: string) {
  let t = raw.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_m, h) => String.fromCharCode(parseInt(h, 16)));
  t = t.replace(/(?:^|\n)([A-Za-z0-9+/=]{60,}\r?\n)+/g, (block) => { try { return '\n' + dec.decode(Uint8Array.from(atob(block.replace(/\s+/g, '')), (ch) => ch.charCodeAt(0))) + '\n'; } catch { return block; } });
  return t.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi, ' $1 ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ');
}
const header = (h: string, k: string) => (h.match(new RegExp(`^${k}:\\s*(.+(?:\\r?\\n[ \\t].+)*)`, 'im'))?.[1] || '').replace(/\r?\n[ \t]+/g, ' ').trim();

/** Newest mail to `to` received after `sinceMs`, polling up to `waitMs`. */
export async function findMail(to: string, sinceMs: number, waitMs = 45000) {
  const deadline = Date.now() + waitMs;
  const day = new Date(sinceMs - 86400000).toUTCString().split(' ');
  for (;;) {
    const found = await session(async (c) => {
      const ids = (await c.cmd(`UID SEARCH SINCE ${day[1]}-${day[2]}-${day[3]} TO ${quote(to)}`)).match(/\* SEARCH([\d ]*)/)?.[1].trim().split(/\s+/).filter(Boolean) || [];
      for (const uid of ids.slice(-4).reverse()) {
        const raw = await c.cmd(`UID FETCH ${uid} (INTERNALDATE BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE)] BODY.PEEK[TEXT]<0.20000>)`, 20000);
        const when = Date.parse(raw.match(/INTERNALDATE "([^"]+)"/)?.[1] || '');
        if (when && when < sinceMs - 60000) continue;
        const text = decodeBody(raw.split(/BODY\[TEXT\]<0> \{\d+\}\r?\n/)[1] || '');
        return { from: header(raw, 'From'), subject: header(raw, 'Subject'), date: new Date(when || Date.now()).toISOString(), snippet: text.replace(/\s+/g, ' ').slice(0, 900), ...extractVerification(text) };
      }
      return null;
    });
    if (found || Date.now() + 6000 > deadline) return found;
    await new Promise((r) => setTimeout(r, 6000));
  }
}
