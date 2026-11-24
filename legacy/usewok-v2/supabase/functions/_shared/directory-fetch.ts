import { directoryIdentity, publicAddress } from './directory-rules.js';
import { Agent, fetch as pinnedFetch } from 'npm:undici@6.21.3';

const deadline = <T>(work: Promise<T>, ms: number) => {
  let timer: number | undefined;
  return Promise.race([work, new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Website took too long to respond')), ms); })]).finally(() => clearTimeout(timer));
};
// The Node-compat pinned client sometimes stalls in the edge runtime. Fall back to the native client,
// which still only runs after every resolved address was checked as public (same redirect re-checks).
export async function safeDirectoryFetch(value: string, maxBytes = 1000000) {
  try { return await deadline(pinnedDirectoryFetch(value, maxBytes, true), 8000); }
  catch (e) { if (!(e instanceof Error) || !/too long/.test(e.message)) throw e; }
  return await deadline(pinnedDirectoryFetch(value, maxBytes, false), 12000);
}

async function pinnedDirectoryFetch(value: string, maxBytes: number, pinned: boolean) {
  let current = value;
  for (let redirects = 0; redirects < 4; redirects++) {
    if (!directoryIdentity(current)) throw new Error('Only public websites can be fetched');
    const url = new URL(current);
    url.hostname=url.hostname.replace(/\.$/,'');
    const addresses = await Promise.all([Deno.resolveDns(url.hostname,'A').catch(() => []),Deno.resolveDns(url.hostname,'AAAA').catch(() => [])]);
    const ips = addresses.flat();
    if (!ips.length || ips.some((ip) => !publicAddress(ip))) throw new Error('Private network access denied');
    // Pin the socket DNS answer, retaining the original host for TLS and HTTP.
    const selected=ips.find((ip)=>!ip.includes(':'))||ips[0];
    const family=selected.includes(':')?6:4;
    const dispatcher=new Agent({connect:{lookup:(_host,options,callback)=>{
      if(options.all)callback(null,[{address:selected,family}]);else callback(null,selected,family);
    }}});
    let res;
    const init:any={redirect:'manual',signal:AbortSignal.timeout(10000),headers:{'User-Agent':'UseWokDirectory/1.0 (+https://usewok.com/directory)','Accept-Encoding':pinned?'identity':'gzip, deflate'}};
    try {res = pinned ? await pinnedFetch(url,{dispatcher,redirect:'manual',signal:AbortSignal.timeout(10000),headers:{'User-Agent':'UseWokDirectory/1.0 (+https://usewok.com/directory)','Accept-Encoding':'identity'}}) : await fetch(url,init);}catch(e){await dispatcher.close();throw e;}
    try {
    if ([301,302,303,307,308].includes(res.status)) {
      const next = res.headers.get('location'); await res.body?.cancel();
      if (!next) throw new Error('Invalid redirect'); current = new URL(next,url).toString(); continue;
    }
    if (!res.ok) {await res.body?.cancel(); throw new Error(`Website unavailable (${res.status})`);}
    if (Number(res.headers.get('content-length') || 0) > maxBytes) {await res.body?.cancel();throw new Error('Website response too large');}
    const reader = res.body?.getReader(); if (!reader) throw new Error('Empty response');
    const parts: Uint8Array[] = []; let size = 0;
    while (true) {const {done,value:chunk} = await reader.read(); if(done) break; size += chunk.byteLength; if(size>maxBytes) {await reader.cancel(); throw new Error('Website response too large');} parts.push(chunk);}
    const bytes = new Uint8Array(size); let at=0; for(const p of parts) {bytes.set(p,at); at+=p.byteLength;}
    return {bytes,url:current,type:res.headers.get('content-type')||''};
    } finally { await dispatcher.close(); }
  }
  throw new Error('Too many redirects');
}

const decode = (s: string) => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n)));
export function directoryMetadata(html: string, base: string) {
  const metas: Record<string,string> = {};
  for(const tag of html.match(/<meta\b[^>]*>/gi)||[]) {
    const attrs: Record<string,string>={}; for(const m of tag.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)) attrs[m[1].toLowerCase()]=decode(m[2]);
    const name=attrs.property||attrs.name; if(name && attrs.content) metas[name.toLowerCase()]=attrs.content;
  }
  const iconTag=(html.match(/<link\b[^>]*>/gi)||[]).find((s)=>/rel=["'][^"']*(apple-touch-icon|icon)/i.test(s));
  const icon=iconTag?.match(/href=["']([^"']+)/i)?.[1];
  const resolved=(s?:string)=>{try{return s?new URL(s,base).toString():null;}catch{return null;}};
  return {title:(metas['og:title']||decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'')).slice(0,200),
    description:(metas['og:description']||metas.description||'').slice(0,1800),
    image:resolved(metas['og:image']),logo:resolved(icon||'/favicon.ico')};
}