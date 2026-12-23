import { serveStaticPage } from '@/lib/static-page';
import { CATALOG,GROUPS,byId } from '@/lib/integrations-catalog';
import {logo} from '@/lib/integrations-pane';
import { defaultGuide } from '@/lib/integration-guides';
import { redirectUri } from '@/lib/oauth-providers.server';
import {guideFields} from '@/lib/guide-fields.server';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const https=s=>/^https:\/\//i.test(s||'');
const pageLink=(id,title,current)=>`<a class="legal_link ${current?'w--current':''}" href="${id?'/docs/'+encodeURIComponent(id):'/docs'}" ${current?'aria-current="page"':''}>${esc(title)}</a>`;
function media(m){
  if(!https(m.url))return '';
  const attrs=`src="${esc(m.url)}" style="max-width:100%;height:auto;border-radius:1em"`;
  return `<figure>${m.kind==='video'?`<video controls playsinline preload="none" ${attrs}></video>`:`<img loading="lazy" decoding="async" alt="${esc(m.caption)}" ${attrs}>`}<figcaption>${esc(m.caption)}</figcaption></figure>`;
}
function article(p,g){
  const steps=g.body.split(/\n+/).filter(Boolean).map(s=>`<li><p>${esc(s)}</p></li>`).join('');
  const note=p.group==='cms'?'In Strategist, right-click an approved article marked Scheduled. Choose Publish to blog, select the destination, then click Publish now only when ready. If it stays pending, check the blog before sending again. Once the page is visible while signed out, choose Check live URL and paste the article link. The page must show the article title.':p.group==='social'?'Check the account shown under Manage. A connected account is not a posted message. This guide covers authorization, not automatic social delivery.':'Check your account under Manage. Search data is read-only.';
  return `<div class="flex-col gap-12"><h1 class=h2>${esc(g.title)}</h1><p class=text-fade>Documentation / ${GROUPS.find(x=>x.id===p.group).title}</p></div><div class=u-border></div><div class="rich-text w-richtext"><p>As a workspace owner or admin, open Settings → Integrations → ${esc(p.name)}.</p>${g.disabled?'<p><strong>New connections are currently paused.</strong></p>':''}<h3>${p.fields?'Prepare your connection':'Connect '+esc(p.name)}</h3><ol>${steps}</ol>${p.fields?guideFields(p,esc):''}${p.id==='linkedin'?`<p><strong>Authorized redirect URL</strong><br>${esc(redirectUri(p.id))}</p>`:''}${(g.media||[]).map(media).join('')}<h3>Check the result</h3><p>${note}</p>${https(g.source)?`<p><a href="${esc(g.source)}" target="_blank" rel="noopener noreferrer">Official documentation ↗</a></p>`:''}</div>`;
}
const style=`<style>.legal_layout .legal_nav{max-height:calc(100dvh - 10em);overflow:auto;overscroll-behavior:contain;padding:4px}.legal_nav strong{margin-top:1em}.legal_nav strong:first-child{margin:0}.legal_content{min-width:0;overflow-wrap:anywhere}.legal_layout .legal_link.w--current,.legal_content a{color:var(--brand,#7c5cff)}@media(max-width:991px){.legal_layout .legal_nav{position:static;max-height:none;flex-flow:row nowrap;overflow-x:auto;white-space:nowrap;gap:1.25em}.legal_nav>*{flex:none}.legal_nav strong{display:none}.legal_layout{display:flex;flex-direction:column}.legal_layout .legal_nav{width:100%}}</style><script>document.addEventListener('DOMContentLoaded',()=>{const n=document.querySelector('.legal_nav'),a=n?.querySelector('[aria-current]');if(a){if(n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-n.offsetLeft-8;else n.scrollTop=a.offsetTop-n.clientHeight/2}})</script>`;
export async function docsPage({request,params,context}){
  const url=new URL(request.url),legacy=byId(params.provider);
  if(legacy)return new Response(null,{status:302,headers:{location:'/docs?integration='+legacy.id}});
  const store=context.getBase44().entities.IntegrationGuide;
  const [shell,rows]=await Promise.all([serveStaticPage(new Request(request.url,{headers:{'accept-language':request.headers.get('accept-language')||'en','host':request.headers.get('host')||url.host}}),'/terms-of-service.html',{version:'docs2',headSnippet:style+`<link rel="stylesheet" href="/tt-int3.css?v=2"><style>.guide-grid{--foreground:currentColor;--border:color-mix(in srgb,currentColor 24%,transparent);--background:transparent;--popover:transparent;--ring:var(--brand,#7c5cff);grid-template-columns:repeat(auto-fill,minmax(min(9rem,45%),1fr));margin-block:1em 2em}.legal_content .guide-grid .tt-i3{height:auto;aspect-ratio:1;flex-direction:column;justify-content:center;text-align:center;color:inherit}.guide-grid .tt-i3__name{white-space:normal;line-height:1.3}.guide-grid .tt-i3__dot{display:none}</style>`}),store.list('-updated_date',500)]);
  const pages=rows.filter(r=>r.provider.startsWith('page-')).sort((a,b)=>a.position-b.position);
  const page=pages.find(r=>r.provider===params.provider);
  if(params.provider&&!page)return new Response('Page not found',{status:404});
  const guides=CATALOG.map((p,i)=>({p,g:rows.find(r=>r.provider===p.id)||defaultGuide(p),i})).sort((a,b)=>(a.g.position??a.i+1)-(b.g.position??b.i+1));
  const selected=guides.find(({p})=>p.id===url.searchParams.get('integration'))||guides[0];
  const {p}=selected,g=page||selected.g;
  const nav=`<strong>Documentation</strong>${pageLink('','Integrations',!page)}${pages.map(r=>pageLink(r.provider,r.title,r===page)).join('')}`;
  const detail=url.searchParams.has('integration');
  const picker=`<h1 class=h2>Integrations</h1><div class=u-border></div>${GROUPS.map(group=>`<section><h3>${esc(group.title)}</h3><div class="tt-i3-grid guide-grid">${guides.filter(({p})=>p.group===group.id).map(({p})=>`<a class="tt-i3" href="/docs?integration=${p.id}">${logo(p)}<span class="tt-i3__name">${esc(p.name)}</span></a>`).join('')}</div></section>`).join('')}`;
  const content=page?`<h1 class=h2>${esc(g.title)}</h1><div class=u-border></div><div class="rich-text w-richtext">${g.body.split(/\n+/).map(t=>`<p>${esc(t)}</p>`).join('')}${(g.media||[]).map(media).join('')}${https(g.source)?`<a href="${esc(g.source)}" rel="noopener" target="_blank">Reference ↗</a>`:''}</div>`:detail?`<a class="legal_link" href="/docs">← Integrations</a>`+article(p,g):picker;
  const raw=await shell.text(),start=raw.indexOf('<div class=legal_layout>'),end=raw.indexOf('</section></main>',start);
  if(start<0||end<0)return new Response('Documentation is temporarily unavailable.',{status:503});
  const html=(raw.slice(0,start)+`<div class=legal_layout><nav class=legal_nav aria-label="Integration guides">${nav}</nav><div class=legal_content>${content}</div></div></div>`+raw.slice(end)).replace(/<title>[^<]*<\/title>/i,()=>`<title>${page||detail?esc(g.title):'Integrations'} | UseWok Documentation</title>`).replace(/<link rel=canonical [^>]+>|<meta [^>]*(?:Terms of Service|terms that govern)[^>]*>/gi,'');
  const headers=new Headers(shell.headers);for(const k of ['etag','content-length','content-encoding'])headers.delete(k);headers.set('cache-control','no-store');return new Response(html,{headers});
}