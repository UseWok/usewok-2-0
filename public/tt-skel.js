(function(){
// Skeleton loading: the real shell of a page or dialog shows at once, with soft placeholder bars where
// content is still loading. Placeholders keep the final size, so nothing jumps when the content arrives.
var d=document;
// the reference loading surface: a var(--muted) base crossed by the --skeleton-sweep band (foreground 18%,
// fading in and out across the band), travelling from -100% to 100% like its "chart-socle-sweep"
var css='.tt-sk{display:block;position:relative;overflow:hidden;flex:none;height:12px;border-radius:999px;background:var(--muted)}'+
'.tt-sk::after{content:"";position:absolute;inset:0;transform:translateX(-100%);background:linear-gradient(90deg,transparent,var(--skeleton-sweep,color-mix(in oklch,var(--foreground) 18%,transparent)),transparent);animation:ttSk 1.6s cubic-bezier(.4,0,.6,1) infinite}'+
'.tt-sk.s{border-radius:10px}.tt-sk.b{border-radius:16px}'+
'@keyframes ttSk{0%{transform:translateX(-100%)}to{transform:translateX(100%)}}'+
'.tt-sk-wrap{pointer-events:none;user-select:none}'+
'#tt-skel-modal{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.32)}'+
'html.dark #tt-skel-modal{background:rgba(0,0,0,.55)}'+
'#tt-skel-modal .c{position:relative;width:min(520px,100%);max-height:calc(100dvh - 32px);overflow:hidden;padding:22px 24px 26px;border-radius:20px;background:var(--popover,var(--background));color:var(--popover-foreground,var(--foreground));box-shadow:0 24px 64px -16px rgba(0,0,0,.35),0 0 0 1px color-mix(in oklab,var(--foreground) 8%,transparent)}'+
'#tt-skel-modal .h{display:flex;align-items:center;gap:10px;margin-bottom:22px;font-size:20px;font-weight:600;letter-spacing:-.015em}'+
'#tt-skel-modal .h svg{width:20px;height:20px;flex:none}'+
'#tt-skel-modal .x{all:unset;cursor:pointer;margin-left:auto;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;color:var(--muted-foreground);transition:background-color .15s,color .15s}'+
'#tt-skel-modal .x:hover{background:color-mix(in oklab,var(--foreground) 6%,transparent);color:var(--foreground)}'+
'#tt-skel-modal .tabs{display:flex;gap:22px;padding-bottom:12px;margin-bottom:20px;border-bottom:1px solid var(--border)}'+
'#tt-skel-modal .li{display:flex;gap:12px;margin-bottom:16px}#tt-skel-modal .li>div{flex:1;display:flex;flex-direction:column;gap:8px}'+
'@media (prefers-reduced-motion:reduce){.tt-sk::after{animation:none}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);

function bar(w,h,cls,extra){return '<span class="tt-sk'+(cls?' '+cls:'')+'" style="width:'+w+';height:'+(h||12)+'px'+(extra?';'+extra:'')+'"></span>';}
var X='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
var GIFT='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2.75" y="6.25" width="12.5" height="3" rx=".75"/><path d="M3.75 9.25v5.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-5.5M9 6.25v9.5M9 6.25C7.6 3.6 5.2 2.9 4.6 4.1c-.6 1.3 1.7 2.2 4.4 2.15zm0 0c1.4-2.65 3.8-3.35 4.4-2.15.6 1.3-1.7 2.2-4.4 2.15z"/></svg>';
var SPARK='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M8 2.75l1.2 3.3a1.5 1.5 0 0 0 .9.9l3.3 1.2-3.3 1.2a1.5 1.5 0 0 0-.9.9L8 13.55l-1.2-3.3a1.5 1.5 0 0 0-.9-.9l-3.3-1.2 3.3-1.2a1.5 1.5 0 0 0 .9-.9z"/></svg>';
var SHIELD='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M9 1.75l5.75 2.25v4.5c0 3.6-2.45 6.6-5.75 7.75C5.7 15.1 3.25 12.1 3.25 8.5V4z"/></svg>';
function head(ic,t){return '<div class=h>'+ic+'<span>'+t+'</span><button type=button class=x data-sk-close aria-label=Close>'+X+'</button></div>';}

var MODAL={
  referral:function(){return head(GIFT,'Friend referral')+'<div class=tabs>'+bar('64px',16)+bar('110px',16)+bar('92px',16)+'</div>'+bar('40%',16,'','margin-bottom:22px')+
    [0,1,2].map(function(){return '<div class=li>'+bar('18px',18,'s','border-radius:6px')+'<div>'+bar('70%',16)+bar('92%',14)+'</div></div>';}).join('')+
    bar('80%',16,'','margin:22px 0')+bar('100%',64,'b','margin-bottom:14px')+bar('100%',64,'b');},
  whatsnew:function(){return head(SPARK,'What\u2019s new')+[0,1,2,3].map(function(i){return '<div style="padding:14px 0;border-top:'+(i?'1px solid var(--border)':'0')+'"><div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:10px">'+bar('55%',16)+bar('48px',12)+'</div>'+bar('96%',12,'','margin-bottom:8px')+bar('78%',12)+'</div>';}).join('');},
  affverify:function(){return head(SHIELD,'Verify your affiliate account')+bar('92%',14,'','margin-bottom:8px')+bar('70%',14,'','margin-bottom:22px')+bar('30%',12,'','margin-bottom:10px')+bar('100%',40,'s','margin-bottom:22px')+
    '<div style="display:flex;justify-content:flex-end">'+bar('120px',36,'s')+'</div>';}
};
function pageBar(t){return '<header data-slot=page-bar class="sticky top-0 z-30 shrink-0 items-center gap-3 border-b border-border bg-surface-page flex h-[60px] px-6 max-md:px-3"><h1 class="shrink-0 truncate text-title font-semibold text-foreground">'+t+'</h1></header>';}
function card(){return '<div class="rounded-card border bg-card" style="padding:18px;display:flex;flex-direction:column;gap:10px;min-height:250px">'+
  '<div style="display:flex;justify-content:space-between;margin-bottom:6px">'+bar('40px',40,'s','border-radius:12px')+bar('84px',22)+'</div>'+
  bar('30%',10)+bar('72%',16)+bar('96%',12)+bar('88%',12)+bar('60%',12)+'<div style="flex:1"></div>'+
  '<div style="display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid var(--border)">'+bar('42%',12)+bar('22%',12)+'</div></div>';}
var VIEW={
  freetools:function(){return pageBar('Free Tools')+'<div class="w-full min-w-0 pb-24 pt-6 px-6 max-md:px-3 flex flex-col tt-sk-wrap"><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px">'+
    [72,96,98,92,74,92,128].map(function(w){return bar(w+'px',32);}).join('')+'</div><div class=tw-grid>'+[0,1,2,3,4,5].map(card).join('')+'</div></div>';},
  affiliate:function(){return '<div class="relative mx-auto w-full max-w-[64rem] px-4 pb-16 sm:px-8 lg:px-10 tt-sk-wrap"><div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:80px 0 48px">'+
    bar('min(640px,90%)',40)+bar('min(420px,70%)',14)+bar('150px',34,'s','margin-top:20px')+bar('90px',12)+'</div>'+
    '<div class="rounded-card border bg-card" style="max-width:576px;margin:40px auto 0;padding:24px;display:flex;flex-direction:column;gap:18px">'+bar('34%',14)+bar('100%',40,'s')+
    '<div style="display:flex;justify-content:space-between;padding-top:18px;border-top:1px solid var(--border)">'+bar('28%',12)+bar('36%',26)+'</div></div></div>';}
};

var mEl=null,vEl=null,vKey=null,mKey=null;
function clearModal(){if(mEl){mEl.remove();mEl=null;mKey=null;}}
function clearView(){if(vEl){vEl.remove();vEl=null;vKey=null;}}
window.ttSkel=function(s){
  var v=s.view;
  if(VIEW[v]&&!d.getElementById('tt-view-'+v)){if(vKey!==v){clearView();var anchor=d.getElementById('tt-view-home');if(anchor){
      vEl=d.createElement('main');vEl.id='tt-skel-view';vEl.setAttribute('aria-busy','true');vEl.className='relative flex min-h-[var(--app-svh)] min-w-0 flex-1 flex-col app-main';
      vEl.innerHTML='<div class=app-main-content>'+VIEW[v]()+'</div>';anchor.parentNode.insertBefore(vEl,anchor.nextSibling);vKey=v;}}}
  else clearView();
  var m=s.modal;
  if(MODAL[m]&&!d.getElementById('tt-portal-'+m)){if(mKey!==m){clearModal();mEl=d.createElement('div');mEl.id='tt-skel-modal';mEl.setAttribute('aria-busy','true');
      mEl.innerHTML='<div class=c role=dialog aria-label=Loading>'+MODAL[m]()+'</div>';d.body.appendChild(mEl);mKey=m;}}
  else clearModal();};
d.addEventListener('click',function(e){if(!mEl||!e.target.closest)return;if(e.target===mEl||e.target.closest('[data-sk-close]')){e.preventDefault();e.stopPropagation();if(window.ttGo)ttGo({modal:null});}},true);
d.addEventListener('tt-parts',function(){if(window.ttState)ttSkel(ttState);});
// every navigation (a window or a page opened by a click) shows its skeleton until its real content is ready
function hook(){var g=window.ttGo;if(!g||g.ttSk)return;window.ttGo=function(p){g(p);if(!window.ttPartsReady&&window.ttState)ttSkel(ttState);};window.ttGo.ttSk=1;
  if(!window.ttPartsReady&&window.ttState)ttSkel(ttState);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',hook);else hook();
})();
