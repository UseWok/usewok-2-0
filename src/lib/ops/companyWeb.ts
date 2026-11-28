// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
import {publicEmails} from './companyPublicEmail';
const decode = s => String(s || '').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(Number(n),1114111)));
export const cleanText = s => decode(s).replace(/\s+/g,' ').replace(/\s+([,.;:!?])/g,'$1').trim();
export function publicUrl(raw,base) {
 const u = new URL(raw,base); const h=u.hostname.toLowerCase();
 if (!['http:','https:'].includes(u.protocol) || u.username || u.password || (u.port && !['80','443'].includes(u.port)) || !/^[a-z0-9.-]+\.[a-z]{2,63}$/.test(h) || /(^|\.)(localhost|local|internal|lan|test|invalid)$/.test(h)) throw new Error('Only public company website URLs are allowed.');
 u.hash=''; return u;
}
function publicAddress(ip){
 if(ip.includes(':')) return /^[23][0-9a-f]{3}:/i.test(ip) && !/^2001:(db8|0):/i.test(ip) && !/^2002:/i.test(ip);
 const p=ip.split('.').map(Number);return p.length===4 && p.every(n=>Number.isInteger(n)&&n>=0&&n<=255) && ![0,10,127].includes(p[0]) && p[0]<224 && !(p[0]===169&&p[1]===254) && !(p[0]===172&&p[1]>=16&&p[1]<=31) && !(p[0]===192&&(p[1]===168||p[1]===0||p[1]===2)) && !(p[0]===100&&p[1]>=64&&p[1]<=127) && !(p[0]===198&&(p[1]===18||p[1]===19||p[1]===51)) && !(p[0]===203&&p[1]===0);
}
async function checkHost(host){
 const answers=await Promise.all(['A','AAAA'].map(async type=>{const r=await fetch(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=${type}`,{signal:AbortSignal.timeout(7000)});if(!r.ok)throw new Error('Website DNS could not be checked.');return (await r.json()).Answer || [];}));
 const ips=answers.flat().filter(a=>[1,28].includes(a.type)).map(a=>a.data);
 if(!ips.length || ips.some(ip=>!publicAddress(ip)))throw new Error('Website does not resolve to a public address.');
}
export async function readLimited(response,limit,truncate=false){
  if(!truncate && Number(response.headers.get('content-length'))>limit){await response.body?.cancel();throw new Error('Website response exceeds the research size limit.');}
  const reader=response.body.getReader();let total=0;const chunks=[];
  while(true){const {done,value}=await reader.read();if(done)break;const remaining=limit-total;if(value.length>remaining){if(!truncate){await reader.cancel();throw new Error('Website response exceeds the research size limit.');}chunks.push(value.slice(0,remaining));total=limit;await reader.cancel();break;}chunks.push(value);total+=value.length;if(total===limit){await reader.cancel();break;}}
  const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return bytes;
 }
export async function fetchPublic(raw,{limit=2500000,kind='html',host}={}){
 let u=publicUrl(raw);
 for(let i=0;i<4;i++){
  if(host && u.hostname.replace(/^www\./,'')!==host.replace(/^www\./,''))throw new Error('Research page redirected away from the official website.');
  await checkHost(u.hostname);
  const r=await fetch(u.href,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'UseWok-CompanyResearch/1.0','Accept':kind==='html'?'text/html':'image/*'}});
  if([301,302,303,307,308].includes(r.status)){u=publicUrl(r.headers.get('location'),u.href);continue;}
  if(!r.ok)throw new Error(`Official website returned HTTP ${r.status}.`);
  const type=(r.headers.get('content-type') || '').split(';')[0].toLowerCase();
  if(kind==='html' && !['text/html','application/xhtml+xml'].includes(type))throw new Error('The company page is not HTML.');
  return {url:u.href,type,bytes:await readLimited(r,limit,kind==='html')};
 }
 throw new Error('Too many website redirects.');
}
export const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),decode(m[2] ?? m[3])]));
export function parsePage(raw,url){
 const markup=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ');
 const brandRanges=[...markup.matchAll(/<(header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi)].map(m=>[m.index,m.index+m[0].length]);
 const text=cleanText(raw.replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ')).slice(0,12000);
 const links=[...markup.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)].map(m=>{const a=attributes(m[0]);try{return {url:publicUrl(a.href,url).href,label:cleanText(m[0].replace(/<[^>]+>/g,' ')),tag:m[0].slice(0,1400),brand_context:brandRanges.some(([start,end])=>m.index>=start&&m.index<end)};}catch{return null;}}).filter(Boolean);
 const meta=[...markup.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(m=>({...attributes(m[0]),tag:m[0]}));
 const metadata=meta.filter(m=>m.content && /description|title|site_name/.test(m.property || m.name || '')).map(m=>cleanText(m.content)).join(' ');
 const logos=[];
 const siteName=meta.find(m=>m.property==='og:site_name')?.content?.toLowerCase();
 for(const m of raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{const data=JSON.parse(m[1]);const walk=(node,depth=0)=>{if(!node||typeof node!=='object'||depth>5)return;if(/Organization|Corporation|Brand/.test(String(node['@type']))&&node.logo && ((typeof node.url==='string' && new URL(node.url,url).hostname===new URL(url).hostname) || (siteName && String(node.name || '').toLowerCase()===siteName))){const image=typeof node.logo==='string'?node.logo:node.logo.url || node.logo.contentUrl;if(image)logos.push({url:image,source:url,rank:0,evidence:'Official structured company logo metadata'});}for(const v of Object.values(node))if(typeof v==='object')Array.isArray(v)?v.slice(0,30).forEach(n=>walk(n,depth+1)):walk(v,depth+1);};walk(data);}catch{}
 }
 for(const m of markup.matchAll(/<img\b[^>]*>/gi)){const a=attributes(m[0]);const src=a.src || a['data-src'];if(src && /logo|brandmark|wordmark/i.test([src,a.alt,a.id,a.class].join(' ')) && !/customer|partner|testimonial|integration|sponsor|avatar|user|profile/i.test([src,a.alt,a.class].join(' ')))logos.push({url:src,source:url,rank:1,evidence:m[0].slice(0,1000)});}
 for(const m of meta)if(m.content && /image/.test(m.property || m.name || '') && /logo|wordmark|brandmark/i.test(m.content))logos.push({url:m.content,source:url,rank:2,evidence:m.tag});
 // A social-preview banner or application icon is not proof of the official logo.
 // Only identified brand marks and official organization metadata are candidates.
 for(const link of links){
  const linked=new URL(link.url);const current=new URL(url);
  if(link.brand_context && linked.origin===current.origin && ['/','/index.html','/index.htm'].includes(linked.pathname)){
   const img=link.tag.match(/<img\b[^>]*>/i);if(img){const a=attributes(img[0]);if(a.src && !/customer|partner|testimonial|integration|sponsor/i.test([a.src,a.alt,a.class].join(' ')))logos.push({url:a.src,source:url,rank:1,evidence:link.tag});}
  }
 }
 const icon=meta.find(m=>/icon/i.test(m.rel || '')&&m.href);
 const screenshots=[...markup.matchAll(/<img\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>a.src && /screenshot|product preview|dashboard preview/i.test(a.alt || '')).slice(0,2).map(a=>({url:a.src,source:url,evidence:a.alt}));
 return {url,text:cleanText(metadata+' '+text),links,logos,screenshots,favicon:icon?.href,public_emails:publicEmails(markup,cleanText)};
}
export async function collectCompanyPages(website){
 const home=await fetchPublic(website);const origin=new URL(home.url);const page=parsePage(new TextDecoder().decode(home.bytes),home.url);
 const chosen=[...new Set(page.links.filter(l=>new URL(l.url).origin===origin.origin && /\/(pricing|about|features|product|company|press|launch|how-it-works|how|mission|solutions|platform|our-story|story|overview|what-we-do|why|team|faq|demo|blog|resources|docs|api|integrations|use-cases|customers|case-studies|changelog|updates)(\/|$|\?|-)/i.test(new URL(l.url).pathname)).map(l=>l.url))].slice(0,10);
 const contacts=page.links.filter(l=>new URL(l.url).origin===origin.origin&&/contact|support/i.test(new URL(l.url).pathname+' '+l.label)).map(l=>l.url).slice(0,2);
 const legal=page.links.filter(l=>new URL(l.url).origin===origin.origin&&/terms|legal|mentions|cgu|impressum/i.test(new URL(l.url).pathname+' '+l.label)).map(l=>l.url).slice(0,2);
 // Direct path probing: try common pages that may not be linked in navigation.
 const existingPaths=new Set([home.url,...chosen,...contacts,...legal].map(u=>{try{return new URL(u).pathname.toLowerCase();}catch{return '';}}));
 const probed=['/about','/about-us','/pricing','/team','/contact','/faq','/blog','/features'].filter(p=>!existingPaths.has(p.toLowerCase())).map(p=>new URL(p,origin.origin).href).slice(0,4);
 const urls=[...new Set([...chosen,...contacts,...legal,...probed])].slice(0,14),extra=[];
 for(let i=0;i<urls.length;i+=5)extra.push(...await Promise.allSettled(urls.slice(i,i+5).map(async url=>{const r=await fetchPublic(url,{host:origin.hostname});return parsePage(new TextDecoder().decode(r.bytes),r.url);})));
 const fetched=[page,...extra.filter(r=>r.status==='fulfilled').map(r=>r.value)];
 const followLegal=[...new Set(fetched.flatMap(p=>p.links).filter(l=>new URL(l.url).origin===origin.origin&&/terms|legal|mentions|cgu|impressum/i.test(new URL(l.url).pathname+' '+l.label)).map(l=>l.url))].filter(url=>!fetched.some(p=>p.url===url)&&!urls.includes(url)).slice(0,Math.min(3,15-fetched.length));
 const legalPages=await Promise.allSettled(followLegal.map(async url=>{const r=await fetchPublic(url,{host:origin.hostname});return parsePage(new TextDecoder().decode(r.bytes),r.url);}));
 return [...fetched,...legalPages.filter(r=>r.status==='fulfilled').map(r=>r.value)];
}
export async function storeOfficialLogo(base44,pages){
 const candidates=pages.flatMap(p=>p.logos).sort((a,b)=>a.rank-b.rank).slice(0,4);const tried=new Set();
 for(const candidate of candidates){
  try{
   const url=publicUrl(candidate.url,candidate.source).href;if(tried.has(url))continue;tried.add(url);
   const r=await fetchPublic(url,{kind:'image',limit:2000000});
   if(!['image/png','image/jpeg','image/webp','image/gif','image/svg+xml'].includes(r.type))continue;
   if(r.type==='image/svg+xml'){const svg=new TextDecoder().decode(r.bytes);const refs=[...svg.matchAll(/(?:href|src)\s*=\s*["']([^"']*)["']/gi)].map(m=>m[1].trim());const css=[...svg.matchAll(/url\s*\(([^)]*)\)/gi)].map(m=>m[1].trim().replace(/^["']|["']$/g,''));if(!/<svg[\s>]/i.test(svg)||/<script|<foreignObject|<!DOCTYPE|<!ENTITY|\bon\w+\s*=|@import|<iframe|<object|<embed/i.test(svg) || [...refs,...css].some(ref=>!ref.startsWith('#')))continue;}
   const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/svg+xml':'svg'}[r.type];
   const {file_uri}=await base44.integrations.Core.UploadPrivateFile({file:new File([r.bytes],`official-logo.${ext}`,{type:r.type})});
   return {logo_asset:file_uri,logo_url:r.url,logo_source_url:candidate.source,logo_status:'STORED',evidence:candidate.evidence};
  }catch{}
 }
 // Never promote favicons or generic Open Graph images to an approved logo.
 return {logo_status:'NOT_FOUND',logo_error:'Aucun logo officiel identifié avec certitude. Joignez le fichier officiel ; aucun logo générique ne sera substitué.'};
}