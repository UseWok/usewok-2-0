(function(){
// Search data › the cards under the chart: top pages, countries, devices, queries, findings and every page.
if(window.ttGscParts)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function F(n){return window.ttGscChart.fmt(n);}
function pct(x){return (x*100).toFixed(1)+'%';}
function path(u){try{var x=new URL(u);return (x.pathname+x.search)||'/';}catch(e){return u;}}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var I={page:S('<path d="M10.25 2.75h-4.5a2 2 0 0 0-2 2v8.5a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2v-6.5z"/><path d="M10.25 2.75v4.5h4"/>'),globe:S('<circle cx=9 cy=9 r=6.25 /><path d="M2.75 9h12.5M9 2.75c1.75 1.75 2.5 3.85 2.5 6.25S10.75 13.5 9 15.25C7.25 13.5 6.5 11.4 6.5 9S7.25 4.5 9 2.75z"/>'),
  device:S('<rect x=1.75 y=3.25 width=11 height=8 rx=1.5 /><path d="M5 14.75h4.5M7.25 11.25v3.5"/><rect x=12.25 y=6.75 width=4 height=8 rx=1 />'),query:S('<circle cx=7.75 cy=7.75 r=4.5 /><path d="M14.75 14.75l-3.8-3.8"/>'),
  find:S('<path d="M9 2.25l1.4 4.1 4.1 1.4-4.1 1.4L9 13.25l-1.4-4.1-4.1-1.4 4.1-1.4z"/>'),up:S('<path d="M3.25 12.25l4-4 3 3 4.5-4.5M10.75 6.75h4v4"/>'),down:S('<path d="M3.25 5.75l4 4 3-3 4.5 4.5M10.75 11.25h4v-4"/>'),warn:S('<path d="M9 6.25v3.5M9 12.25h.01"/><path d="M7.7 2.95L1.9 13a1.5 1.5 0 0 0 1.3 2.25h11.6A1.5 1.5 0 0 0 16.1 13L10.3 2.95a1.5 1.5 0 0 0-2.6 0z"/>'),
  open:S('<path d="M13.25 9.75v3.5a2 2 0 0 1-2 2h-6.5a2 2 0 0 1-2-2v-6.5a2 2 0 0 1 2-2h3.5M10.75 2.75h4.5v4.5M15.25 2.75L8.5 9.5"/>'),
  desk:S('<rect x=1.75 y=3.25 width=14.5 height=9 rx=1.5 /><path d="M6.25 15.25h5.5M9 12.25v3"/>'),mob:S('<rect x=5.25 y=1.75 width=7.5 height=14.5 rx=1.75 /><path d="M8.25 13.25h1.5"/>'),tab:S('<rect x=3.25 y=1.75 width=11.5 height=14.5 rx=1.75 /><path d="M8.25 13.25h1.5"/>')};
function card(cls,ic,title,hint,body){return '<section class="tt-gsc-card '+(cls||'')+'"><header class=tt-gsc-ch><span class=tt-gsc-ct>'+ic+'<h3>'+esc(title)+'</h3></span>'+(hint?'<small>'+hint+'</small>':'')+'</header>'+body+'</section>';}
function none(t){return '<p class=tt-gsc-none>'+esc(t)+'</p>';}
function list(rows,label,max){var mx=Math.max.apply(null,rows.map(function(r){return r.clicks;}).concat([1]));
  return '<ol class=tt-gsc-list>'+rows.slice(0,max||6).map(function(r,i){return '<li style="--i:'+i+'"><span class=tt-gsc-lk title="'+esc(r.k)+'">'+label(r)+'</span><span class=tt-gsc-bar><i style="width:'+(r.clicks/mx*100).toFixed(1)+'%"></i></span><b>'+F(r.clicks)+'</b><small>'+F(r.impressions)+'</small></li>';}).join('')+'</ol>';}
function pages(v){return card('',I.page,'Top pages','Clicks · impressions',v.pages&&v.pages.length?list(v.pages,function(r){return esc(path(r.k));}):none('No page appeared in search for this period.'));}
function countries(v){return card('tt-gsc-cmap',I.globe,'By country','Shaded by clicks',v.countries?'<div data-gsc-map></div>':none('Bing does not share a country breakdown.'));}
function devices(v){if(!v.devices)return card('',I.device,'By device','',none('Bing does not share a device breakdown.'));
  var tot=v.devices.reduce(function(n,r){return n+r.clicks;},0)||1,ic={DESKTOP:I.desk,MOBILE:I.mob,TABLET:I.tab},nm={DESKTOP:'Desktop',MOBILE:'Mobile',TABLET:'Tablet'},cls={DESKTOP:'a',MOBILE:'b',TABLET:'c'};
  var L=v.devices.slice().sort(function(a,b){return b.clicks-a.clicks;});
  return card('',I.device,'By device','Share of clicks','<div class=tt-gsc-stack>'+L.map(function(r){return '<i data-d='+cls[r.k]+' style="flex:'+Math.max(.5,r.clicks/tot*100).toFixed(2)+'" title="'+nm[r.k]+'"></i>';}).join('')+'</div>'+
    '<ul class=tt-gsc-dev>'+L.map(function(r){return '<li><span class=tt-gsc-dev-i data-d='+cls[r.k]+'>'+(ic[r.k]||'')+'</span><span><b>'+(nm[r.k]||esc(r.k))+'</b><small>'+F(r.impressions)+' impressions · CTR '+pct(r.ctr)+' · pos. '+r.position.toFixed(1)+'</small></span><em>'+(r.clicks/tot*100).toFixed(0)+'%</em></li>';}).join('')+'</ul>');}
function queries(v){return card('',I.query,'Top queries','Clicks · impressions',v.queries&&v.queries.length?list(v.queries,function(r){return esc(r.k);}):none('No query recorded for this period.'));}
function findings(F2){var T={up:['Opportunity',I.up],warn:['To fix',I.warn],down:['Losing ground',I.down]};
  return '<section class=tt-gsc-sec><header class=tt-gsc-sh><h3>Findings</h3><small>AI drafts for review · No automatic site changes</small></header>'+(F2&&F2.length?'<div class=tt-gsc-fd>'+F2.map(function(f,i){var t=T[f.tone]||T.warn;
    return '<article class=tt-gsc-f data-t='+f.tone+' style="--i:'+i+'"><span class=tt-gsc-f-i>'+t[1]+'</span><div><small>'+t[0]+'</small><b>'+esc(f.title)+'</b><p>'+esc(f.text)+'</p>'+(f.items&&f.items.length?'<span class=tt-gsc-f-l>'+f.items.map(function(x){return '<span title="'+esc(x)+'">'+esc(/^https?:/.test(x)?path(x):x)+'</span>';}).join('')+'</span>':'')+(window.ttAI&&window.ttDialog3&&!new URLSearchParams(location.search).has('demo')?'<button type=button data-gsc=fix data-index='+i+'>'+(window.ttDfIcons?.svg('techseo')||'')+' Ask Technical SEO for a fix</button>':'')+'</div></article>';}).join('')+'</div>':none('Nothing stands out in this period: no page losing clicks, no query stuck just off page one.'))+'</section>';}
function table(v,all){var L=(v.pages||[]).slice().sort(function(a,b){return b.clicks-a.clicks||b.impressions-a.impressions;}),shown=all?L:L.slice(0,15),G=L.some(function(p){return p.before!=null;});
  return '<section class=tt-gsc-sec><header class=tt-gsc-sh><h3>Pages</h3><small>'+L.length+' pages in search</small></header>'+(L.length?'<div class=tt-gsc-tw><table class=tt-gsc-t><thead><tr><th>Page</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Position</th>'+(G?'<th>Change</th>':'')+'</tr></thead><tbody>'+
    shown.map(function(p){var ch=p.before==null?'':p.before===0?(p.clicks?'<span data-t=up>New</span>':'—'):(function(){var x=Math.round((p.clicks-p.before)/p.before*100);return '<span data-t='+(x>=0?'up':'down')+'>'+(x>=0?'+':'')+x+'%</span>';})();
      return '<tr><td><a href="'+esc(p.k)+'" target=_blank rel=noopener title="'+esc(p.k)+'"><span>'+esc(path(p.k))+'</span>'+I.open+'</a></td><td>'+p.clicks.toLocaleString('en-US')+'</td><td>'+p.impressions.toLocaleString('en-US')+'</td><td>'+pct(p.ctr)+'</td><td>'+(p.position?p.position.toFixed(1):'—')+'</td>'+(G?'<td>'+ch+'</td>':'')+'</tr>';}).join('')+
    '</tbody></table></div>'+(L.length>15?'<button type=button class=tt-gsc-more data-gsc=all>'+(all?'Show fewer pages':'Show all '+L.length+' pages')+'</button>':''):none('No page appeared in search for this period.'))+'</section>';}
window.ttGscParts={pages:pages,countries:countries,devices:devices,queries:queries,findings:findings,table:table,esc:esc};
})();
