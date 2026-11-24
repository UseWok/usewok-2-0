import {createClient} from 'npm:@supabase/supabase-js@2';
import {corsHeaders} from 'npm:@supabase/supabase-js@2/cors';
import {unified} from 'npm:unified@11';
import remarkParse from 'npm:remark-parse@11';
import remarkGfm from 'npm:remark-gfm@4';
import remarkRehype from 'npm:remark-rehype@11';
import rehypeRaw from 'npm:rehype-raw@7';
import rehypeStringify from 'npm:rehype-stringify@10';
import {escapeHtml as esc,plainText,renderArticle} from '../_shared/article-document.ts';
import {blogAccent,blogThemeCss,BLOG_FONTS_URL} from '../_shared/blog-themes.js';
import {BLOG_EXTRA_CSS,BLOG_LAYOUT_CSS,CHAPTER_JS,blogAppearance,blogCustomCss} from '../_shared/blog-custom.js';
import {robotsTxt,slugify} from '../_shared/robots.js';
import {BLOG_THEME_HEAD_JS,BLOG_THEME_JS,blogSchemeCss,blogThemeSwitch} from '../_shared/blog-reader-theme.js';
import {sendTemplateEmail} from '../_shared/transactional-email-templates/send-email.ts';
const sha256=async(v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))).map(b=>b.toString(16).padStart(2,'0')).join('');
const MD={unified,remarkParse,remarkGfm,remarkRehype,rehypeRaw,rehypeStringify};
const EMAIL=/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ICON={
 out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.57l11.1 14.45Z"/></svg>',
 in:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
 fb:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"/></svg>',
 mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
 rss:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>',
};
const day=(v:string)=>new Date(v).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
// Additive page styles for the logo, home-row featured image, tags and the subscribe success band; live theme source stays untouched.
const EXTRA_CSS=BLOG_EXTRA_CSS+BLOG_LAYOUT_CSS;
const brandOf=(blog:any)=>{const name=blog.blog_name||blog.subdomain;return {name,brand:String(name).replace(/\s+blog$/i,'').trim()||name};};
/** Published articles of exactly this blog (owner + workspace + host), newest first. */
async function blogPosts(db:any,blog:any){
 let q=db.from('brand_studio_items').select('*').eq('user_id',blog.user_id).eq('kind','article').eq('status','published').not('published_at','is',null).lte('published_at',new Date().toISOString());
 q=blog.order_id?q.eq('order_id',blog.order_id):q.is('order_id',null);q=blog.free_website_id?q.eq('free_website_id',blog.free_website_id):q.is('free_website_id',null);
 const {data:rows,error}=await q.order('published_at',{ascending:false});if(error)throw error;
 return (rows||[]).filter((p:any)=>p.public_url?.startsWith(`${blog.public_base_url}/`));
}
// Public images: https only (root-relative paths get the blog origin), never an empty alt, eager decode.
const fixImages=(html:string,origin:string,title:string)=>{let n=0;return html.replace(/<img\b[^>]*>/gi,(tag)=>{const src=(tag.match(/\bsrc\s*=\s*"([^"]*)"/i)||tag.match(/\bsrc\s*=\s*'([^']*)'/i)||[])[1]||'';const abs=src.startsWith('/')&&!src.startsWith('//')?origin+src:src;if(!/^https:\/\//i.test(abs))return '';n++;const alt=((tag.match(/\balt\s*=\s*"([^"]*)"/i)||[])[1]||'').trim();const good=alt&&alt.toLowerCase()!=='image'?alt:`${esc(title)}, image ${n}`;const w=(tag.match(/\bwidth\s*=\s*"(\d+)"/i)||[])[1],h=(tag.match(/\bheight\s*=\s*"(\d+)"/i)||[])[1];return `<img src="${abs}" alt="${good}"${w?` width="${w}"`:''}${h?` height="${h}"`:''} loading="eager" decoding="async">`;});};
const ARTICLE_BODY_CSS=`.article-body h2{margin:1.75rem 0 .5rem;font-size:1.375rem;line-height:1.25;font-weight:600;letter-spacing:-0.02em}.article-body h3{margin:1.25rem 0 .4rem;font-size:1.125rem;line-height:1.3;font-weight:600}.article-body p{margin:0 0 .9rem;line-height:1.7}.article-body ul,.article-body ol{margin:0 0 .9rem;padding-left:1.25rem;line-height:1.7}.article-body li+li{margin-top:.25rem}.article-body blockquote{margin:0 0 .9rem;padding-left:.9rem;border-left:2px solid var(--border,color-mix(in srgb,currentColor 15%,transparent))}.article-body a{text-underline-offset:2px}.article-body pre{margin:0 0 .9rem;padding:.75rem 1rem;overflow:auto;border-radius:var(--radius,8px);background:var(--muted,color-mix(in srgb,currentColor 6%,transparent))}.article-body figure{margin:0 0 1rem}.article-body img{display:block;width:100%;height:auto;border-radius:var(--radius,8px)}.uwb-trust{font-size:.875rem;opacity:.75}.uwb-trust a,.no-underline{text-decoration:none}`;
const deckOf=(p:any)=>p.seo?.description||plainText(String(p.body||'').replace(/^\s*#.*$/m,''),220);
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 const u=new URL(req.url);
 const db=createClient(Deno.env.get('SUPABASE_URL')||'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'');
 // Reader actions from the public blog pages: subscribe (stored once per address, welcome email sent once) and unsubscribe (token).
 if(req.method==='POST'){
  const reply=(o:unknown,status=200)=>new Response(JSON.stringify(o),{status,headers:{...corsHeaders,'Content-Type':'application/json','Cache-Control':'no-store'}});
  try{
   const b=await req.json().catch(()=>({}));
   if(b?.action==='unsubscribe'){
    if(!UUID.test(String(b?.token||'')))return reply({error:'This unsubscribe link is not valid.'},400);
    const {data,error}=await db.from('blog_subscribers').update({unsubscribed_at:new Date().toISOString()}).eq('unsubscribe_token',b.token).select('id').maybeSingle();
    if(error)throw error;if(!data)return reply({error:'This unsubscribe link is not valid.'},404);
    return reply({ok:true});
   }
   const email=String(b?.email||'').trim().toLowerCase();
   if(b?.action!=='subscribe'||typeof b?.base!=='string')return reply({error:'Unknown request'},400);
   if(!EMAIL.test(email)||email.length>254)return reply({error:'Enter a valid email address.'},400);
   const {data:blog}=await db.from('brand_studio_blogs').select('*').eq('public_base_url',b.base).maybeSingle();
   if(!blog||blog.configuration_status!=='verified')return reply({error:'This blog is not accepting subscriptions.'},404);
   let {data:sub}=await db.from('blog_subscribers').select('id,unsubscribe_token,unsubscribed_at,welcomed_at').eq('blog_id',blog.id).eq('email',email).maybeSingle();
   if(sub&&!sub.unsubscribed_at&&sub.welcomed_at)return reply({ok:true,already:true});
   if(!sub){
    const ins=await db.from('blog_subscribers').insert({blog_id:blog.id,email}).select('id,unsubscribe_token,unsubscribed_at,welcomed_at').single();
    if(ins.error&&ins.error.code!=='23505')throw ins.error;
    sub=ins.data||(await db.from('blog_subscribers').select('id,unsubscribe_token,unsubscribed_at,welcomed_at').eq('blog_id',blog.id).eq('email',email).single()).data;
   }
   const cycle=sub.unsubscribed_at?`-r${new Date(sub.unsubscribed_at).getTime()}`:'';
   if(sub.unsubscribed_at)await db.from('blog_subscribers').update({unsubscribed_at:null,welcomed_at:null}).eq('id',sub.id);
   const posts=await blogPosts(db,blog),{brand}=brandOf(blog),latest=posts[0];
   try{
    await sendTemplateEmail('blog-subscribed',email,{idempotencyKey:`blog-subscribed-${sub.id}${cycle}`,templateData:{brand,blogUrl:`${blog.public_base_url}/`,accent:blogAccent(blog.theme,blog.accent),latestTitle:latest?.title,latestUrl:latest?.public_url,unsubscribeUrl:`${blog.public_base_url}/unsubscribe?t=${sub.unsubscribe_token}`}});
   }catch(e){
    console.error('blog welcome email failed',e instanceof Error?e.message:e);
    return reply({error:'You are saved, but the welcome email could not be sent. Try again in a minute.'},502);
   }
   await db.from('blog_subscribers').update({welcomed_at:new Date().toISOString()}).eq('id',sub.id);
   return reply({ok:true});
  }catch{return reply({error:'Subscription failed. Try again.'},503);}
 }
 const base=u.searchParams.get('base'),path=u.searchParams.get('path')||'/';
 const proxy=Deno.env.get('CLIENT_BLOG_PROXY_TOKEN');let originVerified=false;
 const response=(body:string,status=200,type='text/html',robots?:string)=>new Response(body,{status,headers:{...corsHeaders,'Content-Type':`${type}; charset=utf-8`,'X-UseWok-Content-Type':`${type}; charset=utf-8`,'Access-Control-Expose-Headers':'X-UseWok-Content-Type','Cache-Control':robots?'no-store':'public,max-age=60','X-Robots-Tag':robots||(originVerified?'index, follow, max-image-preview:large':'noindex')}});
 if(req.method!=='GET'||!base)return response('Verified blog address required',404,'text/plain');
 // Medium import source (medium-publisher): served as real HTML through UseWok's proxy, never indexed.
 const ms=path.match(/^\/_uw\/medium\/([0-9a-f-]{36})\/([0-9a-f]{40})\/?$/i);
 if(ms){const r=await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/medium-publisher?source=${ms[1]}&sig=${ms[2]}`).catch(()=>null);const t=r?await r.text():'';return r?.ok&&/^<!doctype html>/i.test(t)?response(t,200,'text/html','noindex, nofollow'):response('Not found',404,'text/plain','noindex');}
 try{
 const {data:blog}=await db.from('brand_studio_blogs').select('*').eq('public_base_url',base).maybeSingle();if(!blog)return response('Unknown blog',404,'text/plain');
 if(path==='/verification.txt')return response(`usewok-blog-verification=${blog.domain_token}`,200,'text/plain');
 // Ownership check for a customer's own domain: the Worker on that domain answers with a hash of this blog's token.
 if(path==='/_uw/verify')return new Response(JSON.stringify({ok:true,proof:await sha256(blog.domain_token)}),{headers:{...corsHeaders,'Content-Type':'application/json','X-UseWok-Content-Type':'application/json','Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 const ownDomain=!new URL(base).hostname.endsWith('.usewok.com');
 // UseWok's own proxy, or (own domain only) the customer's Worker carrying this blog's key.
 const viaProxy=Boolean(proxy)&&req.headers.get('X-UseWok-Blog-Proxy')===proxy,viaWorker=ownDomain&&(req.headers.get('X-UseWok-Blog-Key')||u.searchParams.get('key'))===blog.domain_token;
 if(!viaProxy&&!viaWorker)return response('Verified hosting proxy required',403,'text/plain');originVerified=true;
 if(blog.configuration_status!=='verified')return response('Blog setup not verified',404,'text/plain');
 const posts=await blogPosts(db,blog);
 const url=(p:any)=>p.public_url,site=blog.website_url||'',{name,brand}=brandOf(blog);
 // Real logo from the website's main campaign (Finder upload or scraped); the letter mark only when no image exists.
 let cq=db.from('writing_campaigns').select('logo_url,tagline,created_at').eq('user_id',blog.user_id);cq=blog.order_id?cq.eq('order_id',blog.order_id):cq.is('order_id',null);
 const {data:camps}=await cq.order('created_at',{ascending:true}).limit(20);
 const logo=(blog as any).logo_url||(blog.admin_managed?'':(camps||[]).map((c:any)=>c.logo_url).find((x:any)=>typeof x==='string'&&/^https:\/\//.test(x)))||'';
 const slogan=(blog as any).tagline||(blog.admin_managed?'':(camps||[]).map((c:any)=>String(c.tagline||'').trim()).find(Boolean))||'';
 const tagsOf=(p:any)=>Array.isArray(p?.seo?.tags)?p.seo.tags.map((t:unknown)=>String(t||'').trim()).filter(Boolean).slice(0,8):[];
 const fnUrl=`${Deno.env.get('SUPABASE_URL')}/functions/v1/client-blog`;
 // Images uploaded through the custom-blog API (private storage, served from the blog's own address).
 if(blog.admin_managed&&path.startsWith('/media/')){const name=path.slice(7);if(!/^[a-z0-9-]+\.(png|jpg|webp|gif|svg|avif)$/.test(name))return response('Not found',404,'text/plain');const {data:file}=await db.storage.from('custom-blog-media').download(`${blog.id}/${name}`);if(!file)return response('Not found',404,'text/plain');return new Response(file,{headers:{...corsHeaders,'Content-Type':file.type||'application/octet-stream','X-UseWok-Content-Type':file.type||'application/octet-stream','Access-Control-Expose-Headers':'X-UseWok-Content-Type','Cache-Control':'public,max-age=31536000,immutable'}});}
 if(path==='/robots.txt')return response(robotsTxt(`${base}/sitemap.xml`),200,'text/plain');
 if(blog.indexnow_key&&path===`/${blog.indexnow_key}.txt`)return response(blog.indexnow_key,200,'text/plain');
 if(path==='/sitemap.xml')return response(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(base)}/</loc></url>${posts.map(p=>`<url><loc>${esc(url(p))}</loc><lastmod>${esc(p.published_at)}</lastmod></url>`).join('')}</urlset>`,200,'application/xml');
 if(path==='/rss.xml'){const cdata=(t:string)=>String(t||'').replace(/<[^>]*>/g,'').replace(/[#*_`>\[\]]/g,'').replace(/\s+/g,' ').trim().slice(0,300).replace(/]]>/g,']]&gt;');return response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${esc(name)}</title>\n    <link>${esc(base)}/</link>\n    <description>${esc((blog as any).description||`${name} articles`)}</description>\n${posts.slice(0,50).map(p=>`    <item>\n      <title>${esc(p.title)}</title>\n      <link>${esc(url(p))}</link>\n      <guid isPermaLink="true">${esc(url(p))}</guid>\n      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>\n      <description><![CDATA[${cdata(p.seo?.description||(p as any).body||'')}]]></description>\n    </item>\n`).join('')}  </channel>\n</rss>\n`,200,'application/rss+xml');}
 // Short plain-text map for AI readers: who this is, where the blog lives, the latest articles.
 if(path==='/llms.txt')return response(`# ${name}\n\n> Articles by ${brand}.\n\n- Blog: ${base}/\n${site?`- Website: ${site}\n`:''}- RSS: ${base}/rss.xml\n- Sitemap: ${base}/sitemap.xml\n\n## Articles\n\n${posts.slice(0,50).map(p=>`- [${String(p.title).replace(/[\[\]]/g,'')}](${url(p)})${p.seo?.description?`: ${p.seo.description}`:''}`).join('\n')||'- No articles yet.'}\n`,200,'text/plain');
 const at=new URL(base+path),home=at.pathname==='/'||at.pathname==='';
 const out=(href:string)=>`href="${esc(href)}" target="_blank" rel="noopener noreferrer"`;
 const visit=site||`${base}/`,year=new Date().getUTCFullYear(),mark=logo?`<img class="uwb-logo" src="${esc(logo)}" alt="" height="32">`:`<span class="uwb-mark" aria-hidden="true">${esc(brand.charAt(0))}</span>`;
 // Free plan marks are added at render time only (never stored in the article): a blog whose workspace has no paid order shows them.
 let isFree=!blog.order_id&&!blog.admin_managed;
 if(blog.order_id){const {data:paid}=await db.from('orders').select('status').eq('id',blog.order_id).maybeSingle();isFree=paid?.status!=='paid';}
 const made=`<a class="uwb-made" href="https://usewok.com"><img alt="" src="https://usewok.com/brand/usewok-mark.png" width="14" height="14"><span>Published with <span>UseWok</span></span></a>`;
 const header=`<header class="uwb-top"><a class="uwb-brand" href="${esc(base)}/">${mark}${esc(name)}</a><a class="uwb-btn is-ghost" ${out(visit)}>Visit site${ICON.out}</a></header>`;
 const footer=`<footer class="uwb-foot"><a class="uwb-foot__brand" ${out(visit)}>${mark}${esc(brand)} blog · © ${year}</a><div class="uwb-foot__right">${blogThemeSwitch()}${site?`<a ${out(site)}>${esc(site.replace(/^https?:\/\//,'').replace(/\/$/,''))}</a>`:''}<a class="uwb-foot__rss" href="${esc(base)}/rss.xml">${ICON.rss}RSS</a><a class="uwb-foot__llms" href="${esc(base)}/llms.txt">llms.txt</a>${isFree?made:''}</div></footer>`;
 const toast='<div class="uwb-toast" role="status" aria-live="polite"><i aria-hidden="true"></i><span></span></div>';
 const toastJs=`function uwToast(m,tone){var t=document.querySelector('.uwb-toast');if(!t)return;t.dataset.tone=tone||'ok';t.querySelector('span').textContent=m;t.setAttribute('data-open','');clearTimeout(t._h);t._h=setTimeout(function(){t.removeAttribute('data-open');},4200);}`;
 const page=(o:{title:string;desc:string;canonical:string;type:string;image?:string;schema?:unknown;robots?:boolean;body:string;script?:string})=>`<!doctype html><html lang="en" data-uwb-default="${blogAppearance(blog.customization,blog.theme)}"><head><meta charset="utf-8"><script>${BLOG_THEME_HEAD_JS}</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><link rel="canonical" href="${esc(o.canonical)}"><meta name="robots" content="${o.robots===false?'noindex,nofollow':'index, follow, max-image-preview:large'}"><meta property="og:type" content="${o.type}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:url" content="${esc(o.canonical)}">${o.image?`<meta property="og:image" content="${esc(o.image)}">`:''}<meta name="twitter:card" content="summary_large_image"><link rel="alternate" type="application/rss+xml" title="${esc(name)}" href="${esc(base)}/rss.xml">${o.schema?`<script type="application/ld+json">${JSON.stringify(o.schema).replace(/</g,'\\u003c')}</script>`:''}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${BLOG_FONTS_URL}"><style>${blogThemeCss(blog.theme,blog.accent,blogAppearance(blog.customization,blog.theme))}${EXTRA_CSS}${blogCustomCss(blog.customization,blog.theme,blog.accent)}${ARTICLE_BODY_CSS}${blogSchemeCss(blog.customization,blog.theme,blog.accent)}</style></head><body>${o.body}${toast}<script>${toastJs}${BLOG_THEME_JS}${o.script||''}</script></body></html>`;
 // One-click-safe unsubscribe: the link opens a page; the reader confirms with a button (mail scanners never unsubscribe anyone).
 if(at.pathname==='/unsubscribe'){
  const token=at.searchParams.get('t')||'';
  const js=`document.querySelector('[data-unsub]')?.addEventListener('click',function(e){var b=e.currentTarget;b.disabled=true;fetch(${JSON.stringify(fnUrl)},{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'unsubscribe',token:b.dataset.unsub})}).then(function(r){return r.json().then(function(d){if(!r.ok)throw new Error(d.error||'');document.querySelector('.uwb-solo h1').textContent='You are unsubscribed';document.querySelector('.uwb-solo p').textContent='You will not get new ${esc(brand).replace(/'/g,"\\'")} articles by email any more.';b.remove();uwToast('Unsubscribed');});}).catch(function(err){b.disabled=false;uwToast(err.message||'Something went wrong. Try again.','error');});});`;
  return response(page({title:`Unsubscribe · ${name}`,desc:`Stop ${brand} article emails.`,canonical:`${base}/unsubscribe`,type:'website',robots:false,body:`${header}<main class="uwb-solo"><h1>Unsubscribe from ${esc(brand)}?</h1><p>You will stop getting new articles by email. You can subscribe again anytime.</p>${UUID.test(token)?`<button class="uwb-btn" type="button" data-unsub="${esc(token)}">Unsubscribe</button>`:'<p>This link is not valid.</p>'}<p style="margin-top:24px"><a href="${esc(base)}/">Back to the blog</a></p></main>${footer}`,script:js}),200,'text/html','noindex');
 }
 const post=posts.find(p=>new URL(p.public_url).pathname===at.pathname);
 const rootPath=new URL(base).pathname.replace(/\/$/,'');
 if(!home&&!post){
  // Old slug: permanent redirect to the article's current address.
  const moved=posts.find(p=>p.seo?.previous_slug&&p.seo.previous_slug!==p.seo?.slug&&at.pathname===`${rootPath}/${p.seo.previous_slug}`);
  if(moved)return new Response(null,{status:301,headers:{...corsHeaders,Location:url(moved),'Cache-Control':'public,max-age=300'}});
  const tm=at.pathname.match(new RegExp(`^${rootPath.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}/tag/([a-z0-9-]+)/?$`));
  if(!tm)return response('Article not found',404,'text/plain');
 }
 const tagSlug=!home&&!post?at.pathname.split('/').filter(Boolean).pop()||'':'',tag='';
 const tagHref=(t:string)=>`${base}/tag/${slugify(t)}`;
 const tagList=(p:any)=>{const t=tagsOf(p);return t.length?`<p class="uwb-tags">${t.map((x:string)=>`<a class="no-underline" href="${esc(tagHref(x))}">${esc(x)}</a>`).join('')}</p>`:'';};
 const canonical=home||!post?`${base}/`:url(post),others=posts.filter(p=>p.id!==post?.id);
 const row=(p:any)=>`<li><a href="${esc(url(p))}"><time datetime="${esc(p.published_at)}">${esc(day(p.published_at))}</time><div class="uwb-rowbody"><div class="uwb-rowtext"><strong>${esc(p.title)}</strong>${deckOf(p)?`<span>${esc(deckOf(p))}</span>`:''}</div>${p.seo?.image?`<img alt="" class="uwb-rowimg" src="${esc(p.seo.image)}" loading="lazy">`:''}</div></a></li>`;
 const card=(p:any,i:number)=>`<li${i===0?' class="is-feat"':''}><a href="${esc(url(p))}">${p.seo?.image?`<span class="uwb-cardmedia"><img alt="" src="${esc(p.seo.image)}" loading="${i<4?'eager':'lazy'}"></span>`:`<div class="uwb-cardmedia is-empty" aria-hidden="true">${esc(brand.charAt(0))}</div>`}<div class="uwb-cardtext"><time datetime="${esc(p.published_at)}">${esc(day(p.published_at))}</time><strong>${esc(p.title)}</strong>${deckOf(p)?`<span>${esc(deckOf(p))}</span>`:''}</div></a></li>`;
 const subscribe=`<section class="uwb-sub" aria-labelledby="uwb-sub-t"><h2 id="uwb-sub-t">Get new ${esc(brand)} articles</h2><p>One email when a new article is published.</p><form data-base="${esc(base)}" data-key="usewok_sub_${esc(blog.id)}" novalidate><input type="email" name="email" required autocomplete="email" placeholder="you@company.com" aria-label="Email address"><button class="uwb-btn" type="submit">Subscribe</button></form><small>No spam. Unsubscribe anytime.</small></section>`;
 const subJs=`function uwSubDone(f){var band=document.createElement('p');band.className='uwb-sub__done';band.setAttribute('role','status');band.textContent='You’re in. New articles will come to this inbox.';var s=f.parentNode.querySelector('small');if(s)s.remove();f.replaceWith(band);}document.querySelectorAll('.uwb-sub form').forEach(function(f){try{if(localStorage.getItem(f.dataset.key)){uwSubDone(f);return;}}catch(_){}f.addEventListener('submit',function(e){e.preventDefault();var s=f.parentNode.querySelector('small'),b=f.querySelector('button'),v=f.email.value.trim();if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v)){s.dataset.state='error';s.textContent='Enter a valid email address.';uwToast('Enter a valid email address.','error');f.email.focus();return;}b.disabled=true;b.textContent='Subscribing…';fetch(${JSON.stringify(fnUrl)},{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'subscribe',base:f.dataset.base,email:v})}).then(function(r){return r.json().catch(function(){return {};}).then(function(d){if(!r.ok)throw new Error(d.error||'');try{localStorage.setItem(f.dataset.key,'1');}catch(_){}uwSubDone(f);uwToast(d.already?'Already subscribed':'Subscribed. Check your inbox.');});}).catch(function(err){s.dataset.state='error';s.textContent=err.message||'Subscription failed. Try again.';uwToast(err.message||'Subscription failed. Try again.','error');}).finally(function(){b.disabled=false;b.textContent='Subscribe';});});});`;
 if(tagSlug){
  const tagged=posts.filter(p=>tagsOf(p).some((x:string)=>slugify(x)===tagSlug));
  if(!tagged.length)return response('Tag not found',404,'text/plain');
  const label=tagsOf(tagged[0]).find((x:string)=>slugify(x)===tagSlug)||tagSlug;
  const body=`${header}<main class="uwb-home"><h1>${esc(label)}</h1><ul class="uwb-rows is-grid">${tagged.map(card).join('')}</ul></main>${footer}`;
  return response(page({title:`${label} · ${name}`,desc:`${brand} articles about ${label}.`,canonical:`${base}/tag/${tagSlug}`,type:'website',body,script:''}));
 }
 if(home){
  const tagline=slogan?esc(slogan):`Articles by ${esc(brand)}${site?`, the team behind ${esc(site.replace(/^https?:\/\//,'').replace(/\/$/,''))}`:''}.`;
  const shown=tag?posts.filter(p=>tagsOf(p).some((x:string)=>x.toLowerCase()===tag.toLowerCase())):posts;
  const body=`${header}<section class="uwb-hero"><div class="uwb-hero__in"><p class="uwb-hero__kicker"><i aria-hidden="true"></i>Blog</p><h1>${esc(brand)}</h1><p>${tagline}</p></div></section><main class="uwb-home">${tag?`<p class="uwb-tagbar">Tag · <b>${esc(tag)}</b> <a href="${esc(base)}/">All articles</a></p>`:''}${shown.length?`<h2 class="uwb-home__label">${tag?'Articles':'Latest articles'}</h2><ul class="uwb-rows is-grid">${shown.map(card).join('')}</ul>`:`<p class="uwb-empty">${tag?'No articles with this tag yet.':'No articles yet.'}</p>`}</main><div class="uwb-after">${subscribe}</div>${footer}`;
  return response(page({title:name,desc:`Articles by ${brand}.`,canonical,type:'website',robots:tag?false:undefined,schema:{'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':`${base}/#org`,name:brand,...(site?{url:site}:{}),...(logo?{logo}:{})},{'@type':'Blog',name,url:canonical,publisher:{'@id':`${base}/#org`}}]},body,script:subJs}));
 }
 const words=String(post.body||'').split(/\s+/).filter(Boolean).length,mins=Math.max(1,Math.round(words/230));
 const article=fixImages(renderArticle({slug:post.seo?.slug||post.id,title:post.title,content:post.body,canonical_url:canonical,link_mode:'dofollow',cover_image_url:post.seo?.image||null,cover_image_alt:post.title} as any,MD,{publicLinks:true,withTitle:false,withCover:false}),new URL(base).origin,post.title)+(isFree?'<p>Enhanced by <a href="https://usewok.com">UseWok</a> app</p>':'');
 const share=`<nav class="uwb-share" aria-label="Share"><span>Share</span><a ${out(`https://x.com/intent/post?url=${encodeURIComponent(canonical)}&text=${encodeURIComponent(post.title)}`)} aria-label="Share on X" title="X">${ICON.x}</a><a ${out(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonical)}`)} aria-label="Share on LinkedIn" title="LinkedIn">${ICON.in}</a><a ${out(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}`)} aria-label="Share on Facebook" title="Facebook">${ICON.fb}</a><a href="mailto:?subject=${encodeURIComponent(post.title)}&amp;body=${encodeURIComponent(canonical)}" aria-label="Share by email" title="Email">${ICON.mail}</a></nav>`;
 const cta=`<div class="uwb-cta"><strong>${mark}${esc(brand)}</strong><a class="uwb-btn" ${out(visit)}>Visit ${esc(brand)}${ICON.out}</a></div>`;
 const more=others.length?`<nav class="uwb-more" aria-label="More articles"><h2>More articles</h2><ul class="uwb-rows">${others.slice(0,4).map(row).join('')}</ul></nav>`:'';
 const desc=String(post.seo?.description||deckOf(post)).trim().slice(0,160);
 const coverRaw=String(post.seo?.image||''),cover=coverRaw.startsWith('/')&&!coverRaw.startsWith('//')?new URL(base).origin+coverRaw:/^https:\/\//.test(coverRaw)?coverRaw:'';
 const {data:prof}=await db.from('profiles').select('full_name,display_name').eq('id',blog.user_id).maybeSingle();
 const authorName=String(prof?.full_name||prof?.display_name||'').trim().replace(/@.*/,'')||brand,authorUrl=`${base}/`,modified=post.updated_at||post.published_at;
 const trust=`<p class="uwb-trust text-sm text-muted-foreground">By <a class="no-underline text-foreground" href="${esc(authorUrl)}">${esc(authorName)}</a> · <time datetime="${esc(post.published_at)}">Published ${esc(day(post.published_at))}</time> · <time datetime="${esc(modified)}">Updated ${esc(day(modified))}</time></p>`;
 const sources=(Array.isArray(post.seo?.sources)?post.seo.sources:[]).filter((x:any)=>/^https:\/\//.test(String(x?.url||'')));
 const faq=(Array.isArray(post.seo?.faq)?post.seo.faq:[]).filter((x:any)=>x?.question&&x?.answer);
 const extras=(sources.length?`<section><h2>Sources</h2><ul>${sources.map((x:any)=>`<li><a href="${esc(x.url)}">${esc(x.title||x.url)}</a></li>`).join('')}</ul></section>`:'')+(faq.length?`<section><h2>Questions</h2>${faq.map((x:any)=>`<h3>${esc(x.question)}</h3><p>${esc(x.answer)}</p>`).join('')}</section>`:'');
 const body=`${header}<main><article class="uwb-art"><p class="uwb-art__kicker"><a href="${esc(base)}/">${esc(brand)}</a><i aria-hidden="true"></i><time datetime="${esc(post.published_at)}">${esc(day(post.published_at))}</time><i aria-hidden="true"></i><span>${mins} min read</span></p><h1>${esc(post.title)}</h1>${trust}${cover?`<figure><img class="uwb-cover aspect-video max-h-[420px] w-full object-cover" src="${esc(cover)}" alt="${esc(post.title)}" loading="eager" decoding="async"></figure>`:''}${post.seo?.description?`<p class="uwb-art__deck">${esc(post.seo.description)}</p>`:''}<div class="uwb-body"><article class="article-body">${article}${extras}</article></div>${tagList(post)}</article></main><div class="uwb-after">${share}${subscribe}${cta}</div>${more}${footer}`;
 const schema={'@context':'https://schema.org','@type':'BlogPosting',headline:post.seo?.title||post.title,description:desc,...(cover?{image:[cover]}:{}),datePublished:post.published_at,dateModified:modified,author:{'@type':'Person',name:authorName,url:authorUrl},publisher:{'@type':'Organization',name,url:new URL(base).origin,...(logo?{logo:{'@type':'ImageObject',url:logo}}:{})},mainEntityOfPage:{'@type':'WebPage','@id':canonical}};
 return response(page({title:post.seo?.title||post.title,desc,canonical,type:'article',image:cover||undefined,schema,body,script:subJs+CHAPTER_JS}));
 }catch(e){console.error('client-blog render failed',e instanceof Error?e.message:e);return response('Blog temporarily unavailable',503,'text/plain');}
});
