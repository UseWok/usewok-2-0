import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SEO_ORIGIN, readSeo, noindex, isPrivateSeoPath } from '../src/lib/seo-policy.js';
import { privateRoutePaths } from './private-seo.ts';
import { fetchSeoText } from './seo-fetch.ts';

const decode = (text: string) => text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export function sitemapUrls(xml: string): string[] { return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m => decode(m[1].trim())); }
export function robotsAllows(text: string, path: string, agent = '*') {
  const groups: { agents: string[]; rules: {allow:boolean; path:string}[] }[] = [];
  let current: typeof groups[number] | null = null;
  for (const line of text.split(/\r?\n/)) {
    const match = line.replace(/#.*/, '').trim().match(/^([^:]+):\s*(.*)$/);
    if (!match) continue;
    const key=match[1].toLowerCase(), value=match[2].trim();
    if (key==='user-agent') {
      if (!current || current.rules.length) { current={agents:[],rules:[]};groups.push(current); }
      current.agents.push(value.toLowerCase());
    } else if (current && ['allow','disallow'].includes(key) && value) current.rules.push({allow:key==='allow',path:value});
  }
  const specific=groups.filter(g=>g.agents.some(a=>a!=='*'&&agent.toLowerCase().includes(a)));
  const rules=(specific.length?specific:groups.filter(g=>g.agents.includes('*'))).flatMap(g=>g.rules);
  const matches=rules.filter(r=>new RegExp('^'+r.path.split('*').map(part=>part.replace(/[.+?^{}()|[\]\\]/g,'\\$&')).join('.*').replace(/\\\$$/,'$')).test(path)).sort((a,b)=>b.path.length-a.path.length||Number(b.allow)-Number(a.allow));
  return matches[0]?.allow ?? true;
}
export function pageIssues(url: string, status: number, html: string, headers: Headers, robots: string) {
  const issues: string[]=[];
  if(status!==200)issues.push(status>=300&&status<400?`redirect HTTP ${status}`:`HTTP ${status}`);
  const seo=readSeo(html);
  if(seo.redirect)issues.push('HTML redirect');
  if(seo.canonicals.length!==1)issues.push(`${seo.canonicals.length} canonical tags`);
  for(const value of seo.canonicals){try{const canonical=new URL(decode(value));if(canonical.origin!==SEO_ORIGIN)issues.push('canonical on another domain');if(canonical.href!==url)issues.push('canonical not self-referencing');}catch{issues.push('invalid canonical');}}
  if(seo.noindex||noindex(headers.get('x-robots-tag')))issues.push('noindex meta/header');
  if(!headers.get('content-type')?.includes('text/html'))issues.push('not an HTML page');
  const path=new URL(url).pathname;
  for(const agent of ['*','Googlebot','Bingbot'])if(!robotsAllows(robots,path,agent))issues.push(`robots blocks ${agent}`);
  if(/usewok\.lovable\.app/i.test(html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0]||''))issues.push('template domain in head');
  return [...new Set(issues)];
}
export function privatePageIssues(status: number, html: string, headers: Headers, robots: string, path: string) {
  if ([401,403,404,410].includes(status) || status >= 300 && status < 400) return [];
  const issues: string[] = [];
  if (status !== 200) issues.push(`private page HTTP ${status}`);
  if (!readSeo(html).noindex && !noindex(headers.get('x-robots-tag'))) issues.push('private page missing static noindex');
  for (const agent of ['Googlebot','Bingbot']) if (!robotsAllows(robots,path,agent)) issues.push(`robots prevents ${agent} reading noindex`);
  return issues;
}
export function discoveryIssues(urls: string[], html: string) {
  const linked = new Set([...html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["']/gi)].map(match => {
    try { return new URL(decode(match[1]), SEO_ORIGIN).href; } catch { return ''; }
  }));
  return urls.filter(url => /\/(blog|directory)\//.test(new URL(url).pathname) && !linked.has(url));
}
export function variantIssues(canonical: string, status: number, html: string) {
  if ([301,302,307,308,404,410].includes(status)) return [];
  const seo=readSeo(html);
  if (status !== 200) return [`variant HTTP ${status}`];
  return seo.canonicals.length === 1 && seo.canonicals[0] === canonical ? [] : ['duplicate variant has incorrect canonical'];
}
export async function validateProduction({origin=SEO_ORIGIN,dir=null,report=null,privatePaths=privateRoutePaths(readFileSync(resolve('src/App.jsx'),'utf8'))}:{origin?:string;dir?:string|null;report?:string|null;privatePaths?:string[]}={}) {
  const issues: {url:string;issues:string[]}[]=[];
  const read=async(path:string)=>{
    if(dir){const relative=path==='/'?'index.html':path.replace(/^\//,'');const candidates=path==='/'||/\.(html|xml|txt)$/.test(path)?[relative]:[`${relative}/index.html`,`${relative}.html`];const file=candidates.map(p=>resolve(dir,p)).find(existsSync);return file?{status:200,html:readFileSync(file,'utf8'),headers:new Headers({'content-type':path.endsWith('.xml')?'application/xml':path.endsWith('.txt')?'text/plain':'text/html'})}:{status:404,html:'',headers:new Headers()};}
    const url=`${origin}${path}`;
    const {response,body}=await fetchSeoText(url,{headers:{'User-Agent':'UseWok-Production-SEO-Validator/1.0'}},{label:`SEO validation URL ${url}`});
    return {status:response.status,html:body,headers:response.headers};
  };
  const sitemap=await read('/sitemap.xml'),robots=await read('/robots.txt');
  if(sitemap.status!==200)issues.push({url:`${origin}/sitemap.xml`,issues:[`HTTP ${sitemap.status}`]});
  if(robots.status!==200)issues.push({url:`${origin}/robots.txt`,issues:[`HTTP ${robots.status}`]});
  if(!robots.html.split(/\r?\n/).some(line=>line.trim()===`Sitemap: ${SEO_ORIGIN}/sitemap.xml`))issues.push({url:`${origin}/robots.txt`,issues:['missing production Sitemap directive']});
  const urls=sitemapUrls(sitemap.html);
  if(!urls.length)issues.push({url:`${origin}/sitemap.xml`,issues:['empty sitemap']});
  const seen=new Set<string>();let checked=0;
  const queue=[...urls];
  await Promise.all(Array.from({length:6},async()=>{while(queue.length){const url=queue.shift();if(!url)break;try{
    const parsed=new URL(url);if(parsed.origin!==SEO_ORIGIN||parsed.search||parsed.hash)issues.push({url,issues:['invalid main-sitemap URL']});
    if(seen.has(url)){issues.push({url,issues:['duplicate sitemap URL']});continue;}seen.add(url);
    if(isPrivateSeoPath(parsed.pathname))issues.push({url,issues:['private/auth/duplicate route']});
    const page=await read(parsed.pathname);const errors=pageIssues(url,page.status,page.html,page.headers,robots.html);if(errors.length)issues.push({url,issues:errors});checked++;
  }catch(error){issues.push({url,issues:[error instanceof Error?error.message:String(error)]});}}}));
  let privateChecked=0;
  await Promise.all(privatePaths.map(async path => {
    try { const page=await read(path);const errors=dir&&page.status===404?['missing built private entry']:privatePageIssues(page.status,page.html,page.headers,robots.html,path);if(errors.length)issues.push({url:`${origin}${path}`,issues:errors});privateChecked++; }
    catch(error){issues.push({url:`${origin}${path}`,issues:[String(error)]});}
  }));
  const indexHtml: string[]=[];
  for(const path of ['/blog','/directory'])if(urls.includes(`${SEO_ORIGIN}${path}`))indexHtml.push((await read(path)).html);
  // Unfeatured articles are intentionally absent from /blog (featured-only listing) and are discovered via sitemap; report without blocking.
  const undiscovered=discoveryIssues(urls,indexHtml.join('\n'));
  if(undiscovered.length)console.warn(`Discovery notice: ${undiscovered.length} sitemap URLs not linked from blog/directory index (sitemap-discovered, e.g. unfeatured articles)`);
  let variantsChecked=0;
  for(const url of [urls[0],urls.find(url=>url.includes('/blog/')),urls.find(url=>url.includes('/directory/'))].filter((url):url is string=>Boolean(url))) {
    const path=new URL(url).pathname;
    const variants=dir?[]:[`${path}?utm_source=seo-validation`];
    if(path !== '/')variants.push(`${path}.html`,`${path}/index.html`);
    for(const variant of variants){try{const page=await read(variant);const errors=variantIssues(url,page.status,page.html);if(errors.length)issues.push({url:`${origin}${variant}`,issues:errors});variantsChecked++;}catch(error){issues.push({url:`${origin}${variant}`,issues:[String(error)]});}}
  }
  const result={target:dir?`built files: ${dir}`:origin,checked,privateChecked,variantsChecked,failed:issues.length,issues};
  if(report)writeFileSync(report,JSON.stringify(result,null,2));
  console.log(`SEO validation: ${result.target} — ${checked} public URLs, ${privateChecked} private entries, ${variantsChecked} variants checked, ${issues.length} failures`);
  for(const row of issues)console.log(`FAIL ${row.url}: ${row.issues.join('; ')}`);
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const value=(flag:string)=>{const index=process.argv.indexOf(flag);return index>=0?process.argv[index+1]:undefined;};
 const result=await validateProduction({origin:value('--origin'),dir:value('--dir'),report:value('--report')});
 if(result.failed)process.exitCode=1;
}