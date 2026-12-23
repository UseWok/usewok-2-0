(function(){
// Explorer search: the dark keyword palette from Home. "Where do you want to dig?" lists the AI assistants;
// picking one searches only what that assistant answers. Start search applies it to the Explorer table.
var d=document,box=null,S=null,ansCache={};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function svg(p,vb){return '<svg viewBox="'+(vb||'0 0 18 18')+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var IC={search:svg('<path d="M15.75 15.75l-4.11-4.11"/><circle cx="7.75" cy="7.75" r="5.5"/>'),back:svg('<path d="M11 4L6 9l5 5"/>'),x:svg('<path d="M13 5L5 13M5 5l8 8"/>'),
  exit:svg('<path d="M5 13L13 5M7 5h6v6"/>'),all:svg('<rect x="2.75" y="2.75" width="5" height="5" rx="1.5"/><rect x="10.25" y="2.75" width="5" height="5" rx="1.5"/><rect x="2.75" y="10.25" width="5" height="5" rx="1.5"/><rect x="10.25" y="10.25" width="5" height="5" rx="1.5"/>'),
  prompt:svg('<path d="M15.5 9a6.5 6.5 0 0 1-9.4 5.8L2.5 15.5l.7-3.6A6.5 6.5 0 1 1 15.5 9z"/>'),quote:svg('<path d="M4 5h4v4c0 2.5-1.2 4-3.3 4.6M10.5 5h4v4c0 2.5-1.2 4-3.3 4.6"/>'),link:svg('<path d="M7.5 10.5a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.8.8M10.5 7.5a3 3 0 0 0-4.2 0L4 9.8A3 3 0 0 0 8.2 14l.8-.8"/>')};
var FIELDS=[['prompts','Prompts',IC.prompt,'Search the prompts people ask'],['answers','Answers',IC.quote,'Search the words the assistant answers with'],['sources','Sources',IC.link,'Search the sites the assistant reads']];
var GLASS='surface-inverted surface-glass !shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_0_0_1px_rgba(255,255,255,0.07),inset_1.5px_0_0_rgba(255,150,170,0.09),inset_-1.5px_0_0_rgba(130,190,255,0.10),inset_0_-1px_0_rgba(180,220,255,0.06),inset_0_0_18px_rgba(255,255,255,0.035),0_28px_70px_-16px_rgba(0,0,0,0.65)]';
var BAR='surface-inverted flex w-full items-center gap-1.5 rounded-lg bg-black/35 p-2 text-surface-dark-foreground shadow-[inset_0_1px_2px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.07)] transition-shadow focus-within:shadow-[inset_0_1px_2px_rgba(0,0,0,0.5),inset_0_0_0_1px_rgba(255,255,255,0.16)] relative cursor-text';
var css='#tt-exs{position:fixed;z-index:2147481000;transform:translateX(-50%);display:flex;flex-direction:column;padding:0 0 24px;pointer-events:none;outline:none}'+
'#tt-exs>*{pointer-events:auto}#tt-exs-bd{position:fixed;inset:0;z-index:2147480999}'+
'#tt-exs .tt-exs-p{display:flex;flex-direction:column;gap:12px;max-height:100%;min-height:0;transform-origin:50% 0;animation:ttExsIn .22s cubic-bezier(.22,1,.36,1) both}'+
'#tt-exs[data-out] .tt-exs-p{animation:ttExsOut .14s ease-in both}'+
'@keyframes ttExsIn{from{opacity:0;scale:.97;translate:0 -4px}}@keyframes ttExsOut{to{opacity:0;scale:.98}}'+
'#tt-exs input{height:28px;min-width:0;flex:1;border:0;outline:0;background:transparent;padding:0 6px;font:inherit;font-size:var(--ds-text-base,14px);color:inherit}'+
'#tt-exs input::placeholder{color:var(--muted-foreground)}#tt-exs input::-webkit-search-cancel-button{display:none}'+
'.tt-exs-ib{position:relative;display:grid;place-items:center;flex:none;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:var(--muted-foreground);cursor:pointer;transition:background-color .1s,color .1s,scale .1s}'+
'.tt-exs-ib svg{width:16px;height:16px}.tt-exs-ib:hover{background:rgb(255 255 255/.08);color:var(--surface-dark-foreground,#fafafa)}.tt-exs-ib:active{scale:.94}'+
'.tt-exs-ib img{width:16px;height:16px;object-fit:contain;border-radius:4px;transition:opacity .15s,scale .15s}.tt-exs-ib>svg.bk{position:absolute;opacity:0;scale:.6;transition:opacity .15s,scale .15s}'+
'.tt-exs-ib[data-back]:hover>:not(.bk){opacity:0;scale:.6}.tt-exs-ib[data-back]:hover>svg.bk{opacity:1;scale:1}'+
'.tt-exs-hint{min-height:24px;display:flex;align-items:center;padding:0 6px;font-size:var(--ds-text-xs,11px);color:color-mix(in oklch,var(--muted-foreground) 70%,transparent)}'+
'.tt-exs-sc{display:flex;flex-direction:column;gap:12px;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}.tt-exs-sc::-webkit-scrollbar{display:none}'+
'.tt-exs-g{display:flex;flex-direction:column;gap:4px}.tt-exs-g+.tt-exs-g{border-top:1px solid rgb(255 255 255/.07);padding-top:8px}'+
'.tt-exs-h{display:flex;justify-content:space-between;padding:0 8px;font-size:var(--ds-text-xs,11px);color:var(--muted-foreground)}'+
'.tt-exs-o{display:flex;align-items:center;gap:8px;width:100%;height:40px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;outline:none;transition:background-color .1s,scale .1s}'+
'.tt-exs-o:active{scale:.99}.tt-exs-o[aria-selected=true]{background:rgb(255 255 255/.1)}'+
'.tt-exs-o[data-r]{height:48px;gap:12px}'+
'.tt-exs-t{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:6px;overflow:hidden;color:var(--muted-foreground)}.tt-exs-t svg{width:15px;height:15px}'+
'.tt-exs-t img{width:15px;height:15px;object-fit:contain}[data-r] .tt-exs-t{width:32px;height:32px;border-radius:8px;background:#fff}[data-r] .tt-exs-t img{width:18px;height:18px;border-radius:4px}'+
'.tt-exs-l{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.tt-exs-l>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tt-exs-l>span:first-child{font-size:var(--ds-text-base,14px)}.tt-exs-l>span+span{display:flex;align-items:center;gap:6px;font-size:var(--ds-text-xs,11px);color:var(--muted-foreground)}'+
'.tt-exs-l .dim{opacity:.6}.tt-exs-l b{font-weight:600}.tt-exs-l>span+span b{color:var(--surface-dark-foreground,#fafafa)}'+
'.tt-exs-fl{flex:none;width:14px;height:14px;border-radius:50%;object-fit:contain;box-shadow:none;border:0}'+
'.tt-exs-m{flex:none;display:flex;align-items:center;gap:6px;font-size:var(--ds-text-xs,11px);color:var(--muted-foreground);font-variant-numeric:tabular-nums}'+
'.tt-exs-m svg{width:12px;height:12px;opacity:0;translate:-3px 3px;transition:opacity .12s,translate .15s}.tt-exs-o[aria-selected=true] .tt-exs-m svg{opacity:1;translate:0 0}'+
'.tt-exs-v{flex:none;width:6px;height:6px;border-radius:50%;background:rgb(255 255 255/.22)}.tt-exs-v[data-v=c]{background:var(--brand,#a594ff)}.tt-exs-v[data-v=r]{background:#e5a23a}'+
'.tt-exs-f{display:flex;flex-wrap:wrap;gap:6px;padding:0 8px}'+
'.tt-exs-f button{display:flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:var(--muted-foreground);font:inherit;font-size:var(--ds-text-sm,12px);font-weight:500;cursor:pointer;box-shadow:inset 0 0 0 1px rgb(255 255 255/.08);transition:background-color .1s,color .1s,scale .1s}'+
'.tt-exs-f button svg{width:13px;height:13px}.tt-exs-f button:hover{color:var(--surface-dark-foreground,#fafafa)}.tt-exs-f button:active{scale:.97}'+
'.tt-exs-f button[aria-pressed=true]{background:rgb(255 255 255/.14);color:var(--surface-dark-foreground,#fafafa);box-shadow:inset 0 0 0 1px rgb(255 255 255/.12)}'+
'.tt-exs-e{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px 8px 14px;text-align:center;font-size:var(--ds-text-sm,12px);color:var(--muted-foreground)}'+
'.tt-exs-e__im{display:flex}.tt-exs-e__im img{width:28px;height:28px;margin-left:-6px;box-sizing:border-box;padding:4px;border-radius:8px;background:#fff;box-shadow:0 0 0 1.5px #2b2b2f;object-fit:contain}.tt-exs-e__im img:first-child{margin-left:0}'+
'.tt-exs-sc>.tt-exs-g:last-child{flex:1;display:flex;flex-direction:column}'+
'.tt-exs-ft{display:flex;justify-content:flex-end;margin-top:8px}'+
'.tt-exs-go{display:flex;align-items:center;gap:8px;height:36px;padding:0 12px;border:0;border-radius:12px;font:inherit;font-size:var(--ds-text-base,14px);font-weight:500;cursor:pointer;transition:filter .1s,scale .1s;animation:ttExsIn .32s cubic-bezier(.25,1,.5,1) both}'+
'.tt-exs-go:hover{filter:brightness(1.25)}.tt-exs-go:active{scale:.97}.tt-exs-go kbd{font:inherit;font-size:11px;opacity:.55}'+
'@media (max-width:767px){#tt-exs{left:8px!important;right:8px;width:auto!important;transform:none;padding:0}#tt-exs .tt-exs-p{height:100%;transform-origin:50% 100%;animation-name:ttExsUp}}'+
'@keyframes ttExsUp{from{opacity:0;translate:0 24px}}'+
'@media (prefers-reduced-motion:reduce){#tt-exs *{animation:none!important}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);

function mName(D,k){return D.models.filter(function(m){return m.k===k;})[0].n;}
function k1(v){if(v==null)return '—';return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function ans(D,p,k){var id=p.id+':'+k;if(!ansCache[id]){var r=p.res&&p.res[k];if(!r){ansCache[id]='';return '';}var A=D.answer(p,k);ansCache[id]=((A.open||'')+' '+(A.list||[]).map(function(x){return x.n+', '+x.d;}).join('. ')+' '+(A.close||'')).trim();}return ansCache[id];}
// case and accent blind, same length as the source so positions still point at the right letters
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');}
function fold(s){return String(s||'').split('').map(function(c){var f=norm(c);return f.length===1?f:c.toLowerCase();}).join('');}
// what one prompt matches for one assistant (or all of them): every word typed must be found, in any searched field
function match(D,p,k,q,fields){var ks=k?[k]:D.models.map(function(m){return m.k;}),words=norm(q).trim().split(/\s+/).filter(Boolean);
  if(!words.length)return {f:'none'};
  var pt=fold(p.t),srcs=(p.srcs||[]).map(function(x){return fold(x[0]+' '+x[1]+' '+(x[2]||''));}),A=ks.map(function(kk){return fold(ans(D,p,kk));});
  var ok=words.every(function(w){return (fields.prompts&&pt.indexOf(w)>=0)||(fields.sources&&srcs.some(function(s){return s.indexOf(w)>=0;}))||(fields.answers&&A.some(function(a){return a.indexOf(w)>=0;}));});
  if(!ok)return null;var w0=words[0];
  if(fields.prompts&&pt.indexOf(w0)>=0)return {f:'prompts'};
  if(fields.sources){var si=srcs.map(function(s){return s.indexOf(w0)>=0;}).indexOf(true);if(si>=0)return {f:'sources',s:p.srcs[si]};}
  for(var i=0;i<ks.length;i++){var j=A[i].indexOf(w0);if(j>=0)return {f:'answers',k:ks[i],a:ans(D,p,ks[i]),j:j};}
  return {f:'prompts'};}
function hlq(t,q){q=norm(q).trim().split(/\s+/)[0]||'';var i=fold(t).indexOf(q);if(!q||i<0)return '<span class=dim>'+esc(t)+'</span>';
  return '<span class=dim>'+esc(t.slice(0,i))+'</span><b>'+esc(t.slice(i,i+q.length))+'</b><span class=dim>'+esc(t.slice(i+q.length))+'</span>';}
function snip(a,j,n){var s=Math.max(0,j-24);return (s?'…':'')+a.slice(s,j+n+40).trim()+'…';}
function cites(p,k){var r=p.res&&p.res[k];return !!r&&(r.v==='c'||r.v==='r');}
function results(){var D=S.D,k=S.k,q=S.q.trim(),out=[];
  D.prompts.forEach(function(p){if(k&&!(p.res&&p.res[k]))return;var m=match(D,p,k,q,S.fields);if(m)out.push({p:p,m:m});});
  // the prompts the assistant cites you on come first, then the most asked
  out.sort(function(a,b){return (k?(cites(b.p,k)-cites(a.p,k)):((b.p.cited||0)-(a.p.cited||0)))||((b.p.vol||0)-(a.p.vol||0));});return out;}
function countFor(k){var D=S.D,q=S.q.trim();if(!q)return D.prompts.filter(function(p){return cites(p,k);}).length;
  return D.prompts.filter(function(p){return match(D,p,k,q,S.fields);}).length;}

// ---------- views ----------
function launcher(){var D=S.D,q=S.q.trim();
  var opts=[{k:'',n:'All assistants',ic:IC.all}].concat(D.models.map(function(m){return {k:m.k,n:m.n,img:'/models/'+m.k+'.png'};}));
  S.opts=opts.map(function(o){return {dest:o.k};});
  return '<div class=tt-exs-g><span class=tt-exs-h><span>Where do you want to dig?</span></span><div role=listbox aria-label="Assistants">'+
    opts.map(function(o,i){var n=o.k?countFor(o.k):(q?results().length:D.prompts.length);
      return '<button type=button role=option class=tt-exs-o data-i='+i+' aria-selected='+(i===S.sel)+'><span class="tt-exs-t bg-dark-raised">'+(o.img?'<img src="'+o.img+'" data-m="'+o.k+'" alt="">':o.ic)+'</span>'+
        '<span class=tt-exs-l><span>'+esc(o.n)+'</span></span><span class=tt-exs-m>'+(q?n+' match'+(n===1?'':'es'):o.k?n+' / '+D.prompts.length+' cited':D.prompts.length+' prompts')+IC.exit+'</span></button>';}).join('')+'</div></div>';}
function destination(){var D=S.D,k=S.k,q=S.q.trim(),r=results().slice(0,7),name=k?mName(D,k):'All assistants';
  S.opts=r.map(function(x){return {pick:x};});
  var f='<div class=tt-exs-g><span class=tt-exs-h><span>Search in…</span></span><div class=tt-exs-f role=group aria-label="Search fields">'+
    FIELDS.map(function(x){return '<button type=button data-fd='+x[0]+' aria-pressed='+!!S.fields[x[0]]+' title="'+x[3]+'">'+x[2]+x[1]+'</button>';}).join('')+'</div></div>';
  var h='<div class=tt-exs-g><span class=tt-exs-h><span>'+(q?esc(name):(k?'Most asked on '+esc(name):'Most asked prompts'))+'</span><span>'+(q?results().length+' results':'')+'</span></span>';
  if(!r.length)return f+h+'<div class=tt-exs-e><span class=tt-exs-e__im>'+(k?[k]:D.models.slice(0,4).map(function(m){return m.k;})).map(function(x){return '<img src="/models/'+x+'.png" data-m="'+x+'" alt="">';}).join('')+'</span>'+
    '<span>'+(q?'Nothing in '+esc(name)+' matches “'+esc(q)+'”. Try another word or another field.':'No prompts tracked on '+esc(name)+' yet.')+'</span></div></div>';
  return f+h+'<div role=listbox aria-label="Results">'+r.map(function(x,i){      var p=x.p,m=x.m,kk=k||m.k||(p.best?p.best.k:D.models[0].k),res=p.res[kk]||{v:'u'},
      rv=p.rivals&&p.rivals[0],top=res.pos===1&&res.v!=='n'?{n:D.brand,img:S.logo}:rv?{n:rv.n,img:rv.logo||'/api/logo?domain='+encodeURIComponent(rv.k)}:{n:mName(D,kk),img:'/models/'+kk+'.png'},sub;
      if(m.f==='answers')sub='<span class=dim>'+esc(mName(D,m.k))+':</span> '+hlq(snip(m.a,m.j,q.length),q);
      else if(m.f==='sources')sub='Reads '+hlq(m.s[1],q);
      else sub='<i class=tt-exs-v data-v='+res.v+'></i>'+(res.v==='n'||res.v==='u'?'Not cited':res.pos?'You #'+res.pos:'Cited')+' · '+esc(D.intent[p.intent]||'')+(rv?' · '+esc(rv.n)+' first':'');
      return '<button type=button role=option class=tt-exs-o data-r data-i='+i+' aria-selected='+(i===S.sel)+'><span class=tt-exs-t><img src="'+esc(top.img)+'" alt=""></span>'+
        '<span class=tt-exs-l><span>'+hlq(p.t,m.f==='prompts'?q:'')+'</span><span><img class=tt-exs-fl src="'+(p.mk&&p.mk[0]?'/flags/'+p.mk[0]+'.png':'/models/'+kk+'.png')+'" alt="">'+sub+'</span></span>'+
        '<span class=tt-exs-m>'+(p.vol==null?(p.cited||0)+'/'+D.models.length+' cite you':k1(p.vol)+' asks/mo')+IC.exit+'</span></button>';}).join('')+'</div></div>';}
function render(keepFocus){if(!box)return;var dest=S.view==='dest',k=S.k;
  var lead=dest?'<button type=button class=tt-exs-ib data-back aria-label="Back to assistants">'+(k?'<img src="/models/'+k+'.png" data-m="'+k+'" alt="">':IC.all)+'<svg class=bk viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round><path d="M11 4L6 9l5 5"/></svg></button>':'<span class=tt-exs-ib aria-hidden=true style=cursor:default>'+IC.search+'</span>';
  var bar=box.querySelector('[data-keyword-bar]');bar.firstChild.outerHTML=lead;
  box.querySelector('[data-clear]').style.display=S.q?'':'none';
  box.querySelector('.tt-exs-hint').textContent=dest?'Enter to open the selected prompt · Esc to go back':'Pick where to dig, or press Enter to search every assistant';
  // the panel keeps the size it opened with: typing never makes it jump, even when nothing matches
  var sc=box.querySelector('.tt-exs-sc');sc.style.minHeight=S.h?S.h+'px':'';sc.innerHTML=dest?destination():launcher();S.h=Math.max(S.h||0,Math.min(sc.offsetHeight,420));
  box.querySelector('.tt-exs-ft').innerHTML=dest?'<button type=button class="tt-exs-go '+GLASS+' text-surface-dark-foreground" data-go>Start search<kbd>⌘↵</kbd></button>':'';
  if(!keepFocus)S.inp.focus();}
function selMove(n){var len=S.opts.length;if(!len)return;S.sel=(S.sel+n+len)%len;
  [].forEach.call(box.querySelectorAll('[role=option]'),function(b){var on=+b.getAttribute('data-i')===S.sel;b.setAttribute('aria-selected',on);if(on)b.scrollIntoView({block:'nearest'});});}
function choose(i){var o=S.opts[i];if(!o)return;
  if('dest' in o){S.k=o.dest;S.view='dest';S.sel=0;render();return;}
  var p=o.pick.p,k=S.k||o.pick.m.k||(p.best?p.best.k:'chatgpt');var cb=S.onPick;close();cb&&cb(p,k);}
function apply(){var cb=S.onApply,v={q:S.q.trim(),k:S.k||null,fields:S.fields};close();cb&&cb(v);}

// phones: a sheet along the bottom, the full width of the screen. tablets: a wide, centred panel under the tabs.
var PH=matchMedia('(max-width:767px)'),TB=matchMedia('(max-width:1180px),(pointer:coarse) and (max-width:1366px)');
// every screen: the panel opens right over the search bar, centred on it and kept inside the screen
function place(){var b=S.anchor.getBoundingClientRect(),vw=innerWidth,top=Math.max(8,b.top-10);box.removeAttribute('data-sheet');
  var w=PH.matches?vw-16:TB.matches?Math.min(vw-32,Math.max(b.width+32,600)):Math.min(b.width+96,vw-16,640),c=b.left+b.width/2;
  c=Math.min(Math.max(c,8+w/2),vw-8-w/2);
  box.style.bottom='auto';box.style.top=top+'px';box.style.left=c+'px';box.style.width=w+'px';
  box.style.maxHeight='calc(100dvh - '+top+'px - 8px)';}
function open(o){if(box)close(true);S={D:o.D,q:o.q||'',k:o.k||'',view:o.k?'dest':'launcher',sel:0,fields:o.fields||{prompts:1,answers:1,sources:1},
    anchor:o.anchor,onApply:o.onApply,onPick:o.onPick,logo:o.logo||'/logo.png',opts:[]};
  var bd=d.createElement('div');bd.id='tt-exs-bd';d.body.appendChild(bd);
  box=d.createElement('div');box.id='tt-exs';box.setAttribute('role','dialog');box.setAttribute('aria-label','Explorer search');
  box.innerHTML='<div class="tt-exs-p '+GLASS+' rounded-2xl p-2 text-surface-dark-foreground" data-palette-panel>'+
    '<div style="display:flex;flex-direction:column;gap:6px"><div data-keyword-bar class="'+BAR+'"><span></span><input type=search autocomplete=off spellcheck=false placeholder="Type a keyword…" aria-label="Explorer search" role=combobox aria-expanded=true>'+
    '<button type=button class=tt-exs-ib data-clear aria-label=Clear>'+IC.x+'</button></div><div class=tt-exs-hint></div></div><div class=tt-exs-sc></div></div><div class=tt-exs-ft></div>';
  d.body.appendChild(box);S.inp=box.querySelector('input');S.inp.value=S.q;place();render();
  d.documentElement.setAttribute('data-modal-open','');
  bd.addEventListener('pointerdown',function(e){e.preventDefault();close();});
  S.inp.addEventListener('input',function(){S.q=S.inp.value;S.sel=0;var p=S.inp.selectionStart;render(true);});
  box.addEventListener('mousedown',function(e){if(e.target!==S.inp&&!e.target.closest('input'))e.preventDefault();});
  box.addEventListener('mousemove',function(e){var b=e.target.closest('[role=option]');if(b&&+b.getAttribute('data-i')!==S.sel){S.sel=+b.getAttribute('data-i');selMove(0);}});
  box.addEventListener('click',function(e){var t=e.target;
    if(t.closest('[data-back]')){S.view='launcher';S.sel=Math.max(0,S.D.models.map(function(m){return m.k;}).indexOf(S.k)+1);render();return;}
    if(t.closest('[data-clear]')){S.q='';S.inp.value='';render();return;}
    var f=t.closest('[data-fd]');if(f){var k=f.getAttribute('data-fd'),n=Object.keys(S.fields).filter(function(x){return S.fields[x];}).length;
      if(S.fields[k]&&n===1)return;S.fields[k]=S.fields[k]?0:1;S.sel=0;render();return;}
    if(t.closest('[data-go]')){apply();return;}
    var o=t.closest('[role=option]');if(o)choose(+o.getAttribute('data-i'));});
  addEventListener('resize',place);}
function close(fast){if(!box)return;var b=box,bd=d.getElementById('tt-exs-bd');box=null;removeEventListener('resize',place);if(bd)bd.remove();d.documentElement.removeAttribute('data-modal-open');
  if(fast){b.remove();return;}b.setAttribute('data-out','');setTimeout(function(){b.remove();},140);}
addEventListener('keydown',function(e){if(!box)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(S.view==='dest'){S.view='launcher';S.sel=0;render();}else close();return;}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();selMove(e.key==='ArrowDown'?1:-1);return;}
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();
    if(e.metaKey||e.ctrlKey){if(S.view==='launcher'){S.k='';}apply();return;}
    if(S.view==='launcher'&&S.q.trim()&&S.sel===0){S.view='dest';S.k='';render();return;}choose(S.sel);return;}
  if(e.key==='Backspace'&&S.view==='dest'&&!S.inp.value&&d.activeElement===S.inp){e.preventDefault();S.view='launcher';S.sel=0;render();}
  e.stopPropagation();},true);

window.ttExSearch={open:open,close:close,match:match,isOpen:function(){return !!box;}};
})();
