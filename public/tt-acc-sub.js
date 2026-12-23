(function(){
// Account menu › "Referrals & deals" and "Help": each opens its own dark sub-menu (same surface and rows as the account menu).
var d=document;
function S(p){return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var I={gift:S('<rect x="2.75" y="6.25" width="12.5" height="3" rx="1"/><path d="M3.75 9.25v5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1v-5M9 6.25v9M9 6.25S7.9 2.75 6 2.75a1.75 1.75 0 0 0 0 3.5M9 6.25s1.1-3.5 3-3.5a1.75 1.75 0 0 1 0 3.5"/>'),
  coins:S('<ellipse cx="7" cy="5.25" rx="4.25" ry="2"/><path d="M2.75 5.25v3c0 1.1 1.9 2 4.25 2s4.25-.9 4.25-2v-3"/><path d="M6.75 11.4v1.35c0 1.1 1.9 2 4.25 2s4.25-.9 4.25-2v-3c0-1.05-1.75-1.9-3.95-2"/>'),
  book:S('<path d="M3.25 3.75c0-.55.45-1 1-1h3.5A1.25 1.25 0 0 1 9 4v11.25a1.75 1.75 0 0 0-1.75-1.75h-4V3.75zM14.75 3.75c0-.55-.45-1-1-1h-3.5A1.25 1.25 0 0 0 9 4v11.25a1.75 1.75 0 0 1 1.75-1.75h4V3.75z"/>'),
  chat:S('<path d="M15.25 8.75a6.25 6.25 0 0 1-9.1 5.56L2.75 15.25l.94-3.4A6.25 6.25 0 1 1 15.25 8.75z"/>'),
  spark:S('<path d="M9 2.75v2.5M9 12.75v2.5M2.75 9h2.5M12.75 9h2.5M4.6 4.6l1.75 1.75M11.65 11.65l1.75 1.75M4.6 13.4l1.75-1.75M11.65 6.35l1.75-1.75"/>')};
function go(p){if(window.ttGo)ttGo(p);}
function ic(v){go({modal:null});setTimeout(function(){if(window.ttIC)ttIC.open(v);},60);}
var MENUS={
  'account menu referrals':[['Refer a friend',I.gift,function(){go({modal:'referral'});}],['Affiliate program',I.coins,function(){go({view:'affiliate',modal:null});}]],
  'account menu help':[['Help center',I.book,function(){ic('help');}],['Contact support',I.chat,function(){ic('home');}],["What\u2019s new",I.spark,function(){go({modal:'whatsnew'});}]]};
var sub=null,owner=null;
function close(){if(!sub)return;sub.remove();if(owner){owner.setAttribute('aria-expanded','false');owner.removeAttribute('data-popup-open');}sub=owner=null;}
function open(trig){var k=trig.getAttribute('data-testid'),items=MENUS[k];if(!items)return;if(owner===trig)return;close();
  var menu=trig.closest('[data-testid="account menu"]'),proto=menu&&menu.querySelector('[data-testid="account menu community roadmap"]');
  sub=d.createElement('div');sub.setAttribute('role','menu');sub.setAttribute('aria-label',trig.textContent.trim());sub.setAttribute('data-tt-accsub','');
  sub.className=(menu?menu.className:'surface-inverted surface-glass flex flex-col rounded-lg p-1.5')+' tt-accsub';
  items.forEach(function(it,i){var row;
    if(proto){row=d.createElement('div');row.className=proto.className;row.innerHTML=proto.innerHTML;var sp=row.querySelectorAll(':scope>span');if(sp[0])sp[0].innerHTML=it[1];if(sp[1])sp[1].textContent=it[0];}
    else{row=d.createElement('div');row.innerHTML='<span>'+it[1]+'</span><span>'+it[0]+'</span>';}
    row.setAttribute('role','menuitem');row.tabIndex=-1;row.setAttribute('data-sub-i',i);sub.appendChild(row);});
  sub._items=items;d.body.appendChild(sub);owner=trig;trig.setAttribute('aria-expanded','true');trig.setAttribute('data-popup-open','');
  var r=trig.getBoundingClientRect(),mr=menu?menu.getBoundingClientRect():r,w=sub.offsetWidth,h=sub.offsetHeight,x,y;
  if(mr.right+4+w<=innerWidth-8)x=mr.right+4;else if(mr.left-4-w>=8)x=mr.left-4-w;else x=Math.max(8,Math.min(r.left,innerWidth-w-8));
  y=(x>=mr.right||x+w<=mr.left)?Math.max(8,Math.min(r.top-6,innerHeight-h-8)):Math.min(r.bottom+4,innerHeight-h-8);
  sub.style.cssText='position:fixed;left:'+Math.round(x)+'px;top:'+Math.round(y)+'px;z-index:2147483300;width:220px;max-height:none';}
var css=d.createElement('style');css.textContent='.tt-accsub{animation:ttAccSub .12s ease both}.tt-accsub [role=menuitem]:hover,.tt-accsub [role=menuitem]:focus-visible{background:rgb(255 255 255/.08)}@keyframes ttAccSub{from{opacity:0;transform:scale(.97)}}';d.head.appendChild(css);
function trigOf(t){return t.closest&&t.closest('[data-testid="account menu referrals"],[data-testid="account menu help"]');}
d.addEventListener('pointerover',function(e){if(e.pointerType==='touch')return;var t=e.target;if(sub&&sub.contains(t))return;var tr=trigOf(t);if(tr){open(tr);return;}
  if(sub&&t.closest&&t.closest('[data-testid="account menu"] [role=menuitem]'))close();},true);
addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
  var row=sub&&t.closest('.tt-accsub [data-sub-i]');if(row){e.preventDefault();e.stopPropagation();var fn=sub._items[+row.getAttribute('data-sub-i')][2];close();fn();return;}
  var tr=trigOf(t);if(tr){e.preventDefault();e.stopPropagation();if(owner===tr)close();else open(tr);return;}
  if(sub&&!sub.contains(t))close();},true);
addEventListener('keydown',function(e){if(e.key==='Escape'&&sub){e.stopPropagation();var o=owner;close();if(o)o.focus();}},true);
addEventListener('resize',close);
var P=d.getElementById('tt-portal-account');if(P)new MutationObserver(function(){if(P.style.display==='none')close();}).observe(P,{attributes:true,attributeFilter:['style']});
})();
