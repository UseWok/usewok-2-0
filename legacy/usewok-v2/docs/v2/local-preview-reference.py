#!/usr/bin/env python3
"""Local preview navigation. Never writes to public HTML or the backend."""
import ast
import json
EDITORIAL_JS='\n(function(){\n const data=JSON.parse(document.getElementById(\'uw-editorial-data\').textContent);\n const qs=new URLSearchParams(location.search), selected=qs.get(\'article\');\n const route=(path)=>{if(parent!==window){parent.postMessage({kind:\'uw-preview-editorial\',path},\'*\');return true;}return false;};\n document.addEventListener(\'click\',e=>{const a=e.target.closest?.(\'[data-uw-editorial-path]\');if(a&&route(a.dataset.uwEditorialPath)){e.preventDefault();e.stopImmediatePropagation();}},true);\n const make=(tag,cls,text)=>{let x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x;};\n function cover(box,p){if(!box)return;box.replaceChildren();const fallback=()=>{const c=make(\'div\',\'uw-editorial-cover\');c.append(make(\'strong\',\'\',p.title));box.replaceChildren(c);};if(!p.cover){fallback();return;}const image=make(\'img\',\'uw-editorial-image\');image.alt=p.title;image.loading=\'lazy\';image.decoding=\'async\';image.addEventListener(\'error\',fallback,{once:true});image.src=(location.pathname===\'/blog\'&&p.thumb)||p.cover;box.append(image);}\n function link(a,p){a.href=\'/blog?article=\'+encodeURIComponent(p.slug);a.dataset.uwEditorialPath=\'/blog/\'+p.slug;}\n function card(template,p){const c=template.cloneNode(true),a=c.querySelector(\'a.main_blog_card\');link(a,p);const heading=a.querySelector(\'h3\');if(heading)heading.textContent=p.title;const tag=a.querySelector(\'.blog_tag div\');if(tag)tag.textContent=p.category;const desc=a.querySelector(\'.main_blog__desc p\');if(desc)desc.textContent=p.excerpt;cover(a.querySelector(\'.main_blog_visual\'),p);return c;}\n function run(){\n  const style=make(\'style\');style.textContent=`\n.uw-editorial-cover{width:100%;height:100%;min-height:120px;aspect-ratio:2000/1052;display:grid;place-items:center;padding:clamp(16px,3vw,40px);box-sizing:border-box;background:#080808;color:#fff;border-radius:inherit;overflow:hidden;text-align:center}.uw-editorial-cover strong{font-size:clamp(14px,1.45vw,23px);font-weight:600;line-height:1.2;max-width:90%;overflow-wrap:anywhere}.uw-editorial-image{width:100%;height:100%;aspect-ratio:2000/1052;object-fit:cover;display:block;border-radius:inherit}.uw-editorial-scope{display:flex;justify-content:center;align-items:center;gap:4px;margin:12px auto 0;width:fit-content;border:1px solid #8883;border-radius:9px;padding:3px}.uw-editorial-scope a{font-size:13px;font-weight:500;line-height:1.3;padding:7px 13px;border-radius:6px;text-decoration:none;color:inherit;opacity:.65;transition:background .16s,opacity .16s,transform .16s}.uw-editorial-scope a[aria-current=page]{background:rgba(128,128,128,.13);opacity:1}.uw-editorial-scope a:hover{opacity:1}.uw-editorial-scope a:active{transform:scale(.97)}.rich-text.cc-blog{overflow-wrap:anywhere}.rich-text.cc-blog pre,.rich-text.cc-blog table{display:block;max-width:100%;overflow:auto}.uw-toc-item .toc_link{display:block;padding:5px 9px;border:1px solid transparent;border-radius:7px;font-size:13px!important;line-height:1.4!important;transition:transform .16s ease,background .16s ease,border-color .16s ease;color:inherit;text-decoration:none;transform-origin:left center}.uw-toc-item .toc_link>div{font-size:13px!important;line-height:1.4!important;white-space:normal;display:block;font-weight:500}.uw-toc-item .toc_link:hover{background:rgba(128,128,128,.08)}.uw-toc-item .toc_link:active{transform:scale(.96)}.uw-toc-item.is-active .toc_link{background:rgba(128,128,128,.11);border-color:rgba(128,128,128,.16)}.uw-toc-item .toc_link:focus-visible{outline:2px solid currentColor;outline-offset:2px}.rich-text.cc-blog h2,.rich-text.cc-blog h3{scroll-margin-top:112px}.rich-text.cc-blog p,.rich-text.cc-blog li,.rich-text.cc-blog td{font-size:16px;line-height:1.65}.rich-text.cc-blog h2{font-size:clamp(20px,2vw,26px);line-height:1.3}.rich-text.cc-blog h3{font-size:clamp(17px,1.5vw,21px);line-height:1.35}.uw-editorial-empty{text-align:center;padding:36px 16px;font-size:14px;opacity:.8}@media(prefers-reduced-motion:reduce){.uw-toc-item .toc_link,.uw-editorial-scope a{transition:none}}\n\n.uw-toc-item .toc_link{position:relative;border-radius:12px!important;padding:5px 9px!important;opacity:.75;transition:transform .16s ease,background-color .16s ease,border-color .16s ease,opacity .16s ease!important;-webkit-tap-highlight-color:transparent}\n.uw-toc-item .toc_link::after{content:none!important;display:none!important}\n.uw-toc-item .toc_link:hover{background:rgba(128,128,128,.045);opacity:1}\n.uw-toc-item.is-active .toc_link{background:rgba(128,128,128,.065);border-color:rgba(128,128,128,.10);opacity:1}\n.uw-toc-item .toc_link:active{transform:scale(.95)}\n@media(prefers-reduced-motion:reduce){.uw-toc-item .toc_link{transition:none!important}.uw-toc-item .toc_link:active{transform:none}}\n\n/* Final TOC treatment: quiet pill, no visible outline in ordinary states. */\n.uw-toc-item .toc_link{border-radius:18px!important;border:1px solid transparent!important;box-shadow:none!important;background:transparent!important;padding:5px 10px!important;opacity:.78;transition:transform .16s ease,background-color .16s ease,opacity .16s ease!important;}\n.uw-toc-item .toc_link::before,.uw-toc-item .toc_link::after{content:none!important;display:none!important}\n.uw-toc-item .toc_link:hover,.uw-toc-item.is-active .toc_link{background:#f4f4f4!important;border-color:transparent!important;opacity:1!important}\n.uw-toc-item .toc_link:active{background:#f0f0f0!important;border-color:transparent!important;transform:scale(.96);opacity:1!important}\n.uw-toc-item .toc_link:focus-visible{outline:2px solid currentColor;outline-offset:2px}\n@media(prefers-reduced-motion:reduce){.uw-toc-item .toc_link{transition:none!important}.uw-toc-item .toc_link:active{transform:none!important}}\n\n/* Latest blog corrections: manual TOC; original topic shape, no input squares. */\n.uw-toc-item .toc_link:hover{background:#fafafa!important;opacity:1!important}\n.uw-toc-item.is-active .toc_link:hover{background:#f8f8f8!important}\n.uw-toc-item .toc_link:active{background:#f6f6f6!important}\n.uw-topic{font:inherit;color:inherit;cursor:pointer}\n.uw-topic[aria-pressed="true"]{background:color-mix(in srgb,var(--brand--green,#a594ff) 20%,transparent)!important;color:var(--brand--green-dk,#7c5cff)!important;border-color:color-mix(in srgb,var(--brand--green,#a594ff) 40%,transparent)!important}\n.uw-topic:focus-visible{outline:2px solid var(--brand--green-dk,#7c5cff);outline-offset:2px}\n.blog_tag{--tag-text:var(--brand--green-dk,#7c5cff)!important;--tag-bg:color-mix(in srgb,var(--brand--green,#a594ff) 16%,transparent)!important;--tag-border:color-mix(in srgb,var(--brand--green,#a594ff) 32%,transparent)!important}\n.breadcrumb_list.cc-blog a:last-child{color:var(--brand--green-dk,#7c5cff)!important;background:color-mix(in srgb,var(--brand--green,#a594ff) 16%,transparent)!important;border-color:color-mix(in srgb,var(--brand--green,#a594ff) 32%,transparent)!important}\n.blog_listing__content{overflow-anchor:none}\n`;document.head.append(style);\n  if(location.pathname===\'/blog\'||location.pathname===\'/blog/advertise\'){\n   const grid=document.querySelector(\'.blog_list__layout.w-dyn-items\'),template=grid?.querySelector(\'.blog_list__item\')?.cloneNode(true);if(!grid||!template)return;\n   const hero=document.querySelector(\'main h1\'),wrap=hero?.closest(\'.heading_wrap\'),subtitle=wrap?.querySelector(\'p\')||wrap?.parentElement?.querySelector(\'p\');\n   const tabs=make(\'nav\',\'uw-editorial-scope\');tabs.setAttribute(\'aria-label\',\'Blog editions\');\n   for(const [name,path,query,kind] of [[\'Official\',\'/blog\',\'\',\'official\'],[\'Advertise\',\'/blog/advertise\',\'?edition=advertise\',\'advertise\']]){const a=make(\'a\',\'\',name);a.href=\'/blog\'+query;a.dataset.uwEditorialPath=path;a.dataset.edition=kind;tabs.append(a);}wrap?.append(tabs);\n   const featured=[...document.querySelectorAll(\'a.main_blog_card\')].filter(a=>!grid.contains(a));\n   const form=grid.closest(\'form\'),filters=form?.querySelector(\'.filters__list\'),search=form?.querySelector(\'input[type=search]\'),result=form?.querySelector(\'[fs-list-element="results-count"]\'),total=form?.querySelector(\'[fs-list-element="items-count"]\'),empty=form?.querySelector(\'.blog_form_empty\'),content=grid.closest(\'.blog_listing__content\')||grid;\n   form?.querySelector(\'.w-pagination-wrapper\')?.remove();\n   document.querySelectorAll(\'main section\').forEach(sec=>{if([...sec.querySelectorAll(\'h2\')].some(h=>/Browse\\s+Categories/i.test(h.textContent)))sec.remove();});\n   document.querySelectorAll(\'[fs-list-element],[fs-list-field],[fs-list-load]\').forEach(el=>{for(const a of [...el.attributes])if(a.name.startsWith(\'fs-list-\'))el.removeAttribute(a.name);});\n   let edition=\'\',list=[],cards=[],featuredCount=0,active=new Set(),animation=null,revision=0;\n   const reduce=matchMedia(\'(prefers-reduced-motion: reduce)\');\n   const matches=p=>{const q=(search?.value||\'\').toLowerCase().trim();return (!q||(p.title+\' \'+p.excerpt+\' \'+p.category).toLowerCase().includes(q))&&(!active.size||active.has(p.category));};\n   function refresh(){let n=0;for(const [p,c] of cards){const show=matches(p);c.style.display=show?\'\':\'none\';if(show)n++;}if(result)result.textContent=n;if(total)total.textContent=cards.length;if(empty){empty.style.display=n?\'none\':\'block\';empty.textContent=n?\'\':!list.length?\'No official articles published yet. Explore Advertise for client guides.\':list.slice(0,featuredCount).some(matches)?\'Matching articles are featured above.\':\'No matching articles.\';}}\n   async function animateFilter(){const token=++revision;animation?.cancel();if(reduce.matches||!content.animate){refresh();return;}const out=content.animate([{opacity:1},{opacity:0}],{duration:100,fill:\'forwards\',easing:\'ease-out\'});animation=out;try{await out.finished;}catch(_){return;}if(token!==revision)return;refresh();out.cancel();animation=content.animate([{opacity:0},{opacity:1}],{duration:170,easing:\'ease-out\'});}\n   function render(kind){if(kind===edition)return;edition=kind;++revision;animation?.cancel();active=new Set();if(search)search.value=\'\';list=data.filter(p=>p.slug&&p.edition===edition);featuredCount=Math.min(featured.length,list.length);\n     for(const a of tabs.children){if(a.dataset.edition===edition)a.setAttribute(\'aria-current\',\'page\');else a.removeAttribute(\'aria-current\');}if(hero)hero.textContent=edition===\'official\'?\'UseWok Blog\':\'Advertise\';if(subtitle)subtitle.textContent=edition===\'official\'?\'Official UseWok editorial updates.\':\'Articles and practical guides featuring our clients and partners.\';\n     featured.forEach((a,i)=>{const p=list[i];a.parentElement.hidden=!p;a.parentElement.style.display=p?\'\':\'none\';if(!p)return;link(a,p);const heading=a.querySelector(\'h3\');if(heading)heading.textContent=p.title;const tag=a.querySelector(\'.blog_tag div\');if(tag)tag.textContent=p.category;const desc=a.querySelector(\'.main_blog__desc p\');if(desc)desc.textContent=p.excerpt;cover(a.querySelector(\'.main_blog_visual\'),p);});\n     cards=list.slice(featuredCount).map(p=>[p,card(template,p)]);grid.replaceChildren(...cards.map(([,c])=>c));\n     if(filters){filters.replaceChildren();for(const topic of [...new Set(list.map(p=>p.category))].sort()){const row=make(\'div\',\'filter__item w-dyn-item\'),button=make(\'button\',\'filter_box uw-topic\'),span=make(\'span\',\'filter_label\',topic);button.type=\'button\';button.setAttribute(\'aria-pressed\',\'false\');button.append(span);row.append(button);filters.append(row);button.addEventListener(\'click\',()=>{if(active.has(topic))active.delete(topic);else active.add(topic);button.setAttribute(\'aria-pressed\',String(active.has(topic)));animateFilter();});}}\n     refresh();\n   }\n   form?.addEventListener(\'submit\',e=>e.preventDefault());search?.addEventListener(\'input\',animateFilter);form?.querySelector(\'.blog_clear__btn\')?.addEventListener(\'click\',e=>{e.preventDefault();if(search)search.value=\'\';active.clear();filters?.querySelectorAll(\'.uw-topic\').forEach(b=>b.setAttribute(\'aria-pressed\',\'false\'));animateFilter();});\n   render(qs.get(\'edition\')===\'advertise\'?\'advertise\':\'official\');\n   window.addEventListener(\'message\',e=>{if(e.source!==parent||!(()=>{try{var u=new URL(e.origin);return [\'127.0.0.1\',\'localhost\',\'[::1]\'].includes(u.hostname)}catch(_){return false}})()||e.data?.kind!==\'uw-blog-edition\'||![\'official\',\'advertise\'].includes(e.data.edition))return;render(e.data.edition);try{history.replaceState(null,\'\',\'/blog\'+(edition===\'advertise\'?\'?edition=advertise\':\'\'));}catch(_){}});\n   if(parent!==window)parent.postMessage({kind:\'uw-blog-ready\'},\'*\');\n  }else{\n   const p=data.find(p=>p.slug===selected),body=document.querySelector(\'.rich-text.cc-blog\'),title=document.querySelector(\'.blog_hero__title\');if(!p||!body||!title){const main=document.querySelector(\'main\');const a=make(\'a\',\'\',\'Back to blog\');a.href=\'/blog\';a.dataset.uwEditorialPath=\'/blog\';main?.replaceChildren(make(\'h1\',\'\',\'Article unavailable in this preview\'),a);return;}\n   title.textContent=p.title;document.title=p.title+\' — UseWok\';\n   const crumbs=document.querySelectorAll(\'.breadcrumb_list.cc-blog a\');if(crumbs[1]){crumbs[1].textContent=p.category;crumbs[1].href=\'/blog\';crumbs[1].dataset.uwEditorialPath=\'/blog\';}\n   if(crumbs[0]){crumbs[0].href=\'/blog\';crumbs[0].dataset.uwEditorialPath=\'/blog\';}\n   const author=document.querySelector(\'.blog_hero__author\');if(author){author.removeAttribute(\'href\');author.replaceChildren(make(\'span\',\'weight-500\',[p.author,p.published_at.slice(0,10)].filter(Boolean).join(\' · \')||\'Editorial\'))}\n   const visual=document.querySelector(\'.blog_hero__visual\');if(visual)cover(visual,p);\n   // Body HTML was sanitized on installation; no scripts or external media survive.\n   body.innerHTML=p.body;\n   const toc=document.querySelector(\'[data-toc="group-link"]\');\n   if(toc){\n     const all=[...body.querySelectorAll(\'h2,h3\')].filter(h=>h.textContent.trim());\n     const main=all.filter(h=>h.tagName===\'H2\');\n     let headings=main.length>=2?main:all;\n     const seen=new Set();headings=headings.filter(h=>{const key=h.textContent.trim().replace(/\\s+/g,\' \').toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});\n     if(headings.length>6){const old=headings;headings=Array.from({length:6},(_,i)=>old[Math.round(i*(old.length-1)/5)]);}\n     const items=[];let active=-1;\n     const select=i=>{if(i===active)return;active=i;items.forEach((row,j)=>{row.classList.toggle(\'is-active\',i===j);const a=row.firstElementChild;if(i===j)a.setAttribute(\'aria-current\',\'location\');else a.removeAttribute(\'aria-current\');});};\n     toc.replaceChildren();\n     headings.forEach((h,i)=>{h.id=\'uw-section-\'+i;const row=make(\'div\',\'toc_link_item uw-toc-item\'),a=make(\'a\',\'toc_link w-inline-block\'),label=make(\'div\',\'text-s weight-500\',h.textContent.trim());a.href=\'#\'+h.id;a.append(label);row.append(a);toc.append(row);items.push(row);\n       a.addEventListener(\'click\',e=>{e.preventDefault();e.stopPropagation();select(i);try{history.replaceState(null,\'\',\'#\'+h.id);}catch(_){}h.scrollIntoView({behavior:matchMedia(\'(prefers-reduced-motion: reduce)\').matches?\'instant\':\'smooth\',block:\'start\'});});\n     });\n     const initial=headings.findIndex(h=>\'#\'+h.id===location.hash);if(initial>=0)select(initial);else if(headings.length)select(0);\n     if(!headings.length)toc.parentElement.hidden=true;\n   }\n   if(p.edition===\'advertise\'){for(const a of crumbs){a.href=\'/blog?edition=advertise\';a.dataset.uwEditorialPath=\'/blog/advertise\';}if(crumbs[0])crumbs[0].textContent=\'Advertise\';}\n   // Remove inherited metadata for the template\'s unrelated original article.\n   document.querySelectorAll(\'meta[property^="og:"],meta[name^="twitter:"],meta[name="description"],link[rel="canonical"],script[type="application/ld+json"]\').forEach(x=>x.remove());\n  }\n }\n if(document.readyState===\'loading\')document.addEventListener(\'DOMContentLoaded\',run,{once:true});else run();\n})();\n'
import hashlib
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from urllib.parse import unquote, urlsplit
from io import BytesIO

root=Path.cwd().resolve()
public=root/'public'
app=root/'src/App.jsx'
index=root/'index.html'
import subprocess
if root.name!='usewok-b44a4f6a' or subprocess.check_output(['git','branch','--show-current'],cwd=root,text=True).strip()!='usewok-V2.0' or Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=root,text=True).strip()).resolve()!=root:
    sys.exit('Projet et branche usewok-V2.0 requis.')
entry=root/'src/v2/local-main.jsx'
cat=root/'src/v2/editorial/catalog.json'
if not all(p.is_file() for p in (index,entry,cat,public/'landing.html',public/'blog.html',public/'blog-post.html')) or 'USEWOK_BLOG_FINITION_V2' not in entry.read_text():
    sys.exit('Installe le correctif blog finition V2 precedent.')
records=json.loads(cat.read_text());assert isinstance(records,list) and all('edition' in r for r in records)
if len({r['slug'] for r in records})!=len(records):sys.exit('Catalogue avec doublons : arret.')
FILES = {'brands/similarweb.png', 'tt-explore-search.js', 'tt-sp-cards.js', 'tt-tools-schema.js', 'onboarding-ready.html', 'flags/br.png', 'flags/nl.png', 'tt-parts/ws-logo.png', 'ic/antoine.jpg', 'tt-refer.js', 'tt-defense.css', 'ic/ic.css', 'models/deepseek.png', 'signup.html', 'tt-autotr.js', 'tt-onb.js', 'flags/de.png', 'tt-mnav.js', 'ai/ryze-cover.png', 'tt-defense.js', 'blog-post.html', 'tt-news.js', 'tt-setsearch.js', 'brands/trustpilot.png', 'models/perplexity.png', 'tt-defense2.css', 'tt-ic.js', 'onboarding-plan.html', 'tt-sp-menu.js', 'ai/substack.png', 'ai/substack.webp', 'tt-explore-detail-charts.js', 'logo.png', 'tt-explore-data.js', 'cursors/m-arrow.png', 'tt-changelog.css', 'flags/ch.png', 'flags/in.png', 'ai/linkedin.webp', 'models/mastodon.svg', 'tt-strategist.css', 'tt-tools-dist.js', 'tt-msettings.js', 'cursors/d-point.png', 'tt-fast.js', 'tt-defense3.css', 'tt-onb-foil.js', 'flags/be.png', 'models/claude.png', 'tt-general.js', 'tt-led.js', 'tt-ex-strengths.css', 'tt-affdots.js', 'tt-parts.js', 'tt-soon.js', 'tt-defense-more.js', 'flags/gb.png', 'tt-parts/notif.html', 'brands/producthunt.png', 'models/chatgpt.png', 'ai/tiktok.webp', 'invite.html', 'flags/ca.png', 'tt-aicar.js', 'tt-sp-content.js', 'ai/reddit.webp', 'logo-load.png', 'ai/moat-cover.png', 'brands/capterra.png', 'tt-tools.js', 'tt-chatlogo.js', 'usewok-workspace.html', 'tt-ai.css', 'tt-ext.js', 'ai/x.webp', 'brands/medium.png', 'tt-rail.js', 'tt-strategist-data.js', 'brands/forbes.png', 'tt-blogtr.js', 'ai/bluesky.webp', 'ai/mini.png', 'tt-ad.js', 'tt-ex-sentiment.css', 'tt-sp-day.js', 'team/antoine.png', 'cursors/m-point.png', 'flags/jp.png', 'tt-explore-detail-views.js', 'tt-defense-parts.js', 'brands/ryze.png', 'ic/help.html', 'models/gemini.png', 'mission.html', 'models/x-w.svg', 'tt-aiexp.js', 'tt-onb.css', 'tt-explore-detail-more.js', 'tt-explore.css', 'cursors/d-arrow.png', 'tt-explore-detail-answer.js', 'tt-invite.js', 'tt-affi.js', 'brands/g2.png', 'ic/conv.html', 'tt-defense5.css', 'tt-parts/parts.html', 'brands/ahrefs.png', 'tt-strategist-cal.js', 'tt-explore-detail-range.js', 'brands/moz.png', 'ai/nvidia.png', 'models/linkedin.svg', 'tt-skel.js', 'tt-defense-data.js', 'brands/semrush.png', 'brands/substack.png', 'ai/core.png', 'cursors/m-hand.png', 'tt-tools.css', 'tt-wsload.js', 'cursors/l-arrow.png', 'models/x.svg', 'ic/home.html', 'brands/youtube.png', 'pricing.html', 'brands/hubspot.png', 'antoine.png', 'tt-erosion.js', 'models/chatgpt-w.png', 'tt-brandtabs.js', 'contact.html', 'tt-defense4.css', 'tt-explore-replay.js', 'landing.html', 'ai/medium.webp', 'brands/stripe.png', 'tt-strategist.js', 'tt-pd-ask.js', 'tt-explore.js', 'tt-brand.js', 'tt-analyze.js', 'models/quora.svg', 'tt-announce.js', 'tt-explore-detail.css', 'cursors/d-hand.png', 'tt-homestats.js', 'tt-radar.js', 'tt-changelog.js', 'tt-sp-detail.js', 'tt-promo.js', 'brands/notion.png', 'models/medium.png', 'tt-darkfix.js', 'tt-explore-detail-more.css', 'tt-sp.css', 'tt-bento.js', 'tt-onb-country.js', 'ai/meta.png', 'ai/xiaomi.png', 'brands/wikipedia.png', 'flags/au.png', 'ai/medium-mark.svg', 'tt-confirm.js', 'onboarding.html', 'brands/reddit.png', 'models/grok.png', 'brands/shopify.png', 'flags/it.png', 'flags/es.png', 'terms-of-service.html', 'tt-strategist-replay.js', 'tt-notif.js', 'tt-defense-erosion.js', 'tt-defense-play.js', 'flags/us.png', 'tt-warroom.js', 'flags/fr.png', 'models/substack.png', 'tt-tools-edit.js', 'tt-plans.js', 'tt-parts/aff-hero.png', 'tt-explore-cards.js', 'tt-explore-detail.js', 'affiliate.html', 'models/grok-w.png', 'tt-ex-sentiment.js', 'tt-ex-strengths.js', 'blog.html', 'cursors/l-point.png', 'tt-apiegg.js', 'tt-cal.css', 'ic/msgs.html', 'ai/youtube.webp', 'cursors/l-hand.png', 'ai/mistral.svg', 'tt-tools2.css', 'tt-marquee.js', 'privacy-policy.html', 'tt-ai.js', 'ic/ic.js', 'tt-strategist2.css', 'models/hashnode.png', 'tt-profile.js'}
GUARD=r'''<script>
(function(){
  var isWorkspace=location.pathname==='/workspace';
  var pages=new Set(['/','/pricing','/blog','/blog','/contact','/mission','/affiliate','/privacy','/terms','/signup','/onboarding','/onboarding-plan','/onboarding-ready','/invite','/workspace']);
  function notify(kind,extra){if(parent!==window){parent.postMessage(Object.assign({kind:kind},extra||{}),'*');}}
  var toastTimer;
  function notice(message){
    var el=document.getElementById('uw-local-navigation-notice');
    if(!el){el=document.createElement('div');el.id='uw-local-navigation-notice';el.setAttribute('role','status');el.style.cssText='position:fixed;bottom:16px;left:50%;transform:translateX(-50%);max-width:calc(100% - 32px);width:max-content;padding:12px 16px;border:1px solid #555;border-radius:10px;background:#202020;color:#fff;font:13px/1.5 system-ui,sans-serif;z-index:2147483647;box-shadow:0 4px 20px #0005';document.body.appendChild(el);}
    el.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.remove();},4500);
  }
  function cancel(e){e.preventDefault();e.stopImmediatePropagation();}
  document.addEventListener('DOMContentLoaded',function(){
    notify('uw-preview-page',{file:location.pathname.split('/').pop()});
    if(location.pathname==='/signup'){
      var el=document.querySelector('#email');if(el){el.value='demo@example.invalid';el.readOnly=true;}
    }
    document.querySelectorAll('input[type=password]').forEach(function(el){el.readOnly=true;el.value='';});
  });
  function handle(e){
    var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    if(a.hasAttribute('data-uw-editorial-path'))return;
    var u;try{u=new URL(a.getAttribute('href'),location.href);}catch(_){return;}
    var label=(a.innerText||a.getAttribute('aria-label')||'').trim();
    if(u.origin===location.origin&&u.pathname==='/workspace'&&/login|sign\s*in/i.test(label)){
      cancel(e);notify('uw-preview-login');return;
    }
    // Keep the workspace's existing internal router in charge of its views.
    if(isWorkspace){if(u.origin!==location.origin){cancel(e);notice('External destination unavailable in the local demo.');}return;}
    if(u.origin!==location.origin){cancel(e);notice('External destination unavailable in the local demo.');return;}
    if(location.pathname==='/blog'&&u.pathname==='/blog'&&!/China\s*3PL\s*vs\s*EU\s*3PL/i.test(label)){
      cancel(e);notice('This article has not been imported into the V2 demo yet.');return;
    }
    // The pricing export has a Contact Sales hash but no target element.
    if(location.pathname==='/pricing'&&u.hash==='#contact-sales'&&u.pathname===location.pathname&&!document.getElementById('contact-sales')){
      cancel(e);notify('uw-preview-route',{file:'contact.html'});return;
    }
    // Only route real, imported pages; preserve same-page controls, language links,
    // query parameters, onboarding state and hash navigation inside the iframe.
    if(parent!==window&&pages.has(u.pathname)&&u.pathname!==location.pathname&&!u.search&&!u.hash){
      cancel(e);notify('uw-preview-route',{file:u.pathname.slice(1)});return;
    }
  }
  document.addEventListener('click',handle,true);
  document.addEventListener('auxclick',handle,true);
})();
</script>'''


# Copy the actual landing's nested mask/filter rules and active transform.
# Never modify the source landing or index.html.
def css_rule(text, selector):
    pos=text.index(selector+'{'); start=pos+len(selector); depth=0; quote=None; escaped=False
    for i in range(start,len(text)):
        c=text[i]
        if quote:
            if escaped:escaped=False
            elif c=='\\':escaped=True
            elif c==quote:quote=None
            continue
        if c in ('"',"'"):quote=c
        elif c=='{':depth+=1
        elif c=='}':
            depth-=1
            if depth==0:return text[pos:i+1]
    raise ValueError('Regle CSS non fermee : '+selector)
landing=(public/'landing.html').read_text(encoding='utf-8')
try:
    geometry=css_rule(landing,'.header_bg')
    # Select the second declaration, not the base geometry.
    start=landing.index('.header_bg{transition:')
    filters=css_rule(landing[start:],'.header_bg')
    active=css_rule(landing,'body[data-scrolling-started="true"] .header_bg')
    assert 'height:280%' in geometry and all('blur('+str(v)+'px)' in filters for v in (1,2,5,6))
    assert 'scaleY(1) translateY(-30%)' in active
except (ValueError,AssertionError) as e:sys.exit('Styles landing inattendus : '+str(e))
BLUR_CSS=geometry+filters+"""
/* Native landing mask stack. Do not change nav padding, stacking or mask geometry. */
.header > .header_bg{transition:none!important;pointer-events:none}
.breadcrumb_list.cc-blog > a.breadcrumb_link,
.breadcrumb_list.cc-blog > a.breadcrumb_link *,
.breadcrumb_list.cc-blog > div{font-size:11px!important;line-height:1.3!important}
.breadcrumb_list.cc-blog > a.breadcrumb_link{padding:3px 7px!important}
@media screen and (max-width:767px){
 .breadcrumb_list.cc-blog > a.breadcrumb_link,
 .breadcrumb_list.cc-blog > a.breadcrumb_link *,
 .breadcrumb_list.cc-blog > div{font-size:10px!important;line-height:1.3!important}
 .breadcrumb_list.cc-blog > a.breadcrumb_link{padding:3px 6px!important}
}
"""
BLUR_JS=r"""
(()=>{
 function init(){
  const root=document.documentElement, header=document.querySelector('.header');
  const bg=header?.querySelector(':scope > .header_bg'),nav=header?.querySelector(':scope > .nav_wrap');
  const target=document.querySelector('.breadcrumb_list.cc-blog')||document.querySelector('main h1');
  if(!bg||!nav||!target){console.warn('[UseWok blog] missing navigation or target');return;}
  // The export has malformed head/body markup. Append to the actual DOM head,
  // after the article's content has been rendered, not to a captured closing tag.
  const style=document.createElement('style');style.id='uw-blog-blur-final';style.textContent=__UW_CSS__;document.head.append(style);
  const css=bg.style;css.setProperty('transition','none','important');
  const y=()=>Math.max(0,window.scrollY||0,document.scrollingElement?.scrollTop||0);
  let threshold=8, initialBottom=null, width=0, frame=0;
  function measure(reset=false){
   const scroll=y();
   if(reset||initialBottom===null||scroll<=1||width!==innerWidth){initialBottom=nav.getBoundingClientRect().bottom;width=innerWidth;}
   threshold=Math.max(8,(target.getBoundingClientRect().top+scroll-initialBottom)*.5);
  }
  function update(){
   frame=0;measure();const on=y()>0&&y()>=threshold;
   // Inline important properties win over captured CSS. Same landing transform, no animation.
   css.setProperty('visibility',on?'visible':'hidden','important');
   css.setProperty('transform',on?'scaleY(1) translateY(-30%)':'scaleY(0) translateY(-30%)','important');
   root.dataset.uwBlogBlur=on?'on':'off';root.dataset.uwBlogBlurThreshold=String(Math.round(threshold));
   root.dataset.uwBlogRevision='blur-final-2';
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update);}
  // Initial render is already masked by the original template. Enforce the initial state immediately.
  update();
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',()=>{measure(true);queue();},{passive:true});
  window.addEventListener('load',queue,{once:true});window.addEventListener('pageshow',queue);
  document.fonts?.ready.then(queue);
  if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(queue);ro.observe(target);ro.observe(nav);}
  console.info('[UseWok blog] blur-final-2 active');
 }
 // Register after EDITORIAL_JS so the breadcrumb is already generated.
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
""".replace('__UW_CSS__',json.dumps(BLUR_CSS,ensure_ascii=True))


# Same listing frame across both editions; preserve browser back/forward and direct URLs.
import os, gzip, functools
from urllib.parse import parse_qs
source=entry.read_text(encoding='utf-8')
new=source
if 'USEWOK_BLOG_FAST_V2' not in source:
    def one(s,a,b):
        if s.count(a)!=1:sys.exit('Version du routeur inattendue : '+a[:90])
        return s.replace(a,b,1)
    new=one(new,'function Frame({file, label, query = ""}) {','function Frame({file, label, query = "", edition = null}) {\n  const initialQuery = useRef(query);\n  const editionRef = useRef(edition);\n  editionRef.current = edition;')
    new=one(new,'  const navigate = useNavigate();\n  useEffect(() => {','  const navigate = useNavigate();\n  const sendEdition = () => { if (editionRef.current) ref.current?.contentWindow?.postMessage({kind:"uw-blog-edition", edition:editionRef.current}, origin); };\n  useEffect(() => { sendEdition(); }, [edition]);\n  useEffect(() => {')
    new=one(new,"      if (event.data?.kind === 'uw-preview-login')", "      if (event.data?.kind === 'uw-blog-ready') sendEdition();\n      if (event.data?.kind === 'uw-preview-login')")
    new=one(new,"(file === 'usewok-workspace.html' ? '?view=home' : query)","(file === 'usewok-workspace.html' ? '?view=home' : edition ? initialQuery.current : query)")
    new=one(new,'ref={ref} src={origin','ref={ref} onLoad={sendEdition} src={origin')
    new=one(new,'function Branding() {', '''// USEWOK_BLOG_FAST_V2
function BlogRoute() {
  const {slug}=useParams();
  if (slug && slug !== 'advertise') return <EditorialFrame/>;
  const edition=slug==='advertise'?'advertise':'official';
  return <Frame key="blog-list" file="blog.html" label="Blog" edition={edition} query={edition==='advertise'?'?edition=advertise':''}/>;
}
function Branding() {''')
    new=one(new,'{pages.map(([path,file,label])=><Route key={path}',"{pages.filter(([path])=>path!=='/blog').map(([path,file,label])=><Route key={path}")
    new=one(new,' <Route path="/blog/advertise" element={<Frame key="advertise" file="blog.html" label="Advertise" query="?edition=advertise"/>}/>\n <Route path="/blog/:slug" element={<EditorialFrame/>}/>',' <Route path="/blog/:slug?" element={<BlogRoute/>}/>')
    backup=root.parent/('usewok-blog-fast-backup-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'));backup.mkdir();shutil.copy2(entry,backup/'local-main.jsx');entry.write_text(new,encoding='utf-8');print('Routeur sauvegarde :',backup,flush=True)
# Derivatives only; no change to originals or catalog. No network requests.
try:from PIL import Image,ImageOps
except ImportError:Image=None
media=public/'uw-blog-media'; optimized={}; before=after=0
if Image:
    import warnings
    for rec in records:
        slug=rec['slug'];
        if not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,220}',slug):continue
        original=media/(slug+'.jpg')
        if rec.get('cover')!='/uw-blog-media/'+slug+'.jpg' or not original.is_file() or original.is_symlink():continue
        try:
            stamp=hashlib.sha256(original.read_bytes()).hexdigest()[:12]
            sizes=[]
            with Image.open(original) as im:
                if im.width*im.height>36_000_000:continue
                im=ImageOps.exif_transpose(im).convert('RGB')
                for suffix,width,quality in [('thumb',720,82),('full',1440,86)]:
                    target=media/(slug+'-'+stamp+'-'+suffix+'.webp')
                    if not target.is_file():
                        pic=im.copy();pic.thumbnail((width,width),Image.Resampling.LANCZOS);temp=target.with_suffix('.tmp');pic.save(temp,'WEBP',quality=quality,method=4);os.replace(temp,target)
                    sizes.append(target)
            thumb,full=sizes;optimized[slug]={'thumb':'/uw-blog-media/'+thumb.name if thumb.stat().st_size<original.stat().st_size else rec['cover'],'cover':'/uw-blog-media/'+full.name if full.stat().st_size<original.stat().st_size else rec['cover']};before+=original.stat().st_size;after+=min(thumb.stat().st_size,original.stat().st_size)
        except Exception as exc:print('Image originale conservee :',slug,type(exc).__name__,flush=True)
    print(f'Couvertures optimisees : {len(optimized)} ; cartes {before:,} -> {after:,} octets.',flush=True)
else:print('Pillow absent : images originales conservees.',flush=True)
def prepared_records():
    return [dict(p,**optimized.get(p['slug'],{})) for p in json.loads(cat.read_text(encoding='utf-8'))]

BRIDGE_MODEL="// Public projection for the local Base44 preview. No promo codes or account information.\nimport {validateDraft, initialDraft} from './draft-model.mjs';\nimport {DEFAULT_PLANS} from '../lib/promo-kinds.js';\nexport const DRAFT_KEY='usewok.v2.admin.drafts.v1';\nconst pick=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x[k]]));\nconst noteFields=['title','description','media_type','media_url','poster_url','cta_label','cta_target'];\nconst date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))?x:'';\nexport function publicConfig(draft,now=Date.now()){\n const d=validateDraft(draft);\n const plans=Object.fromEntries(['starter','pro','business'].map(k=>[k,pick(d.plans.value[k],['monthly','quarterly','yearly'])]));\n const p=d.promotions.filter(p=>p.active&&Date.parse(p.starts_at)<=now&&Date.parse(p.ends_at)>now).sort((a,b)=>Date.parse(a.ends_at)-Date.parse(b.ends_at)||a.id.localeCompare(b.id))[0];\n const a=d.announcements.find(a=>a.active);\n // Stable fallback version for existing drafts without timestamps.\n const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);};\n const pub=x=>pick(x,noteFields);\n return {plans,promo:p?pick(p,['id','event','name','kind','value','applies_to','ends_at','show_banner']):null,\n announcement:a?{id:a.id+':'+hash(JSON.stringify([pub(a),a.tag,a.format,date(a.updated_date)])),format:a.format,tag:a.tag,...pub(a)}:null,\n news:d.announcements.filter(a=>a.show_in_news).slice().reverse().sort((a,b)=>(Date.parse(date(b.created_date))||0)-(Date.parse(date(a.created_date))||0)).slice(0,40).map(a=>({id:a.id,date:date(a.created_date),tag:a.tag,body:a.body,...pub(a)}))};\n}\nexport function readPublicConfig(storage,now=Date.now()){\n const raw=storage.getItem(DRAFT_KEY);\n return publicConfig(raw?JSON.parse(raw).payload:initialDraft(DEFAULT_PLANS),now);\n}\n"
BRIDGE_HOOK="import {useEffect,useState} from 'react';\nimport {DRAFT_KEY,readPublicConfig} from './admin-preview/public-config.mjs';\nconst endpoint='http://127.0.0.1:8767/__uw/config';\nexport function useLocalSiteConfig(){\n const [state,setState]=useState({token:null,error:''});\n const [attempt,retry]=useState(0);\n useEffect(()=>{\n  let alive=true,controller=null,previous=null;\n  async function sync(){\n   try{\n    if(!import.meta.env.DEV||!['127.0.0.1','localhost'].includes(location.hostname)||location.port!=='5173')throw Error('Local V2 preview only.');\n    if(import.meta.env.VITE_USEWOK_V2_ADMIN_DRAFTS==='local')throw Error('This bridge uses browser drafts only. Disable local Supabase draft mode first.');\n    const body=JSON.stringify(readPublicConfig(localStorage));\n    if(previous===body)return;\n    previous=body;controller?.abort();controller=new AbortController();const current=controller;\n    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body,signal:current.signal,cache:'no-store',credentials:'omit'});\n    if(!response.ok)throw Error('Local configuration unavailable ('+response.status+').');\n    const {token}=await response.json();if(!/^[a-f0-9]{32}$/.test(token||''))throw Error('Invalid local configuration response.');\n    if(alive&&controller===current)setState({token,error:''});\n   }catch(e){if(e.name==='AbortError'||!alive)return;previous=null;setState({token:null,error:e.message||'Local preview unavailable.'});}\n  }\n  const changed=e=>{if(e.key===DRAFT_KEY||e.key===null)void sync();};\n  const focus=()=>void sync();\n  window.addEventListener('storage',changed);window.addEventListener('focus',focus);void sync();\n  // Detect scheduled promotion changes while this local page remains open.\n  const timer=setInterval(sync,15000);\n  return()=>{alive=false;controller?.abort();clearInterval(timer);window.removeEventListener('storage',changed);window.removeEventListener('focus',focus);};\n },[attempt]);\n return {...state,retry:()=>retry(n=>n+1)};\n}\n"

# Local bridge: no data is written to Supabase or disk by the HTTP endpoint.
import secrets, threading, time
from collections import OrderedDict
ALLOWED_ORIGINS={'http://127.0.0.1:5173','http://localhost:5173'}
CONFIG_LOCK=threading.Lock(); CONFIGS=OrderedDict()
DEFAULT_CONFIG={'plans':{'starter':{'monthly':89,'quarterly':189,'yearly':499},'pro':{'monthly':169,'quarterly':349,'yearly':999},'business':{'monthly':299,'quarterly':629,'yearly':1799}},'promo':None,'announcement':None,'news':[]}
def checked_config(c):
    def need(ok):
        if not ok:raise ValueError('Invalid public configuration')
    def exact(x,keys):need(isinstance(x,dict) and set(x)==set(keys))
    def string(x,maxlen):need(isinstance(x,str) and len(x)<=maxlen)
    def enum(x,values):need(x in values)
    def url(x):
        string(x,2000);need(not x or bool(re.fullmatch(r'https://[^\s/]+(?:[/?#][^\s]*)?',x)) or bool(re.fullmatch(r'/(?![/\\])[^\s\\]*',x)))
    exact(c,['plans','promo','announcement','news']);exact(c['plans'],['starter','pro','business'])
    for p in c['plans'].values():
        exact(p,['monthly','quarterly','yearly'])
        for v in p.values():need(type(v) is int and 1<=v<=100000)
    p=c['promo']
    if p is not None:
        exact(p,['id','event','name','kind','value','applies_to','ends_at','show_banner']);string(p['id'],64);string(p['name'],40);string(p['ends_at'],64)
        enum(p['event'],['black_friday','cyber_monday','summer_sale','new_year','spring_sale']);enum(p['kind'],['percent_off','amount_off','first_payment','free_months','extended_trial']);enum(p['applies_to'],['monthly','quarterly','yearly','all'])
        need(type(p['value']) in (int,float) and 0<p['value']<=100000 and type(p['show_banner']) is bool)
        if p['kind'] in ('percent_off','first_payment'):need(p['value']<=100)
        datetime.fromisoformat(p['ends_at'].replace('Z','+00:00'))
    fields=['title','description','media_type','media_url','poster_url','cta_label','cta_target']
    def note(n,news=False):
        exact(n,fields+(['id','date','tag','body'] if news else ['id','format','tag']));string(n['id'],100);string(n['title'],80);string(n['description'],400);string(n['cta_label'],40);enum(n['tag'],['new','improved','none']);enum(n['media_type'],['none','image','video']);url(n['media_url']);url(n['poster_url'])
        if n['cta_target'] not in ['changelog','home','explorer','strategist','defense','folders']:url(n['cta_target'])
        if news:string(n['date'],64);string(n['body'],5000)
        else:enum(n['format'],['side','modal'])
    if c['announcement'] is not None:note(c['announcement'])
    need(isinstance(c['news'],list) and len(c['news'])<=40)
    for n in c['news']:note(n,True)
    return c

def config_script(token):
    # Snapshot is scoped to this iframe; subsequent internal navigation uses sessionStorage.
    with CONFIG_LOCK:
        item=CONFIGS.get(token) if token else None
    data=item[1] if item and time.monotonic()-item[0]<600 else None
    default=json.dumps(DEFAULT_CONFIG,ensure_ascii=True).replace('<','\\u003c')
    literal=json.dumps(data,ensure_ascii=True).replace('<','\\u003c')
    token_js=json.dumps(token if re.fullmatch(r'[0-9a-f]{32}',token) else '')
    return ('(function(){var k="uw.v2.site-config.snapshot",c='+literal+',fallback='+default+',token='+token_js+';'
        'try{if(c)sessionStorage.setItem(k,JSON.stringify({token:token,config:c}));else{var saved=JSON.parse(sessionStorage.getItem(k)||"null");if(saved&&(!token||saved.token===token))c=saved.config;}}catch(e){}'
        'c=c||fallback;if(c.promo&&Date.parse(c.promo.ends_at)<=Date.now())c.promo=null;window.ttConfig=c;})();').encode('utf-8')

# Install bridge hook and timestamp metadata in draft model, preserving all saved drafts.
bridge_model=root/'src/v2/admin-preview/public-config.mjs'
bridge_hook=root/'src/v2/useLocalSiteConfig.js'
draft_model=root/'src/v2/admin-preview/draft-model.mjs'
if not draft_model.is_file():sys.exit('Installe d abord usewok-admin-brouillons-v2.py.')
entry_old=entry.read_text(encoding='utf-8'); draft_old=draft_model.read_text(encoding='utf-8')
entry_new=entry_old;draft_new=draft_old
if 'USEWOK_LOCAL_SITE_CONFIG_V2' not in entry_new:
    def replace_one(s,a,b):
        if s.count(a)!=1:sys.exit('Version du fichier inattendue : '+a[:100])
        return s.replace(a,b,1)
    entry_new=replace_one(entry_new,"const ReactPreview = React.lazy", "// USEWOK_LOCAL_SITE_CONFIG_V2\nimport {useLocalSiteConfig} from './useLocalSiteConfig';\nconst ReactPreview = React.lazy")
    entry_new=replace_one(entry_new,'  const initialQuery = useRef(query);','  const config = useLocalSiteConfig();\n  const initialQuery = useRef(query);')
    entry_new=replace_one(entry_new,'  return <iframe key={file}', '''  if (config.error) return <div role="alert" style={{padding:24}}>Configuration locale indisponible : {config.error} <button onClick={config.retry} style={{textDecoration:'underline'}}>Réessayer</button></div>;
  if (!config.token) return <div role="status" style={{padding:24}}>Loading UseWok V2…</div>;
  const params = new URLSearchParams(file === 'usewok-workspace.html' ? '?view=home' : edition ? initialQuery.current : query);
  params.set('uwcfg',config.token);
  return <iframe key={file}''')
    entry_new=replace_one(entry_new,"src={origin + '/' + file + (file === 'usewok-workspace.html' ? '?view=home' : edition ? initialQuery.current : query)}","src={origin + '/' + file + '?' + params.toString()}")
if 'USEWOK_DRAFT_TIMESTAMPS_V2' not in draft_new:
    needle='  const row={...(idx>=0?next[key][idx]:{}),...data,id};'
    if draft_new.count(needle)!=1:sys.exit('Version de draft-model inattendue.')
    draft_new=draft_new.replace(needle,needle+"\n  // USEWOK_DRAFT_TIMESTAMPS_V2\n  const now=new Date().toISOString();row.created_date=idx>=0?(next[key][idx].created_date||''):now;row.updated_date=now;",1)
planned={entry:entry_new,draft_model:draft_new,bridge_model:BRIDGE_MODEL,bridge_hook:BRIDGE_HOOK}
for f in planned:
    if f.is_symlink():sys.exit('Lien symbolique refuse : '+str(f))
changes={f:t for f,t in planned.items() if not f.exists() or f.read_text(encoding='utf-8')!=t}
for f in (bridge_model,bridge_hook):
    if f.exists() and f in changes:sys.exit('Fichier de bridge deja present et different : '+str(f))
if changes:
    backup=root.parent/('usewok-site-config-backup-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'));backup.mkdir()
    for f in changes:
        if f.exists():
            dest=backup/f.relative_to(root);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,dest)
    for f,t in changes.items():f.write_text(t,encoding='utf-8')
    print('Bridge admin/site installe ; sauvegarde :',backup,flush=True)
else:print('Bridge admin/site deja installe.',flush=True)

class Handler(SimpleHTTPRequestHandler):
    def cors(self):
        origin=self.headers.get('Origin')
        if origin in ALLOWED_ORIGINS:self.send_header('Access-Control-Allow-Origin',origin);self.send_header('Vary','Origin')
    def response_bytes(self,body,kind='application/json; charset=utf-8'):
        self.send_response(200);self.send_header('Content-Type',kind);self.send_header('Content-Length',str(len(body)));self.cors();self.end_headers();return BytesIO(body)
    def local_host(self):return self.headers.get('Host')=='127.0.0.1:8767'
    def do_OPTIONS(self):
        if self.path!='/__uw/config' or not self.local_host() or self.headers.get('Origin') not in ALLOWED_ORIGINS:self.send_error(403);return
        self.send_response(204);self.cors();self.send_header('Access-Control-Allow-Methods','POST');self.send_header('Access-Control-Allow-Headers','Content-Type');self.send_header('Content-Length','0');self.end_headers()
    def do_POST(self):
        if self.path!='/__uw/config' or not self.local_host() or self.headers.get('Origin') not in ALLOWED_ORIGINS:self.send_error(403);return
        if self.headers.get_content_type()!='application/json':self.send_error(415);return
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=300000:raise ValueError('Size')
            c=checked_config(json.loads(self.rfile.read(size)))
        except (ValueError,TypeError,KeyError,OverflowError,RecursionError):self.send_error(400,'Invalid public config');return
        with CONFIG_LOCK:
            now=time.monotonic()
            for key in list(CONFIGS):
                if now-CONFIGS[key][0]>=600:del CONFIGS[key]
            token=secrets.token_hex(16);CONFIGS[token]=(now,c)
            while len(CONFIGS)>128:CONFIGS.popitem(last=False)
        with self.response_bytes(json.dumps({'token':token}).encode()) as data:self.copyfile(data,self.wfile)
    def do_PUT(self):self.send_error(403,'No writes in local demo')
    do_PATCH=do_DELETE=do_PUT

    def end_headers(self):
        self.send_header('Content-Security-Policy',"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self'; frame-src 'self' data: blob:; media-src 'self' data: blob:; form-action 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'self' http://127.0.0.1:5173 http://localhost:5173; sandbox allow-scripts allow-same-origin")
        self.send_header('Cache-Control','public, max-age=86400, immutable' if re.fullmatch(r'/uw-blog-media/[a-z0-9-]+-[0-9a-f]{12}-(thumb|full)[.]webp',urlsplit(self.path).path) else 'no-store')
        self.send_header('Referrer-Policy','no-referrer')
        if urlsplit(self.path).path in ('/blog','/blog'):self.send_header('X-UseWok-Blog-Revision','blur-final-2')
        super().end_headers()
    def send_head(self):
        if not self.local_host():self.send_error(403);return None
        parsed=urlsplit(self.path)
        if parsed.path=='/api/site-config':
            token=parse_qs(parsed.query).get('uwcfg',[''])[0]
            return self.response_bytes(config_script(token),'application/javascript; charset=utf-8')
        rel=unquote(parsed.path).lstrip('/') or 'landing.html'
        if rel not in FILES and not re.fullmatch(r'uw-blog-media/[a-z0-9][a-z0-9-]{0,250}[.](?:jpg|webp)',rel):
            self.send_error(404,'Unavailable in local demo');return None
        f=(public/rel).resolve()
        if not f.is_relative_to(public) or not f.is_file():
            self.send_error(404);return None
        if rel.endswith('.html'):
            html=f.read_text(encoding='utf-8')
            token=parse_qs(parsed.query).get('uwcfg',[''])[0]
            if re.fullmatch(r'[0-9a-f]{32}',token):
                html=html.replace('src="/api/site-config"','src="/api/site-config?uwcfg='+token+'"')
            if rel in ('blog.html','blog-post.html'):
                # Leave the captured hidden-state rule intact. Add the landing's layers and the live scroll state.
                # Filter per page; client list data is not included in the main listing.
                q=parse_qs(urlsplit(self.path).query)
                all_records=prepared_records()
                # Avoid legacy translation of the captured demo blog content.
                html=re.sub(r'<script[^>]*src=[^>]*tt-blogtr[.]js[^>]*>.*?</script>', '',html,flags=re.I|re.S)
                selected=q.get('article',[''])[0]
                records=[p for p in all_records if p['slug']==selected] if rel=='blog-post.html' else [{k:v for k,v in p.items() if k not in ('body','scope')} for p in all_records]
                if True:
                    payload=json.dumps(records,ensure_ascii=True).replace('<','\\u003c')
                    insertion='<script type="application/json" id="uw-editorial-data">'+payload+'</script><script>'+EDITORIAL_JS+'</script>'+'<script>'+BLUR_JS+'</script>'
                    html,n=re.subn(r'</body\s*>',lambda m:insertion+m.group(0),html,count=1,flags=re.I)
                    if not n:html+=insertion

            html,n=re.subn(r'(<head\b[^>]*>)',lambda m:m.group(0)+GUARD,html,count=1,flags=re.I)
            if not n:html,n=re.subn(r'(<html\b[^>]*>)',lambda m:m.group(0)+GUARD,html,count=1,flags=re.I)
            data=html.encode('utf-8')
            self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Vary','Accept-Encoding');
            if 'gzip' in self.headers.get('Accept-Encoding',''):
                data=gzip.compress(data,compresslevel=3);self.send_header('Content-Encoding','gzip')
            self.send_header('Content-Length',str(len(data)));self.end_headers();return BytesIO(data)
        self.path='/'+rel
        return super().send_head()
    def copyfile(self,source,outputfile):
        try:super().copyfile(source,outputfile)
        except (BrokenPipeError,ConnectionResetError):pass
    def log_message(self,*args):pass

try:server=ThreadingHTTPServer(('127.0.0.1',8767),partial(Handler,directory=str(public)))
except OSError as e:sys.exit('Arrete seulement l ancien serveur HTML 8767 avec Ctrl+C, puis relance. '+str(e))
print('V2 site-config : tarifs, promotions actives et annonces raccordes au brouillon local.',flush=True)
print('Blog : revision blur-final-2 conservee. Aucun paiement ni ecriture Supabase.',flush=True)
print('Catalogue, index.html et couvertures originales conserves.',flush=True)
print('Serveur HTML 8767 actif : http://127.0.0.1:5173/blog/advertise',flush=True)
try:server.serve_forever()
except KeyboardInterrupt:pass
finally:server.server_close()
