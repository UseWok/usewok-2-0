import {existsSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import { directoryDocument } from '../supabase/functions/_shared/directory-document.ts';
import { resolveCloudBuildSettings, type CloudBuildSettings } from './cloud-build-settings.ts';
import { cleanSeoHead } from '../src/lib/seo-policy.js';
import { fetchSeoText } from './seo-fetch.ts';
const MAX_PRERENDER_PAGES = 5000;

export async function fetchDirectoryPages(settings: CloudBuildSettings = resolveCloudBuildSettings()){
  try {
    const url=settings.VITE_SUPABASE_URL,key=settings.VITE_SUPABASE_PUBLISHABLE_KEY;
    if(!url||!key){console.warn('[directory-prerender] Public connection settings missing');return null;}
    const rows=[];
    for(let offset=0;offset<MAX_PRERENDER_PAGES;offset+=1000){
      const {response:res,body}=await fetchSeoText(`${url}/rest/v1/client_directory_listings?select=slug,name,website_url,domain,tagline,description,category,logo_url,image_url,published_at,updated_at&status=eq.published&published_at=lte.${new Date().toISOString()}&order=slug.asc&limit=1000&offset=${offset}`,{headers:{apikey:key}},{label:`Published directory source at offset ${offset}`});
      if(!res.ok){console.warn(`[directory-prerender] Published listings request failed (HTTP ${res.status})`);return null;}
      const page=JSON.parse(body);
      if(!Array.isArray(page)){console.warn('[directory-prerender] Invalid published listings response');return null;}
      rows.push(...page.slice(0,MAX_PRERENDER_PAGES-rows.length));if(page.length<1000)break;
    }
    return rows;
  }catch(error){console.warn(error instanceof Error ? error.message : '[directory-prerender] Published listings request failed');return null;}
}
export function directoryPrerenderPlugin(settings: CloudBuildSettings = resolveCloudBuildSettings()){
  let outDir='dist';
  return {name:'usewok-directory-prerender',apply:'build' as const,configResolved(config:{root:string;build:{outDir:string}}){outDir=resolve(config.root,config.build.outDir);},async closeBundle(){
    const target=settings.VITE_SUPABASE_URL||'';
    if(process.env.USEWOK_IMPORT==='1'||!target||target.includes('insnzavveznkcwyzluvg.supabase.co')){console.log('[directory-prerender] no isolated directory backend configured; generation skipped');return;}
    const rows=await fetchDirectoryPages(settings);if(!rows)throw new Error('Directory data unavailable; refusing to publish missing pages');
    const templatePath=resolve(outDir,'index.html');if(!existsSync(templatePath))return;
    const assets=readFileSync(templatePath,'utf8').match(/<(script\b[^>]*src=["'][^"']+["'][^>]*>[\s\S]*?<\/script>|link\b[^>]*href=["'][^"']+\.css["'][^>]*>)/g)?.join('\n')||'';
    const write=(path:string,listing:unknown=null)=>{
      const document=directoryDocument(rows,listing).replace('</head>',`${assets}</head>`).replace('<body>','<body><div id="root">').replace('</body>','</div></body>');
      const canonical=path==='directory/index.html'||path==='directory.html'?'https://usewok.com/directory':`https://usewok.com/${path.replace(/\/index\.html$|\.html$/,'')}`;
      const html=cleanSeoHead(document,canonical);
      const file=resolve(outDir,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,html);
    };
    write('directory/index.html');write('directory.html');
    for(const r of rows.slice(0,MAX_PRERENDER_PAGES)){if(!/^[a-z0-9-]+$/.test(r.slug))continue;write(`directory/${r.slug}/index.html`,r);write(`directory/${r.slug}.html`,r);}
    console.log(`[directory-prerender] ${Math.min(rows.length,MAX_PRERENDER_PAGES)} product pages written`);
  }};
}