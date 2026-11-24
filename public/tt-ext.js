(function(){
// The Extension rail button: a preview window opens beside it on hover or click and closes a moment after
// the pointer or a click goes elsewhere. Always the dark window, with no motion. The extension is not out yet,
// so its button only says Soon, greyed and not clickable.
var d=document,SEL='[data-testid="sidebar chrome extension"]',trg=null;
var T={en:['UseWok on every site','A brand’s AI visibility, mentions and rivals while you browse.','Soon'],
  fr:['UseWok sur chaque site','La visibilité IA, les mentions et les concurrents d’une marque pendant que vous naviguez.','Bientôt'],
  es:['UseWok en cada sitio','La visibilidad IA, las menciones y los rivales de una marca mientras navegas.','Pronto'],
  de:['UseWok auf jeder Website','KI-Sichtbarkeit, Erwähnungen und Konkurrenten einer Marke, während du surfst.','Bald'],
  it:['UseWok su ogni sito','La visibilità IA, le menzioni e i concorrenti di un brand mentre navighi.','Presto'],
  pt:['UseWok em cada site','A visibilidade IA, as menções e os concorrentes de uma marca enquanto navega.','Em breve'],
  nl:['UseWok op elke site','De AI-zichtbaarheid, vermeldingen en concurrenten van een merk terwijl je surft.','Binnenkort'],
  zh:['在每个网站上使用 UseWok','浏览时即可查看品牌的 AI 可见度、提及和竞争对手。','即将推出']};
function lang(){var l='en';try{l=(localStorage.getItem('tt-lang')||d.documentElement.lang||'en').slice(0,2);}catch(e){}return T[l]?l:'en';}
function ws(){return (window.ttWS&&ttWS.cur&&ttWS.cur())||{};}
var X='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
var st=d.createElement('style');st.textContent=
'.tt-xp{position:fixed;z-index:2147482000;width:276px;max-width:calc(100vw - 16px);padding:11px;border-radius:14px;background:#29292d;color:#fafafa;border:1px solid #3a3a40;box-shadow:0 24px 60px -18px rgb(0 0 0/.6);display:none}'+
'.tt-xp[data-on]{display:block}'+
'.tt-xp__pv{position:relative;height:136px;overflow:hidden;border-radius:10px;background:#333338}'+
'.tt-xp__w{position:absolute;left:50%;top:20px;width:204px;translate:-50% 0;padding:8px 0 0;border-radius:9px 9px 0 0;background:#111113;color:#fafafa;box-shadow:0 10px 30px -8px rgb(0 0 0/.6);font-size:11px}'+
'.tt-xp__h{display:flex;align-items:center;gap:6px;padding:0 9px 7px;font-size:12.5px;font-weight:600;letter-spacing:-.01em}.tt-xp__h img{width:17px;height:17px;border-radius:5px;object-fit:cover}.tt-xp__h svg{width:11px;height:11px;margin-left:auto;opacity:.7}'+
'.tt-xp__b{display:flex;flex-direction:column;align-items:center;gap:3px;padding:0 9px 8px}.tt-xp__b b{display:flex;align-items:center;gap:5px;font-size:11px}.tt-xp__b b img{width:17px;height:17px;border-radius:50%;object-fit:cover;background:#fff}'+
'.tt-xp__b small{font-size:9.5px;color:#a1a1aa}.tt-xp__m{display:flex;gap:5px}.tt-xp__m img{width:12px;height:12px;border-radius:3px;object-fit:contain}'+
'.tt-xp__c{margin:0 6px;padding:8px 9px 26px;border-radius:8px 8px 0 0;background:#fff;color:#18181b;box-shadow:0 0 0 3px rgb(255 255 255/.22)}.tt-xp__c div{display:flex;justify-content:space-between;font-size:10px;font-weight:600}.tt-xp__c div span{font-weight:500;color:#71717a}.tt-xp__c strong{display:block;margin-top:5px;font-size:17px;letter-spacing:-.02em}'+
'.tt-xp h3{margin:12px 2px 3px;font-size:14px;font-weight:600;line-height:1.3;letter-spacing:-.01em;color:#fafafa}'+
'.tt-xp p{margin:0 2px 12px;font-size:12.5px;line-height:1.45;color:#a1a1aa}'+
'.tt-xp__btn{display:flex;align-items:center;justify-content:center;height:38px;border-radius:9px;background:rgb(255 255 255/.07);color:rgb(255 255 255/.5);border:1px solid rgb(255 255 255/.06);font-size:13px;font-weight:600;cursor:not-allowed;user-select:none}';
d.head.appendChild(st);
var el=null,hideT=0,pinned=false;
function build(){var t=T[lang()],w=ws(),logo=w.logo||'/logo.png',nm=w.title||w.name||'UseWok';
  el=d.createElement('div');el.className='tt-xp';el.setAttribute('role','dialog');el.setAttribute('aria-label',t[0]);
  el.innerHTML='<div class=tt-xp__pv aria-hidden=true><div class=tt-xp__w><div class=tt-xp__h><img src="/logo.png" alt="">UseWok'+X+'</div>'+
    '<div class=tt-xp__b><b><img src="'+logo+'" alt="">'+String(nm).replace(/[&<>"]/g,'')+'</b><small>Nov 22, 2026 · France</small><span class=tt-xp__m>'+['chatgpt','gemini','claude','perplexity'].map(function(m){return '<img src="/models/'+m+'.png" alt="">';}).join('')+'</span></div>'+
    '<div class=tt-xp__c><div>AI visibility<span>More ↗</span></div><strong>72</strong></div></div></div>'+
    '<h3 data-tt-notr>'+t[0]+'</h3><p data-tt-notr>'+t[1]+'</p><div class=tt-xp__btn role=button aria-disabled=true data-tt-notr>'+t[2]+'</div>';
  d.body.appendChild(el);el.addEventListener('pointerenter',show);el.addEventListener('pointerleave',function(){if(!pinned)hide(110);});}
function place(){if(!trg||!trg.isConnected)return;var r=trg.getBoundingClientRect(),h=el.offsetHeight;el.style.left=Math.min(innerWidth-el.offsetWidth-8,r.right+12)+'px';el.style.top=Math.max(8,Math.min(innerHeight-h-8,r.bottom-h+8))+'px';}
function show(){clearTimeout(hideT);if(el&&el.getAttribute('data-lang')!==lang()){el.remove();el=null;}if(!el){build();el.setAttribute('data-lang',lang());}el.setAttribute('data-on','');place();}
function hide(ms){clearTimeout(hideT);hideT=setTimeout(function(){pinned=false;if(el)el.removeAttribute('data-on');},ms);}
// everything is delegated from the document, so the button works whenever the sidebar is (re)drawn, refresh included;
// it never leaves for the store: the link's address is taken off as soon as it exists
function find(t){return t&&t.closest?t.closest(SEL):null;}
function unlink(){[].forEach.call(d.querySelectorAll(SEL+'[href]'),function(a){a.removeAttribute('href');a.removeAttribute('target');a.setAttribute('role','button');a.tabIndex=0;});}
unlink();new MutationObserver(unlink).observe(d.documentElement,{childList:true,subtree:true});
d.addEventListener('pointerover',function(e){var t=find(e.target);if(t){trg=t;show();return;}
  if(el&&el.hasAttribute('data-on')&&!el.contains(e.target))hide(pinned?150:110);},true);
d.addEventListener('focusin',function(e){var t=find(e.target);if(t){trg=t;show();}},true);
d.addEventListener('focusout',function(e){if(find(e.target)&&!pinned)hide(110);},true);
d.addEventListener('click',function(e){var t=find(e.target);if(!t)return;e.preventDefault();e.stopPropagation();trg=t;pinned=true;show();},true);
d.addEventListener('keydown',function(e){var t=find(e.target);if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();trg=t;pinned=true;show();}});
d.addEventListener('pointerdown',function(e){if(el&&el.hasAttribute('data-on')&&!el.contains(e.target)&&!find(e.target))hide(80);});
addEventListener('keydown',function(e){if(e.key==='Escape')hide(0);});addEventListener('resize',function(){hide(0);});
})();
