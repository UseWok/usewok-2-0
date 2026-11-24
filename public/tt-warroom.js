(function(){
// BrandTracker, second tab: "Live Calendar & Tactical Dispatch". Built from the reference's own card (white, base
// shadow, 1.5em corners, .5em padding, 228/140 visual on a 4% tint, title + path + 2% tag) and its data card
// (rows with an 8% fill). Monochrome, one violet accent: the AI agents laying out the month's publishing plan.
// Drawn on a fixed 820x440 stage scaled to the pane, so it is the same picture on every screen.
var d=document,s=d.currentScript,lay=s&&s.closest('[data-tabs-id=brandtracker]'),pane=lay&&lay.querySelectorAll('[data-tabs=pane]')[1];if(!pane)return;
var V='#7c5cff';
function S(p){return '<svg viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={research:S('<circle cx="7" cy="7" r="4"/><path d="M13 13l-3.2-3.2"/>'),strategy:S('<circle cx="8" cy="8" r="5.5"/><path d="M10.3 5.7L9 9 5.7 10.3 7 7z"/>'),
  writer:S('<path d="M10.5 2.8l2.7 2.7-7.4 7.4H3.1v-2.7z"/>'),dist:S('<path d="M2.8 6.5v3h2.4l4.6 3V3.5l-4.6 3zM12 6a2.6 2.6 0 0 1 0 4"/>'),
  spark:'<svg viewBox="0 0 16 16" fill=currentColor aria-hidden=true><path d="M8 1.5l1.5 4.1 4 1.4-4 1.4L8 12.5 6.5 8.4l-4-1.4 4-1.4zM12.6 10.6l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>',
  ck:S('<path d="M4 8.3l2.6 2.5L12 5.4"/>')};
var PTR='<svg class=wr-ptr viewBox="0 0 24 24" aria-hidden=true><path d="M4.5 2.8v16.4c0 .5.6.8 1 .4l3.7-3.5 2.6 5.6c.2.4.6.5 1 .4l1.8-.8c.4-.2.5-.6.4-1l-2.6-5.5h5.1c.5 0 .8-.6.4-1L5.5 2.4c-.4-.4-1-.1-1 .4z" fill="#0f0f10" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';

// a mini article inside the card visual: platform, cover, a few lines
function page(logo,lines,typing){return '<div class=wr-pg><div class=wr-pg__h><img src="'+logo+'" alt=""><i style="width:58px"></i></div><div class=wr-pg__cv></div>'+
  lines.map(function(w,k){return '<i class=wr-ln style="width:'+w+'%">'+(typing&&k===lines.length-1?'<b class=wr-caret></b>':'')+'</i>';}).join('')+'</div>';}
function card(x,o){return '<div class="wr-card'+(o.on?' is-on':'')+'" style="left:'+x+'px">'+
  '<div class=wr-vis>'+page(o.logo,o.lines,o.typing)+'</div>'+
  '<div class=wr-body><div class=wr-col><div class=wr-t>'+o.t+'</div><div class=wr-s>'+o.s+'</div></div><div class=wr-tag>'+o.tag+'</div></div>'+(o.extra||'')+'</div>';}
function row(ic,label,v){return '<div class=wr-row><i class=wr-fill style="transform:scaleX('+v/100+')"></i><span class=wr-ic>'+IC[ic]+'</span><span class=wr-rl>'+label+'</span><span class=wr-rv>'+(v===100?IC.ck:v+'%')+'</span></div>';}
function cursor(x,y,name){return '<div class=wr-ag style="left:'+x+'px;top:'+y+'px">'+PTR+'<span>'+name+'</span></div>';}

var ticks='';for(var i=1;i<=30;i++)ticks+='<i class="'+(i===24?'is-now':i<24?'is-set':'')+'"></i>';
var html='<div class=wr-plan><span class=wr-plan__ic>'+IC.spark+'</span><span class=wr-plan__t>November plan</span><span class=wr-days>'+ticks+'</span><span class=wr-plan__n>24/30</span></div>'+
  card(48,{logo:'/models/substack.png',lines:[92,74,84],t:'Mon 23 · 09:00',s:'Substack',tag:'Live'})+
  card(296,{logo:'/ai/medium-mark.svg',lines:[88,70,80],t:'Tue 24 · 15:30',s:'Medium',tag:'<span class=wr-ai>'+IC.spark+'AI</span>',on:1,
    extra:cursor(196,-8,'Strategy agent')})+
  card(544,{logo:'/models/x.svg',lines:[90,62],typing:1,t:'Wed 25 · 11:00',s:'X · LinkedIn',tag:'Draft',extra:cursor(150,92,'Writer agent')})+
  '<div class=wr-data>'+row('research','Research',100)+row('strategy','Strategy',100)+row('writer','Writing',68)+row('dist','Distribution',32)+'</div>';

var st=d.createElement('style');st.textContent=[
'.wr{position:absolute;inset:0;overflow:hidden}',
'.wr-st{position:absolute;left:50%;top:0;width:820px;height:440px;transform-origin:50% 0;color:#0f0f10;font-size:16px;line-height:1.3}',
'.wr-st img{display:block;object-fit:contain}.wr-st svg{display:block;width:100%;height:100%}',
// the month: one pill, one tick per day
'.wr-plan{position:absolute;left:50%;top:14px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;height:32px;padding:0 12px 0 10px;border-radius:999px;background:#fff;box-shadow:var(--sh-base);font-size:12px;white-space:nowrap}',
'.wr-plan__ic{width:14px;height:14px;color:'+V+'}.wr-plan__t{font-weight:500}.wr-plan__n{color:rgba(15,15,16,.5);font-weight:500;font-variant-numeric:tabular-nums}',
'.wr-days{display:flex;gap:3px;align-items:center}.wr-days i{width:3px;height:10px;border-radius:2px;background:rgba(15,15,16,.1)}.wr-days i.is-set{background:rgba(15,15,16,.72)}.wr-days i.is-now{height:14px;background:'+V+'}',
// the reference card
'.wr-card{position:absolute;top:128px;width:228px;padding:8px;border-radius:24px;background:#fff;box-shadow:var(--sh-base)}',
'.wr-card.is-on{top:68px;z-index:2}',
'.wr-vis{position:relative;aspect-ratio:228/140;border:1px solid color-mix(in srgb,currentColor 4%,transparent);background:color-mix(in srgb,currentColor 4%,transparent);border-radius:16px;overflow:hidden}',
'.wr-pg{position:absolute;left:16px;right:16px;top:16px;height:150px;padding:10px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px rgba(15,15,16,.04),0 2px 4px -1px rgba(15,15,16,.05);display:flex;flex-direction:column;gap:7px;-webkit-mask:linear-gradient(#000 52%,#0000 78%);mask:linear-gradient(#000 52%,#0000 78%)}',
'.wr-pg__h{display:flex;align-items:center;gap:6px}.wr-pg__h img{width:14px;height:14px;border-radius:4px;filter:grayscale(1)}.wr-pg__h i{height:6px;border-radius:3px;background:rgba(15,15,16,.12)}',
'.wr-card.is-on .wr-pg__h img{filter:none}',
'.wr-pg__cv{height:40px;flex:none;border-radius:6px;background:linear-gradient(135deg,rgba(15,15,16,.06),rgba(15,15,16,.02))}',
'.wr-ln{position:relative;display:block;height:5px;border-radius:3px;background:rgba(15,15,16,.08)}',
'.wr-caret{position:absolute;right:-4px;top:-3px;width:1.5px;height:11px;border-radius:1px;background:#0f0f10}',
'.wr-body{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding:12px 8px 8px}',
'.wr-col{display:flex;flex-direction:column}.wr-t{font-size:14px;font-weight:500;font-variant-numeric:tabular-nums}.wr-s{font-size:12px;color:rgba(15,15,16,.5)}',
'.wr-tag{padding:3px 6px;border-radius:8px;border:1px solid color-mix(in srgb,currentColor 2%,transparent);background:color-mix(in srgb,currentColor 2%,transparent);font-size:12px;font-weight:500;color:rgba(15,15,16,.5)}',
'.wr-ai{display:flex;align-items:center;gap:3px;color:'+V+'}.wr-ai svg{width:11px;height:11px}',
// the reference data card: the agents running the plan
'.wr-data{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);width:264px;display:flex;flex-direction:column;gap:8px;padding:10px 8px;border-radius:16px;background:#fff;box-shadow:var(--sh-base);z-index:3}',
'.wr-row{position:relative;display:flex;align-items:center;padding:3px 5px;border-radius:8px;overflow:hidden;font-size:12px}',
'.wr-fill{position:absolute;inset:0;transform-origin:0 50%;background:color-mix(in srgb,'+V+' 8%,transparent)}',
'.wr-ic{position:relative;width:14px;height:14px;margin-right:5px;flex:none;color:rgba(15,15,16,.5)}',
'.wr-rl{position:relative;color:rgba(15,15,16,.6)}.wr-rv{position:relative;margin-left:auto;font-weight:500;color:rgba(15,15,16,.6);font-variant-numeric:tabular-nums}.wr-rv svg{width:13px;height:13px;color:'+V+'}',
// agents
'.wr-ag{position:absolute;z-index:5;pointer-events:none}.wr-ptr{width:18px!important;height:18px!important;filter:drop-shadow(0 2px 3px rgba(15,15,16,.25))}',
'.wr-ag span{position:absolute;left:13px;top:16px;white-space:nowrap;padding:3px 8px;border-radius:999px;background:#0f0f10;color:#fff;font-size:11px;font-weight:500;box-shadow:0 6px 14px -6px rgba(15,15,16,.5)}'
].join('');d.head.appendChild(st);

pane.innerHTML='<div class=wr><div class=wr-st>'+html+'</div></div>';
var wr=pane.querySelector('.wr'),stg=pane.querySelector('.wr-st');
function fit(){var w=wr.clientWidth,h=wr.clientHeight;if(!w||!h)return;var k=Math.min(w/820,h/440);stg.style.top=Math.max(0,(h-440*k)/2)+'px';stg.style.transform='translateX(-50%) scale('+k+')';}
fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(wr);addEventListener('resize',fit);
})();
