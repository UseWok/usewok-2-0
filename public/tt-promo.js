(function(){
// Every promotion surface of the site and the workspace follows the promotion set in the admin
// (window.ttConfig, loaded just before this file): the site's top bar, the pricing LED board,
// the home offer card, the packs window poster and the rail badge. Without a running promotion they all go.
var d=document,de=d.documentElement,C=window.ttConfig||{},P=C.promo||null,END=P?Date.parse(P.ends_at):0;
if(P&&!(END>Date.now()))P=null;
var EV={black_friday:['#ff6a00','255 106 0',0],cyber_monday:['#22d3ee','34 211 238',160],summer_sale:['#facc15','250 204 21',25],new_year:['#a78bfa','167 139 250',230],spring_sale:['#4ade80','74 222 128',115]};
function S(p,f){return '<svg viewBox="0 0 16 16" width=16 height=16 aria-hidden=true '+(f?'fill=currentColor':'fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round')+'>'+p+'</svg>';}
var ICON={black_friday:S('<path d="M8.9 1c.3 2.1-.8 3.3-1.9 4.4C5.9 6.5 4.6 7.8 4.6 10a3.4 3.4 0 0 0 6.8 0c0-1.3-.5-2.3-1.2-3.1.1 1-.3 1.8-1 2.1.5-2.8 0-5.8-1.3-8Z"/>',1),
  cyber_monday:S('<path d="M9.2 1.2 3 9h4.6l-.8 5.8L13 7H8.4z"/>',1),
  summer_sale:S('<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.3M8 13.2v1.3M1.5 8h1.3M13.2 8h1.3M3.4 3.4l.9.9M11.7 11.7l.9.9M3.4 12.6l.9-.9M11.7 4.3l.9-.9"/>'),
  new_year:S('<path d="M7 1.8l1.2 3.1 3.1 1.2-3.1 1.2L7 10.4 5.8 7.3 2.7 6.1l3.1-1.2zM12.2 9.6l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z"/>',1),
  spring_sale:S('<circle cx="8" cy="7" r="1.6"/><path d="M8 5.4C6.6 3.2 7 1.8 8 1.5c1 .3 1.4 1.7 0 3.9M9.6 7c2.2-1.4 3.6-1 3.9 0-.3 1-1.7 1.4-3.9 0M8 8.6c1.4 2.2 1 3.6 0 3.9-1-.3-1.4-1.7 0-3.9M6.4 7C4.2 8.4 2.8 8 2.5 7c.3-1 1.7-1.4 3.9 0M8 12.5v2"/>')};
// [ends in, cta, close, day unit, offers, periods, "ends on", short period for the LED boards]
var T={en:['Ends in','Claim the offer','Close banner','d',{pct:'Up to -<b>{v}%</b>',amt:'<b>{v} €</b> off',first:'-<b>{v}%</b> on your first payment',months:'<b>{v} months</b> free',trial:'<b>{v}-day</b> free trial'},{yearly:'on annual plans',quarterly:'on 3-month plans',monthly:'on monthly plans',all:'on all plans'},'Ends {d}'],
  fr:['Fin dans','J’en profite','Fermer la bannière','j',{pct:'Jusqu’à -<b>{v}%</b>',amt:'<b>{v} €</b> de remise',first:'-<b>{v}%</b> sur votre 1er paiement',months:'<b>{v} mois</b> offerts',trial:'Essai gratuit de <b>{v} jours</b>'},{yearly:'sur les plans annuels',quarterly:'sur les plans 3 mois',monthly:'sur les plans mensuels',all:'sur tous les plans'},'Se termine le {d}'],
  es:['Termina en','Aprovechar','Cerrar el banner','d',{pct:'Hasta -<b>{v}%</b>',amt:'<b>{v} €</b> de descuento',first:'-<b>{v}%</b> en tu primer pago',months:'<b>{v} meses</b> gratis',trial:'Prueba gratis de <b>{v} días</b>'},{yearly:'en los planes anuales',quarterly:'en los planes de 3 meses',monthly:'en los planes mensuales',all:'en todos los planes'},'Termina el {d}'],
  de:['Endet in','Jetzt sichern','Banner schließen','T',{pct:'Bis zu -<b>{v}%</b>',amt:'<b>{v} €</b> Rabatt',first:'-<b>{v}%</b> auf deine erste Zahlung',months:'<b>{v} Monate</b> gratis',trial:'<b>{v} Tage</b> kostenlos testen'},{yearly:'auf Jahrespläne',quarterly:'auf 3-Monats-Pläne',monthly:'auf Monatspläne',all:'auf alle Pläne'},'Endet am {d}'],
  it:['Termina tra','Approfitta','Chiudi il banner','g',{pct:'Fino al -<b>{v}%</b>',amt:'<b>{v} €</b> di sconto',first:'-<b>{v}%</b> sul primo pagamento',months:'<b>{v} mesi</b> gratis',trial:'Prova gratuita di <b>{v} giorni</b>'},{yearly:'sui piani annuali',quarterly:'sui piani trimestrali',monthly:'sui piani mensili',all:'su tutti i piani'},'Termina il {d}'],
  pt:['Termina em','Aproveitar','Fechar o banner','d',{pct:'Até -<b>{v}%</b>',amt:'<b>{v} €</b> de desconto',first:'-<b>{v}%</b> no primeiro pagamento',months:'<b>{v} meses</b> grátis',trial:'Teste grátis de <b>{v} dias</b>'},{yearly:'nos planos anuais',quarterly:'nos planos de 3 meses',monthly:'nos planos mensais',all:'em todos os planos'},'Termina a {d}'],
  nl:['Eindigt over','Profiteer nu','Banner sluiten','d',{pct:'Tot -<b>{v}%</b>',amt:'<b>{v} €</b> korting',first:'-<b>{v}%</b> op je eerste betaling',months:'<b>{v} maanden</b> gratis',trial:'<b>{v} dagen</b> gratis proberen'},{yearly:'op jaarplannen',quarterly:'op 3-maandsplannen',monthly:'op maandplannen',all:'op alle plannen'},'Eindigt op {d}'],
  zh:['剩余','立即抢购','关闭横幅','天',{pct:'最高 -<b>{v}%</b>',amt:'立减 <b>{v} €</b>',first:'首次付款 -<b>{v}%</b>',months:'免费 <b>{v} 个月</b>',trial:'<b>{v} 天</b>免费试用'},{yearly:'（年度套餐）',quarterly:'（季度套餐）',monthly:'（月度套餐）',all:'（所有套餐）'},'{d} 结束']};
var KIND={percent_off:'pct',amount_off:'amt',first_payment:'first',free_months:'months',extended_trial:'trial'},NOPER={first:1,trial:1};
var LED_PER={yearly:'ANNUAL',quarterly:'3 MONTHS',monthly:'MONTHLY',all:'ALL PLANS'};
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function lang(){var l=(ls('tt-lang')||de.lang||'en').slice(0,2);return T[l]?l:'en';}
function two(n){return (n<10?'0':'')+n;}
function parts(){var s=Math.max(0,Math.floor((END-Date.now())/1000)),dd=Math.floor(s/86400);s-=dd*86400;return [dd,Math.floor(s/3600),Math.floor(s%3600/60),s%60];}
function left(){var p=parts();return p[0]+T[lang()][3]+' '+two(p[1])+':'+two(p[2])+':'+two(p[3]);}
// the offer, with the figure in <b>; `per` adds the billing period when the kind has one
function offer(per){var t=T[lang()],k=KIND[P.kind]||'pct',v=new Intl.NumberFormat(de.lang||'en').format(P.value);
  return t[4][k].replace('{v}',v)+(per&&!NOPER[k]?' <span class=tt-ad__s>'+t[5][P.applies_to||'all']+'</span>':'');}
function plain(h){return h.replace(/<[^>]+>/g,'');}
// the LED boards' short lines: "-50% ANNUAL", "-20€ ALL PLANS", "+2 MONTHS", "30 DAYS FREE"
function ledLine(){var v=Math.round(P.value),k=KIND[P.kind];
  if(k==='amt')return '-'+v+'€ '+LED_PER[P.applies_to||'all'];if(k==='first')return '-'+v+'% 1ST PAY';if(k==='months')return '+'+v+' MONTHS';if(k==='trial')return v+' DAYS FREE';
  return ('-'+v+'% '+LED_PER[P.applies_to||'all']).slice(0,12);}
function ledBadge(){var v=Math.round(P.value),k=KIND[P.kind];return k==='amt'?'-'+v+'€':k==='months'?'+'+v+'M':k==='trial'?v+'D':'-'+v+'%';}
function theme(){return EV[P&&P.event]||EV.black_friday;}
window.ttPromoKit={promo:P,end:END,lang:lang,T:T,left:left,offer:offer,theme:theme,icon:function(){return ICON[P&&P.event]||ICON.black_friday;},esc:esc};
window.ttPromo=P;

// no promotion: every surface is hidden before the page draws, then removed
var st=d.createElement('style');
st.textContent='html[data-tt-nopromo] [data-announce],html[data-tt-nopromo] [data-deal],html[data-tt-nopromo] [data-testid=black-friday-rail-offer],html[data-tt-nopromo] [data-testid=black-friday-hero],html[data-tt-nopromo] section:has([data-testid=black-friday-home-card]){display:none!important}'+
  // no promotion: the header sits from the first frame where it ends once the top bar is removed (no jump on load)
  'html[data-tt-nopromo] body[data-scrolling-started="true"][data-nav-status="closed"] .header:has(>[data-announce]){padding-top:1em}'+
  'html[data-tt-nopromo] .page-wrapper:has(.header>[data-announce]){padding-top:0}'+
  '@media screen and (max-width:767px){html[data-tt-nopromo] body[data-scrolling-started="true"][data-nav-status="closed"] .header:has(>[data-announce]){padding-top:.75em}}'+
  // the footer language list: light text on its dark panel, whatever the footer tone
  '[data-locale-popover=panel]{color:#fff}'+
  '[data-tt-led-board]{display:block;width:100%;height:100%}'+
  // no event: the pricing "Save" tags keep the deal look, in violet
  'html[data-tt-nopromo] [data-pricing=group] .pricing_tag:not(.cc-btn){align-self:center;margin-top:.25em;margin-left:.25em;padding:.25em .5em;border:0;border-radius:.5em;background-color:color-mix(in srgb,#7d68f2 12%,transparent);color:#a594ff;font-variant-numeric:tabular-nums}'+
  'html[data-tt-nopromo] [data-pricing=group] .pricing_tag:not(.cc-btn) .text-xs{color:inherit}'+
  // no event: the struck "instead of" price still slides in and gets crossed out when the period changes, in violet
  'html[data-tt-nopromo] [data-pricing=group] .pricing_price__row{align-items:center}'+
  'html[data-tt-nopromo] [data-pricing=group] .deal_was{display:none!important;grid-template-columns:1fr;order:-1;margin-top:.375em;margin-right:.125em;transition:grid-template-columns var(--animation),margin-right var(--animation),opacity var(--animation)}'+
  'html[data-tt-nopromo] [data-pricing=group] .deal_was__in{overflow:hidden;min-width:0}'+
  'html[data-tt-nopromo] [data-pricing=group] .deal_was__price{position:relative;display:inline-block;margin:0 .1em;font-size:1.0625em;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;text-decoration:none;white-space:nowrap;color:color-mix(in srgb,currentColor 62%,transparent);transition:opacity var(--animation)}'+
  'html[data-tt-nopromo] [data-pricing=group] .deal_strike{position:absolute;left:-.0625em;right:-.0625em;top:calc(50% - .035em);height:.07em;border-radius:1em;background:#a594ff;transform-origin:0 50%;transition:transform var(--animation-xs)}'+
  'html[data-tt-nopromo] [data-pricing=group] .pricing_card:not([data-pricing-status=monthly]) .deal_strike{transform:scaleX(1);transition-delay:380ms}'+
  '@media (prefers-reduced-motion:reduce){html[data-tt-nopromo] [data-pricing=group] .deal_strike{transition:none}}'+
  'html[data-tt-nopromo] [data-pricing=group] .pricing_btn[data-pricing-status=active] .pricing_tag.cc-btn{background-color:color-mix(in srgb,#7d68f2 12%,transparent);color:#a594ff}';
// the right colour from the very first frame, never the Black Friday orange first:
// no event = the brand violet everywhere; an event = its own colour on every surface it tints
var VI='#7c5cff';
st.textContent+='html [data-pricing=group]{--deal-orange:'+VI+'!important;--deal-fire:'+VI+'!important;--deal-ink:#a594ff!important;--q4:'+VI+'!important;--gr-btn-orange:linear-gradient(135deg,#b8a9ff,'+VI+');--sh-orange:var(--sh-green)}html [data-pricing=group] .main_hero_bg__img{filter:hue-rotate(110deg) saturate(1.35) brightness(1.12)!important}';
if(!P)st.textContent+='html:root{--q4:'+VI+';--q4-on-fill:#fff}';
else if(P.event&&P.event!=='black_friday'){var tc=theme();
  st.textContent+='html:root{--q4:'+tc[0]+'}html [data-pricing=group]:has([data-deal]){--deal-orange:'+tc[0]+';--deal-fire:'+tc[0]+';--deal-ink:'+tc[0]+'}'+
    'html .announce_fire,html .announce_highlight,html .deal_tab__text{color:'+tc[0]+'}html [style*="--bf-led-glow"]{--bf-led-glow:rgb('+tc[1]+'/0.55)!important}'+
    (tc[2]?'html .bf-fire{filter:hue-rotate('+tc[2]+'deg) saturate(1.1)}':'');}
// the workspace "Choose plan" button: drawn in the event colour (violet with no event), never the fixed orange
st.textContent+='html button[class*="#fe7320_55%"],html button[class*="#fe7320_55%"]:hover{background:linear-gradient(135deg,color-mix(in srgb,var(--q4) 78%,#fff) 0%,var(--q4) 55%,color-mix(in srgb,var(--q4) 86%,#000) 100%)!important;box-shadow:none!important;color:#fff!important}';
// the footer language list on light pages (legal): a white panel with dark names, as the reference draws it
st.textContent+='[data-theme-section=invert] [data-locale-popover=group] [data-locale-popover=panel]{border:none;background-color:var(--neutral--white,#fff);box-shadow:var(--sh-base);color:var(--neutral--dark,#0f0f10)}'+
  '[data-theme-section=invert] [data-locale-popover=panel] a[hreflang]{color:inherit}';
(d.head||de).appendChild(st);de.toggleAttribute('data-tt-nopromo',!P);
// no promotion: the promotion blocks are taken out the moment they are parsed, so the page never draws with them
if(!P&&d.readyState==='loading'){var gone=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++){var n=ms[i].addedNodes[j];
    if(n.nodeType!==1)continue;if(n.matches('[data-deal],[data-announce]'))n.remove();else if(n.firstElementChild)[].forEach.call(n.querySelectorAll('[data-deal],[data-announce]'),function(x){x.remove();});}});
  gone.observe(de,{childList:true,subtree:true});d.addEventListener('DOMContentLoaded',function(){gone.disconnect();});}

function themed(el){if(!el||!P)return;var th=theme();el.style.setProperty('--q4',th[0]);el.style.setProperty('--bf-led-glow','rgb('+th[1]+'/0.55)');
  [].forEach.call(el.querySelectorAll('[style*="--bf-led-glow"]'),function(x){x.style.setProperty('--bf-led-glow','rgb('+th[1]+'/0.55)');});
  [].forEach.call(el.querySelectorAll('.bf-fire,:scope>canvas'),function(x){x.style.filter=th[2]?'hue-rotate('+th[2]+'deg) saturate(1.1)':'';});}
function txt(el,v){if(el&&el.textContent!==v){el.textContent=v;el.setAttribute('data-tt-notr','');}}
function endsOn(){var L={en:'en-US',fr:'fr-FR',es:'es-ES',de:'de-DE',it:'it-IT',pt:'pt-PT',nl:'nl-NL',zh:'zh-CN'}[lang()];
  return T[lang()][6].replace('{d}',new Date(END).toLocaleString(L,{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}));}

function paint(){
  if(!P){[].forEach.call(d.querySelectorAll('[data-announce],[data-deal]'),function(x){x.remove();});return;}
  var th=theme(),off=offer(false),short=ledLine();
  // the site's top bar
  [].forEach.call(d.querySelectorAll('[data-announce]'),function(a){var ev=a.querySelector('.announce_event');if(!ev)return;
    txt(ev.lastElementChild,P.name);var fi=a.querySelector('.announce_fire');if(fi){fi.style.color=th[0];if(P.event&&P.event!=='black_friday'&&!fi.hasAttribute('data-tt-ev')){fi.innerHTML=ICON[P.event];fi.setAttribute('data-tt-ev','');}}
    var o=a.querySelector('.text-a73'),h=offer(true).replace(/<b>/g,'<span class=announce_highlight style="color:'+th[0]+'">').replace(/<\/b>/g,'</span>').replace('tt-ad__s','hide-ld');
    if(o&&o.getAttribute('data-k')!==h){o.innerHTML=h;o.setAttribute('data-k',h);o.setAttribute('data-tt-notr','');}});
  // the pricing page's LED board
  [].forEach.call(d.querySelectorAll('[data-deal]'),function(b){txt(b.querySelector('.deal_tab__text'),P.name);txt(b.querySelector(':scope>.deal_sr'),P.name+': '+plain(offer(true))+'.');
    var pn=b.querySelector('.deal_panel');if(pn&&!pn.querySelector('[data-tt-led-board]')){pn.innerHTML='<svg data-tt-led-board viewBox="0 0 75 20" fill=none stroke-linecap=round aria-hidden=true preserveAspectRatio="xMidYMid meet"><defs><pattern id=tt-led-dl width=1 height=1 patternUnits=userSpaceOnUse><circle cx=.5 cy=.5 r=.3 fill="rgb(255 255 255 / 0.06)"></circle></pattern></defs><rect width=75 height=20 fill=url(#tt-led-dl)></rect>'+
      '<path data-l=top stroke="'+VI+'" stroke-width=.78 style="filter:drop-shadow(0 0 1.2px '+VI+')"></path><path data-l=clock stroke=#e9e4de stroke-width=.72></path></svg>';}
    var tp=pn&&pn.querySelector('[data-l=top]');if(tp)tp.setAttribute('d',ttLed.path(short,ttLed.x0(short,75),2));});
  // the workspace: packs window poster, home card, rail badge
  [].forEach.call(d.querySelectorAll('[data-testid=black-friday-hero]'),function(h){themed(h);txt(h.querySelector('.bf-slide'),P.name);txt(h.querySelector('.bf-stamp'),plain(off));txt(h.querySelector('.bf-rise'),endsOn());});
  [].forEach.call(d.querySelectorAll('[data-testid=black-friday-home-card]'),function(c){var sec=c.closest('section');themed(sec);txt(c.querySelector('span.uppercase'),P.name);
    var tp=c.querySelector('svg path[stroke="var(--bf-led)"]');if(tp)tp.setAttribute('d',ttLed.path(short,ttLed.x0(short,77),2.5));
    var bt=sec&&sec.querySelector(':scope>button');if(bt)bt.setAttribute('aria-label',P.name+': '+plain(off));});
  [].forEach.call(d.querySelectorAll('[data-testid=black-friday-rail-offer]'),function(r){themed(r);r.setAttribute('aria-label',P.name+': '+plain(off));
    var b=ledBadge(),p=r.querySelector('svg path[stroke="var(--bf-led)"]');if(p)p.setAttribute('d',ttLed.path(b,ttLed.x0(b,25),1.5));});
  tick();}

// one tick a second: every countdown on the page
function tick(){if(!P)return;if(Date.now()>=END){P=null;window.ttPromo=null;de.setAttribute('data-tt-nopromo','');paint();return;}
  var p=parts(),L=left(),T0=T[lang()][0],clock=two(Math.min(99,p[0]))+'d'+two(p[1])+two(p[2])+two(p[3]);
  [].forEach.call(d.querySelectorAll('[data-announce-clock]'),function(x){x.textContent=L;});
  // DD d HH MM SS in the cells of the boards (the colons stay where they are)
  var X=[3.5,9.5,15.5,27.5,33.5,45.5,51.5,63.5,69.5];function dots(y,xs){var s='';for(var i=0;i<9;i++)s+=ttLed.path(clock[i],xs[i],y);return s;}
  [].forEach.call(d.querySelectorAll('[data-testid=black-friday-home-card]'),function(c){var e=c.querySelector('svg path[stroke="#e9e4de"]');if(e)e.setAttribute('d',dots(12.5,X));
    var im=c.querySelector('[role=img]');if(im)im.setAttribute('aria-label',P.name+', '+L);});
  [].forEach.call(d.querySelectorAll('[data-deal] [data-l=clock]'),function(e){e.setAttribute('d',dots(11,X.map(function(x){return x-1;}))+ttLed.path(':',39.5,11)+ttLed.path(':',56.5,11));});
  [].forEach.call(d.querySelectorAll('[data-testid=black-friday-hero] [role=timer]'),function(t){[].forEach.call(t.querySelectorAll('[role=img]'),function(im,i){var v=two(Math.min(99,p[i]));
    if(im.getAttribute('aria-label')===v)return;im.setAttribute('aria-label',v);var e=im.querySelector('path[stroke="#efe6dc"]');if(e)e.setAttribute('d',ttLed.path(v,1.5,1.5));});});
  [].forEach.call(d.querySelectorAll('[data-tt-ad=tm]'),function(x){x.textContent=T0+' '+L;});}

var mt;function later(){clearTimeout(mt);mt=setTimeout(paint,60);}
function boot(){paint();setInterval(tick,1000);
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].addedNodes.length){later();return;}}).observe(d.body,{childList:true,subtree:true});
  new MutationObserver(later).observe(de,{attributes:true,attributeFilter:['lang']});}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();
