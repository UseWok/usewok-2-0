(function(){
// BrandTracker, third tab: the reference bento (same classes, columns, offsets, cards and masks). Every card shows a
// figure, how it moved, and the agent that got it. Short labels only, nothing truncated.
var d=document,s=d.currentScript,lay=s&&s.closest('[data-tabs-id=brandtracker]'),pane=lay&&lay.querySelectorAll('[data-tabs=pane]')[2];if(!pane)return;
var old=pane.querySelector('.brand_analyze__layout');if(!old)return;
// kept from the reference: its two charts and its flags
var charts=[].map.call(old.querySelectorAll('.brand_analyze__chart img'),function(i){return i.outerHTML;});
var flags=[].map.call(old.querySelectorAll('.brand_analyze__visual.cc-country img'),function(i){return i.outerHTML;});
var UP='<svg xmlns=http://www.w3.org/2000/svg width=100% viewBox="0 0 12 12" fill=none class="icon cc-12"><path d="M6 11V1.25" stroke=currentColor stroke-linecap=round stroke-linejoin=round /><path d="M9.25 4.25L6 1L2.75 4.25" stroke=currentColor stroke-linecap=round stroke-linejoin=round /></svg>';
var FR='<svg viewBox="0 0 3 2" width=100% preserveAspectRatio="xMidYMid slice"><path fill=#002654 d="M0 0h1v2H0z"/><path fill=#fff d="M1 0h1v2H1z"/><path fill=#ce1126 d="M2 0h1v2H2z"/></svg>';
var DE='<svg viewBox="0 0 5 3" width=100% preserveAspectRatio="xMidYMid slice"><path d="M0 0h5v1H0z"/><path fill=#dd0000 d="M0 1h5v1H0z"/><path fill=#ffce00 d="M0 2h5v1H0z"/></svg>';
var L={chatgpt:'/models/chatgpt.png',claude:'/models/claude.png',gemini:'/models/gemini.png',perplexity:'/models/perplexity.png',grok:'/models/grok.png',deepseek:'/models/deepseek.png',meta:'/ai/meta.png',mistral:'/ai/mistral.svg'};
function im(src){return '<img src="'+src+'" alt="" class=tt-bn-im>';}
function card(i,title,body,agent){return '<div style=--index:'+i+' class=brand_analyze__card><div class="text-s weight-500">'+title+'</div>'+body+(agent?ag(agent):'')+'</div>';}
function rows(r,gap){return '<div class="flex-col '+(gap||'gap-6')+'">'+r.join('')+'</div>';}
function up(t){return '<div class="flex-row gap-4 text-green-dk">'+UP+'<div class=text-s>'+t+'</div></div>';}
function big(v,t,unit){return rows(['<div class="h5 tt-bn-big">'+v+(unit?'<span class="text-s text-fade tt-bn-u">'+unit+'</span>':'')+'</div>',up(t)]);}
// the agent that got the figure
function ag(t){return '<div class=tt-bn-ag><span class=tt-bn-av>'+im('/ai/mini.png')+'</span><span class="text-xs text-fade">'+t+'</span></div>';}
function logos(ks){return '<span class=tt-bn-lg>'+ks.map(function(k){return im(L[k]);}).join('')+'</span>';}
function line(vis,label,val,cls){return '<div class=brand_analyze__row><div class=flex-row><div class="brand_analyze__visual'+(cls||'')+'">'+vis+'</div><div class="text-s text-fade">'+label+'</div></div><div class=brand_analyze__data>'+val+'</div></div>';}
function gauge(vis,label,v,val,cls){return '<div class=tt-bn-gr>'+line(vis,label,val||v+'%',cls)+'<div class=tt-bn-tr><i style=width:'+v+'%></i></div></div>';}
function delta(v,t){return v+'%<span class="tt-bn-dt text-green-dk">'+t+'</span>';}
function pill(t,ks){return '<div class=tt-bn-st><span class="brand_analyze__cta"><span class="text-xs text-a73 weight-500">'+t+'</span></span>'+logos(ks)+'</div>';}
function spark(){return '<svg class=tt-bn-sp viewBox="0 0 120 32" preserveAspectRatio=none aria-hidden=true><defs><linearGradient id=tt-bn-spg x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color=#0f0f10 stop-opacity=.12 /><stop offset=1 stop-color=#0f0f10 stop-opacity=0 /></linearGradient></defs>'+
  '<path d="M0,28 C12,27 18,24 28,25 S44,19 54,20 S70,13 80,14 S100,6 120,3 V32 H0Z" fill=url(#tt-bn-spg) /><path d="M0,28 C12,27 18,24 28,25 S44,19 54,20 S70,13 80,14 S100,6 120,3" fill=none stroke=#0f0f10 stroke-width=1.5 stroke-linecap=round vector-effect=non-scaling-stroke /></svg>';}

var hero='<div style=--index:1 class="brand_analyze__main tt-bn-hero"><div class=brand_analyze_main__banner><img src="/ai/ryze-cover.png" alt="" class=tt-bn-im></div>'+
  '<div class="weight-500 text-center tt-bn-ht">Google Tools Compared</div>'+
  '<div class=tt-bn-cb><span class="text-xs text-fade">Cited by</span>'+logos(['chatgpt','claude','gemini','perplexity'])+'</div>'+
  '<div class="tt-bn-ag tt-bn-ag--c"><span class=tt-bn-av>'+im('/ai/mini.png')+'</span><span class="text-xs text-fade"><b>Writer</b> · published 2h ago</span></div></div>';

var C1=card(4,'Citation Share','<div class=brand_analyze__chart>'+(charts[0]||'')+'</div>')+
  card(4,'Monthly Citations',rows([line(im(L.chatgpt),'ChatGPT','1.2k',' cc-image'),line(im(L.perplexity),'Perplexity','860',' cc-image'),line(im(L.claude),'Claude','540',' cc-image')]));
var C2=card(2,'Sentiment AI',rows([big('91%','+18 pts in 30 days'),'<div class=tt-bn-sg>'+[['chatgpt',94],['claude',89],['gemini',91],['perplexity',90]].map(function(a){return '<div class=tt-bn-sgi><span class=tt-bn-sgl>'+im(L[a[0]])+'</span><span class="text-s weight-500">'+a[1]+'%</span><span class=tt-bn-tr><i style=width:'+a[1]+'%></i></span></div>';}).join('')+'</div>'],'gap-12'),'Analyst agent')+
  card(2,'Key AI-Cited Strengths',rows([pill('Best for autopilot',['chatgpt','claude','gemini']),pill('Most trusted',['perplexity','chatgpt']),pill('Fastest setup',['gemini','claude','perplexity'])],'gap-8'),'Strategy agent')+
  card(3,'Authority Volume',big('8,420','+2,140 live citations'),'Distribution agent');
var C3=hero+card(2,'Ad Value Equivalent',big('$184,200','$0 Paid Ads Spent',' this month')+spark(),'Distribution agent');
var engines=['chatgpt','gemini','claude','perplexity','grok','deepseek','meta','mistral'];
var C4=card(2,'Live in 8 AI engines','<div class=tt-bn-eng>'+engines.map(function(k){return '<span class=tt-bn-e>'+im(L[k])+'<i></i></span>';}).join('')+'</div>'+up('+2 engines this quarter'),'Distribution agent')+
  card(2,'Target Markets',rows([rows([gauge(flags[0]||'','US',65,'',' cc-country'),gauge(FR,'FR',23,'',' cc-country'),gauge(flags[2]||flags[1]||'','CA',12,'',' cc-country')],'gap-8'),
    '<div class=tt-bn-new><span class="brand_analyze__visual cc-country">'+DE+'</span><span class="text-xs text-a73 weight-500">New market: DE · Sentry</span></div>'],'gap-12'),'Research agent')+
  card(3,'Prompts Won',big('312','+46 this month'),'Strategy agent');
var C5=card(4,'Visibility/Week','<div class=brand_analyze__chart>'+(charts[1]||'')+'</div>')+
  card(4,'Avg. Answer Rank',big('#1.3','Across 4 LLMs'));

old.innerHTML='<div class="brand_analyze__col cc-40">'+C1+'</div><div class="brand_analyze__col cc-20">'+C2+'</div><div class=brand_analyze__col>'+C3+'</div><div class="brand_analyze__col cc-20">'+C4+'</div><div class="brand_analyze__col cc-40">'+C5+'</div>';

var st=d.createElement('style');st.textContent=
  '.tt-bn-im{width:100%;height:100%;object-fit:cover;display:block}'+
  '.tt-bn-ht{font-size:1.125em;line-height:1.2;letter-spacing:-.01em}'+
  '.tt-bn-chips{display:flex;justify-content:center;gap:.375em;white-space:nowrap}'+
  '.tt-bn-cb{display:flex;align-items:center;justify-content:center;gap:.5em}'+
  '.tt-bn-big{letter-spacing:-.02em;font-variant-numeric:tabular-nums}.tt-bn-u{margin-left:.5em;letter-spacing:0;font-weight:400;font-size:.52em}'+
  '.tt-bn-sg{display:grid;grid-template-columns:1fr 1fr;gap:.625em .75em}'+
  '.tt-bn-sgi{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.375em .4375em}.tt-bn-sgi .tt-bn-tr{grid-column:1/-1}'+
  '.tt-bn-sgl{width:1em;height:1em}.tt-bn-sgl img{object-fit:contain}'+
  '.tt-bn-lg{display:inline-flex;flex:none}.tt-bn-lg img{width:1em;height:1em;border-radius:50%;background:#fff;object-fit:contain;padding:.125em;box-shadow:0 0 0 1px rgba(15,15,16,.08),0 0 0 2px #fff}.tt-bn-lg img+img{margin-left:-.25em}'+
  '.tt-bn-ag{display:flex;align-items:center;gap:.375em;padding-top:.625em;border-top:1px solid color-mix(in srgb,currentColor 6%,transparent)}.tt-bn-ag--c{justify-content:center;border:0;padding:0 0 .25em}'+
  '.tt-bn-ag b{font-weight:500;color:#0f0f10}'+
  '.tt-bn-av{width:1.125em;height:1.125em;flex:none;border-radius:50%;overflow:hidden;background:#0f0f10;padding:.1875em;box-sizing:border-box}.tt-bn-av img{object-fit:contain}'+
  '.tt-bn-gr{display:flex;flex-direction:column;gap:.375em}'+
  '.tt-bn-tr{height:3px;border-radius:2px;background:rgba(15,15,16,.06);overflow:hidden}'+
  '.tt-bn-tr i{display:block;height:100%;border-radius:2px;background:#0f0f10}'+
  '.tt-bn-dt{margin-left:.375em;font-size:.857em;font-weight:500}'+
  '.tt-bn-st{display:flex;align-items:center;justify-content:space-between;gap:.5em;white-space:nowrap}'+
  '.tt-bn-new{display:flex;align-items:center;gap:.375em;padding:.3125em .5em;border-radius:.5em;background:rgba(15,15,16,.04);white-space:nowrap}'+
  '.tt-bn-eng{display:grid;grid-template-columns:repeat(4,1fr);gap:.5em}'+
  '.tt-bn-e{position:relative;aspect-ratio:1;border-radius:.625em;background:rgba(15,15,16,.04);display:flex;align-items:center;justify-content:center}'+
  '.tt-bn-e img{width:52%;height:52%;object-fit:contain}'+
  '.tt-bn-e i{position:absolute;top:.3125em;right:.3125em;width:.375em;height:.375em;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px #fff;animation:tt-bn-live 2s ease-in-out infinite}'+
  '@keyframes tt-bn-live{50%{opacity:.45}}@media (prefers-reduced-motion:reduce){.tt-bn-e i{animation:none}}'+
  '.tt-bn-sp{display:block;width:100%;height:2em;margin-top:.25em}'+
  // the whole set appears with its pane (fade + rise handled by the tabs), the cards themselves stay put
  '[data-tabs-id=brandtracker] [data-tabs=pane] .brand_analyze__card,[data-tabs-id=brandtracker] [data-tabs=pane] .brand_analyze__main{opacity:1;transform:none;transition:none}';
d.head.appendChild(st);
// the two side columns share one row rhythm: their cards of the same rank get the same height
var cols=old.children,A=cols[1],B=cols[3];
function even(){var a=A.children,b=B.children,n=Math.min(a.length,b.length),i;for(i=0;i<n;i++)a[i].style.minHeight=b[i].style.minHeight='';
  for(i=0;i<n;i++){var h=Math.max(a[i].offsetHeight,b[i].offsetHeight);if(!h)return;a[i].style.minHeight=b[i].style.minHeight=h+'px';}}
even();if(window.ResizeObserver)new ResizeObserver(even).observe(old);addEventListener('resize',even);
})();
