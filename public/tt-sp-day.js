(function(){
// A day of the calendar, opened as a panel on the right: its date, a filter (all, article, echoes),
// then the article and every echo as cards. A card opens the full preview; "…" opens its menu.
var d=document,el=null,ov=null,ctx=null,tab='all',back=null;
function items(it,c,kind,n,redraw){var S=ttSP,I=S.I,m=S.M(),o=[{ic:I.open,t:'Open details',fn:function(){ttSPDetail.open(it,c,kind==='echo'?'echoes':'article',redraw);}}];
  if(kind==='art')o.push({ic:I.copy,t:'Copy title',fn:function(){S.copy(it.title,'Title copied');}},{ic:I.copy,t:'Copy article',fn:function(){S.copy(S.plain(it,c),'Article copied');}});
  else o.push({ic:I.copy,t:'Copy post',fn:function(){S.copy(S.echo(it,c,n),m.NET[n]+' post copied');}});
  o.push({ic:I.link,t:'Copy link',fn:function(){S.copy('https://'+S.link(it,c),'Link copied');}},'sep',{ic:I.dl,t:'Download article',fn:function(){S.download(it,c);}});
  if(c.st(it)==='rev')o.push('sep',{ic:I.ok,t:'Approve',tone:'ok',fn:function(){c.approve(it);redraw&&redraw();}});
  return o;}
function ls(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function paid(){if(ls('tt-paid')==='1')return true;try{return !!(JSON.parse(ls('tt-onb')||'{}')||{}).plan;}catch(e){return false;}}
function grid(){var it=ctx.it,c=ctx.c,C=ttSPCards,h='';
  if(tab!=='echo')h+=C.art(it,c);if(tab!=='art')h+=it.nets.map(function(n){return C.post(it,c,n);}).join('');return h;}
function draw(){if(!el)return;var it=ctx.it,c=ctx.c,S=ttSP,n=it.nets.length;
  el.querySelector('.tt-sp-tabs').innerHTML=[['all','All',n+1],['art','Article',1],['echo','Echoes',n]].map(function(t){return '<button type=button role=tab aria-selected='+(tab===t[0])+' data-tab='+t[0]+'>'+t[1]+'<span>'+t[2]+'</span></button>';}).join('');
  var g=el.querySelector('.tt-sp-grid');g.innerHTML=grid();
  el.querySelector('.tt-sp-rev').hidden=c.st(it)!=='rev';}
function close(){if(!el)return;ttSPMenu.close();var a=el,b=ov;el=ov=null;a.removeAttribute('data-on');b.removeAttribute('data-on');setTimeout(function(){a.remove();b.remove();},260);
  d.documentElement.removeAttribute('data-tt-sp');back&&back.focus&&back.focus({preventScroll:true});}
function open(it,c){var S=ttSP,I=S.I;if(el)close();ctx={it:it,c:c};tab='all';back=d.activeElement;
  ov=d.createElement('div');ov.className='tt-sp-ov';el=d.createElement('div');el.className='tt-sp-sheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',S.date(it,c.D));el.tabIndex=-1;
  var free=!paid(),esc=function(v){return String(v==null?'':v).replace(/[&<>"]/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch];});};
  if(free){el.innerHTML='<header class=tt-sp-sh><span class=tt-sp-chip>'+I.cal+'<time>'+S.date(it,c.D)+'</time></span><button type=button class=tt-sp-x data-act=close aria-label=Close>'+I.x+'</button></header>'+
    '<div style="padding:20px 24px;display:flex;flex-direction:column;gap:12px"><span style="font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;opacity:.6">Your next opportunity</span>'+
    '<h3 style="margin:0;font-size:18px;line-height:1.35;font-weight:600">'+esc(it.title)+'</h3>'+
    '<p style="margin:0;font-size:14px;line-height:1.5;opacity:.7">Your agents found this gap from your AI visibility scans. Activate your strategy to get the article and its posts written and published for you.</p>'+
    '<button type=button data-act=activate data-slot=button style="align-self:flex-start;margin-top:4px;height:36px;padding:0 16px;border-radius:20px;border:0;background:#111;color:#fff;font-size:14px;font-weight:500;cursor:pointer">Activate your strategy</button></div>';}
  else el.innerHTML='<header class=tt-sp-sh><span class=tt-sp-chip>'+I.cal+'<time>'+S.date(it,c.D)+'</time></span><button type=button class=tt-sp-x data-act=close aria-label=Close>'+I.x+'</button></header>'+
    '<div class=tt-sp-tools><div class=tt-sp-tabs role=tablist aria-label="Show"></div><span class=tt-sp-rev hidden><i></i>Waiting for your approval</span></div><div class=tt-sp-grid></div>';
  d.body.appendChild(ov);d.body.appendChild(el);d.documentElement.setAttribute('data-tt-sp','');if(!free)draw();
  requestAnimationFrame(function(){ov.setAttribute('data-on','');el.setAttribute('data-on','');el.focus({preventScroll:true});});
  ov.addEventListener('click',close);
  el.addEventListener('click',function(e){var t=e.target.closest('[data-tab],[data-act],.tt-sp-card');if(!t)return;
    if(t.hasAttribute('data-tab')){tab=t.getAttribute('data-tab');draw();return;}
    var a=t.getAttribute('data-act');if(a==='close'){close();return;}if(a==='activate'){close();if(window.ttGo)ttGo({modal:'upgrade'});return;}
    var card=t.closest('.tt-sp-card'),kind=card&&card.getAttribute('data-kind'),n=card&&card.getAttribute('data-n');
    if(a==='approve'){c.approve(it);draw();return;}
    if(a==='menu'){ttSPMenu.open(t,items(it,c,kind,n,draw));return;}
    if(card)ttSPDetail.open(it,c,kind==='echo'?'echoes':'article',draw);});
  el.addEventListener('keydown',function(e){var card=e.target.classList&&e.target.classList.contains('tt-sp-card')&&e.target;if(card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();card.click();}});}
addEventListener('keydown',function(e){if(e.key==='Escape'&&el&&!ttSPMenu.isOpen()&&!ttSPDetail.isOpen()){e.preventDefault();close();}});
window.ttSPDay={open:open,close:close,items:items};
})();
