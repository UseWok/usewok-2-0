(function(){
// Explorer on phones and tablets: one card per prompt (one column on phones, two on tablets), built like the Shops cards.
// Chips, a three-figure bar, a preview of the answer with the top 4 names it ranks, then the prompt with Save and a menu.
var d=document,SK='tt-ex-saved',saved={},menu=null,mOwner=null,tE,tT;
try{saved=JSON.parse(localStorage.getItem(SK)||'{}')||{};}catch(e){}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p,w){return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.7)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var I={tag:S('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>'),bars:S('<path d="M5 20V10M12 20V4M19 20v-7"/>'),bot:S('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>'),
  link:S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  star:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
  mark:S('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',1.8),markOn:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/></svg>',
  dots:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="18.5" cy="12" r="1.7" fill="currentColor"/></svg>',
  chat:S('<path d="M21 12a8 8 0 0 1-11.6 7.2L4 20l.9-4.6A8 8 0 1 1 21 12z"/>'),spark:S('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
  copy:S('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),globe:S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  arrow:S('<path d="M8 16L16 8M9 8h7v7"/>'),eyeOff:S('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  eye:S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),chain:S('<path d="M9 15l6-6M11 6l1-1a4 4 0 0 1 5.7 5.7l-1 1M13 18l-1 1a4 4 0 0 1-5.7-5.7l1-1"/>')};
var VERD={c:'Cited',r:'Cited with caveat',m:'Uncited mention',n:'Not mentioned',f:'Failed',u:'No data yet'};
function k1(v){if(v==null)return '—';return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function mName(D,k){return D.models.filter(function(m){return m.k===k;})[0].n;}
function hl(D,t){return esc(t).split(esc(D.brand)).join('<mark>'+esc(D.brand)+'</mark>');}

// the preview changes from one card to the next, so the grid never repeats itself:
// what the assistant answers, the last 14 runs, or the podium it ranks
function pvAnswer(p,m,res,a,D){var ks={};p.rivals.forEach(function(c){ks[c.n]=c.k;});
  return '<div class=tt-xc__win><div class=tt-xc__bar><img src="/models/'+m+'.png" data-m="'+m+'" alt=""><span>'+esc(mName(D,m))+'</span><em data-v='+res.v+'>'+(res.v!=='n'?VERD[res.v]+(res.pos==null?'':' · #'+res.pos):VERD.n)+'</em></div>'+
    '<div class=tt-xc__q>'+esc(p.t)+'</div><p class=tt-xc__a>'+hl(D,D.real?a.text:a.list.map(function(x,i){return (i+1)+'. '+x.n;}).slice(0,4).join('  '))+'</p></div>';}
function pvRuns(p){var n=p.hist.filter(function(h){return h==='c'||h==='r';}).length;if(p.history){var count=p.hist.filter(function(h){return ['c','r','m','n'].indexOf(h)>=0;}).length;return '<div class=tt-xc__runs><div class=tt-xc__rh><b>'+n+'<small>/'+count+'</small></b><span>runs cited<br>recorded runs</span></div><span class=tt-xc__rbs>'+Array(14-p.hist.length).fill('<i data-v=u title="No data yet"></i>').join('')+p.history.map(function(h,i){return '<i data-v="'+h.v+'" style="--i:'+i+'" title="'+esc(h.at+' · '+VERD[h.v])+'"></i>';}).join('')+'</span></div>';}
  return '<div class=tt-xc__runs><div class=tt-xc__rh><b>'+n+'<small>/14</small></b><span>runs cited<br>last 14 days</span></div><span class=tt-xc__rbs>'+p.hist.map(function(v,i){return '<i data-v='+v+' style="--i:'+i+'"></i>';}).join('')+'</span></div>';}
function pvRank(p,m,a,D,ctx){var ks={};p.rivals.forEach(function(c){ks[c.n]=c.k;});
  return '<div class=tt-xc__rkh><img src="/models/'+m+'.png" data-m="'+m+'" alt="">'+esc(mName(D,m))+' ranks</div><div class=tt-xc__rk>'+a.list.slice(0,4).map(function(it,i){return '<span class=tt-xc__t'+(it.me?' data-me':'')+' title="'+esc((i+1)+'. '+it.n)+'"><i class=tt-xc__md data-n='+(i+1)+'>'+(i+1)+'</i>'+
    '<span class=tt-xc__tl><img src="'+(it.me?ctx.logo:'/brands/'+ks[it.n]+'.png')+'" alt=""></span><small>'+esc(it.n)+'</small></span>';}).join('')+'</div>';}
function card(r,j,D,ctx){var p=r.p,m=r.m,res=p.res[m],a=D.answer(p,m),kind=['answer','runs','rank'][j%3];
  var src=D.real?'—':0;if(!D.real)D.models.forEach(function(x){src+=p.res[x.k].src;});
  var pv=kind==='answer'?pvAnswer(p,m,res,a,D):kind==='runs'?pvRuns(p):pvRank(p,m,a,D,ctx);
  var sub=res.v!=='n'?'<i class=tt-xc__dot data-v='+res.v+'></i>'+esc(mName(D,m))+'<i class=tt-xc__sep></i><strong>'+(res.pos==null?'—':'#'+res.pos)+'</strong>':'<i class=tt-xc__dot data-v=n></i>Not cited<i class=tt-xc__sep></i>'+esc(p.lead.n)+' leads';
  var more=p.mk.length-1,on=saved[p.id];
  return '<article class=tt-xc data-card="'+esc(r.key)+'" data-open="'+p.id+'" data-m="'+m+'" tabindex=0 style="--r:'+j+'" aria-label="'+esc(p.t)+'">'+
    '<div class=tt-xc__chips><span class=tt-xc__chip>'+I.tag+'<b>'+esc(D.intent[p.intent])+'</b></span>'+
      '<span class=tt-xc__chip>'+(p.mk[0]?'<img class=tt-xc__fl src="/flags/'+p.mk[0]+'.png" alt="">':I.globe)+'<b>'+(p.mk[0]||'—').toUpperCase()+'</b>'+(more>0?'<span>+'+more+'</span>':'')+'</span>'+
      '<span class=tt-xc__chip><i class=tt-xc__st>'+I.star+'</i><b>'+(p.rank?'#'+p.rank:'—')+'</b></span></div>'+
    '<div class=tt-xc__kpi><span>'+I.bars+'<b>'+k1(p.vol)+'</b><em>/mo</em></span><span>'+I.bot+'<b>'+p.cited+'</b><em>/'+(D.real?p.sampled:D.models.length)+' cited</em></span><span>'+I.link+'<b>'+src+'</b><em>sources</em></span></div>'+
    '<div class=tt-xc__pv data-pv='+kind+'>'+pv+'</div>'+
    '<footer class=tt-xc__ft><span class=tt-xc__lg><span><img src="/models/'+m+'.png" data-m="'+m+'" alt=""></span></span>'+
      '<div class=tt-xc__nm><b data-card-name title="'+esc(p.t)+'">'+esc(p.t)+'</b><span>'+sub+'</span></div>'+
      '<button type=button class=tt-xc__rb data-card-act=save data-tip="'+(on?'Saved':'Save')+'" aria-pressed='+(on?'true':'false')+' aria-label=Save>'+(on?I.markOn:I.mark)+'</button>'+
      '<button type=button class=tt-xc__rb data-card-act=more aria-haspopup=menu aria-expanded=false aria-label="More actions">'+I.dots+'</button>'+
      '<button type=button data-hide="'+esc(r.key)+'" hidden></button></footer></article>';}
function html(rows,D,ctx){return '<div class=tt-xc-grid data-testid="explorer card results">'+rows.map(function(r,j){return card(r,j,D,ctx);}).join('')+'</div>';}

// ---------- save, menu, toast ----------
function persist(){try{localStorage.setItem(SK,JSON.stringify(saved));}catch(e){}}
function setSave(id,on){if(on)saved[id]=1;else delete saved[id];persist();
  [].forEach.call(d.querySelectorAll('.tt-xc[data-open="'+id+'"] [data-card-act=save]'),function(b){b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('data-tip',on?'Saved':'Save');b.innerHTML=on?I.markOn:I.mark;});
  toast(on?'Saved to your prompts':'Removed from saved',on?I.markOn:I.mark);}
function toast(t,ic){if(window.ttToast)return ttToast(t,{icon:ic});if(!tE){tE=d.createElement('div');tE.className='tt-ex-toast';tE.setAttribute('role','status');tE.style.paddingRight='14px';d.body.appendChild(tE);}
  tE.innerHTML=(ic||'')+'<span>'+esc(t)+'</span>';tE.removeAttribute('data-on');void tE.offsetWidth;tE.setAttribute('data-on','');clearTimeout(tT);tT=setTimeout(function(){tE.removeAttribute('data-on');},2400);}
function copy(t,lab){var ok=function(){toast(lab,I.copy);};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){legacy(t);ok();});else{legacy(t);ok();}}
function legacy(t){var a=d.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';d.body.appendChild(a);a.select();try{d.execCommand('copy');}catch(e){}a.remove();}
function closeMenu(){if(!menu)return;var m=menu;menu=null;if(mOwner)mOwner.setAttribute('aria-expanded','false');mOwner=null;m.removeAttribute('data-on');setTimeout(function(){m.remove();},140);}
function item(k,ic,lab){return '<button type=button role=menuitem data-mi='+k+'><span class=tt-xm__i>'+(ic||'')+'</span><span>'+lab+'</span></button>';}
function openMenu(btn,ctx){var c=btn.closest('.tt-xc'),id=c.getAttribute('data-open'),p=ctx.find(id);if(!p)return;closeMenu();
  var on=saved[id],m=d.createElement('div');m.className='tt-xm';m.setAttribute('role','menu');
  m.innerHTML=item('open',I.chat,'Open answer')+item('ai',I.spark,'Ask UseWok AI')+'<hr>'+item('copy',I.copy,'Copy prompt')+'<hr>'+
    item('gpt',I.globe,'Ask ChatGPT <span class=tt-xm__ar>'+I.arrow+'</span>')+'<hr>'+item('hide',ctx.hidden?I.eye:I.eyeOff,ctx.hidden?'Show prompt again':'Hide prompt')+'<hr>'+
    '<div class=tt-xm__g><button type=button role=menuitem data-mi=save>'+(on?I.markOn:I.mark)+'<span>'+(on?'Saved':'Save')+'</span></button><button type=button role=menuitem data-mi=link>'+I.chain+'<span>Copy link</span></button></div>';
  d.body.appendChild(m);menu=m;mOwner=btn;btn.setAttribute('aria-expanded','true');
  var r=btn.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.right-w)),y=r.top-h-8>8?r.top-h-8:Math.min(innerHeight-h-8,r.bottom+8);
  m.style.left=x+'px';m.style.top=y+'px';m.style.transformOrigin=(r.left+r.width/2-x)+'px '+(y<r.top?'100%':'0');
  requestAnimationFrame(function(){m.setAttribute('data-on','');});
  m.addEventListener('click',function(e){var b=e.target.closest('[data-mi]');if(!b)return;var k=b.getAttribute('data-mi'),q='https://chatgpt.com/?q='+encodeURIComponent(p.t);closeMenu();
    if(k==='open')c.click();else if(k==='ai'&&window.ttAI)ttAI.ask('How can I get '+ctx.D().brand+' cited first by AI assistants for the prompt "'+p.t+'"?');
    else if(k==='copy')copy(p.t,'Prompt copied');else if(k==='gpt')open(q,'_blank','noopener');else if(k==='link')copy(q,'Link copied');
    else if(k==='save')setSave(id,!saved[id]);else if(k==='hide'){var hb=c.querySelector('[data-hide]');if(hb)hb.click();}});
  m.addEventListener('keydown',function(e){var its=[].slice.call(m.querySelectorAll('[data-mi]')),i=its.indexOf(d.activeElement);
    if(e.key==='Escape'){e.preventDefault();var o=mOwner;closeMenu();if(o)o.focus();}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();its[(i+(e.key==='ArrowDown'?1:its.length-1))%its.length].focus();}});
  setTimeout(function(){var f=m.querySelector('[data-mi]');if(f&&matchMedia('(pointer:fine)').matches)f.focus({preventScroll:true});},30);}
addEventListener('pointerdown',function(e){if(menu&&!menu.contains(e.target)&&!(mOwner&&mOwner.contains(e.target)))closeMenu();},true);
addEventListener('scroll',function(e){if(menu&&!menu.contains(e.target))closeMenu();},true);
addEventListener('resize',closeMenu);

// ctx: {find(id) -> prompt, D() -> data, hidden}
function bind(root,ctx){root.addEventListener('click',function(e){var b=e.target.closest('[data-card-act]');if(!b)return;e.stopPropagation();
  var id=b.closest('.tt-xc').getAttribute('data-open');
  if(b.getAttribute('data-card-act')==='save')setSave(id,!saved[id]);else if(menu&&mOwner===b)closeMenu();else openMenu(b,ctx);});
  root.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('tt-xc')){e.preventDefault();e.target.click();}});}
window.ttExCards={html:html,bind:bind,close:closeMenu};
})();
