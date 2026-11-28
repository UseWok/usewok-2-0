(function(){
// Friend referral, end to end: the invitation is kept in the browser, every step is recorded in the cloud
// (/api/referral), and on monthly prices the 10% of the first payment is shown, everywhere a pack is chosen.
var d=document,KEY='tt-invite',VK='tt-visitor',OFF=.10,AL='0123456789ABCDEFGHJKLMNPQRSTUVWXYZ',LANGS=['en','fr','es','de','it','pt','nl','zh'];
function valid(c){if(!/^UW[0-9A-HJ-NP-Z]{6}$/.test(c))return false;var s=0;for(var i=0;i<5;i++)s+=AL.indexOf(c[2+i])*(i+3);return AL[s%AL.length]===c[7];}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
// an invitation link carries the referrer's language and theme (/invite/<code>-<lang>-<l|d>): the journey opens that way
(function(){var p=new URLSearchParams(location.search),c=(p.get('c')||'').toLowerCase().split('-');
  if(c[1]&&LANGS.indexOf(c[1])>=0)ls('tt-lang',c[1]);
  if(c[2]==='l'||c[2]==='d'){var a={};try{a=JSON.parse(ls('tt-appearance')||'null')||{};}catch(e){}a.theme=c[2]==='d'?'dark':'light';ls('tt-appearance',JSON.stringify(a));}})();
function lang(){var l=(ls('tt-lang')||d.documentElement.lang||navigator.language||'en').slice(0,2).toLowerCase();return LANGS.indexOf(l)<0?'en':l;}
function theme(){var t=null;try{t=(JSON.parse(ls('tt-appearance')||'null')||{}).theme;}catch(e){}
  if(t==='dark'||t==='light')return t;return matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
function fromUrl(){var p=new URLSearchParams(location.search),c=(p.get('c')||p.get('ref')||'').trim().split('-')[0].toUpperCase();return valid(c)?c:null;}
// One invitation belongs to one account only. Opening the link arms it for this tab's journey; the account
// created at the end of that journey owns it. Any other account made in this browser (signed out, then signed
// up again without the link) gets its own id and never sees the discount.
var AK='tt-acct',ARM='tt-invite-arm',ARM_MS=6*3600e3;
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v);}catch(e){}return null;}
function armed(){var a=null;try{a=JSON.parse(ss(ARM)||'null');}catch(e){}return a&&valid(a.code)&&Date.now()-a.at<ARM_MS?a.code:null;}
function save(c){ls(KEY,JSON.stringify({code:c,at:Date.now()}));ss(ARM,JSON.stringify({code:c,at:Date.now()}));}
function get(){var x=null;try{x=JSON.parse(ls(KEY)||'null');}catch(e){}if(!x||!valid(x.code))return null;
  var mine=x.acct?x.acct===ls(AK):armed()===x.code;if(!mine)return null;
  // the workspace's own code never discounts its own packs
  var own=window.ttRefCode&&window.ttWS&&ttWS.cur&&ttWS.cur();if(own&&ttRefCode(own.id)===x.code)return null;return x;}
function newId(){return (Math.random().toString(36).slice(2)+Date.now().toString(36)).slice(0,20);}
function visitor(){var v=ls(VK);if(!v||!/^[a-z0-9]{8,32}$/.test(v)){v=(Math.random().toString(36).slice(2)+Date.now().toString(36)).slice(0,24);ls(VK,v);}return v;}
function track(ev,plan){var x=get();if(!x)return Promise.resolve();var b={code:x.code,event:ev,visitor:visitor(),lang:lang()};if(plan)b.plan=plan;
  return fetch('/api/referral',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b),keepalive:true}).catch(function(){});}
window.ttInvite={valid:valid,lang:lang,theme:theme,fromUrl:fromUrl,save:save,get:get,track:track};
if(/\/invite(\.html)?$/.test(location.pathname))return;

// ---------- the sign-up journey ----------
// the sign-up page starts a new account: armed only when it was opened from the invitation
if(/\/signup(\.html)?$/.test(location.pathname)){var c=fromUrl();if(c&&armed()===c)ss(ARM,JSON.stringify({code:c,at:Date.now()}));else ss(ARM,null);ss('tt-acct-new','1');return;}
// the account is created when onboarding opens after sign-up: it gets its own id, and the invitation only if armed
if(/\/onboarding(\.html)?$/.test(location.pathname)&&ss('tt-acct-new')){ss('tt-acct-new',null);var id=newId(),ac=armed();ls(AK,id);
  if(ac){ls(KEY,JSON.stringify({code:ac,at:Date.now(),acct:id}));ss(ARM,null);track('signup');}}

// ---------- prices: monthly only, rounded to the euro ----------
var NOTE={en:'{o} off this payment only, then {p} per billing period',fr:'{o} de remise sur ce paiement uniquement, puis {p} par échéance',es:'{o} de descuento solo en este pago, después {p} por periodo',
  de:'{o} Rabatt nur auf diese Zahlung, danach {p} pro Zeitraum',it:'{o} di sconto solo su questo pagamento, poi {p} per periodo',pt:'{o} de desconto apenas neste pagamento, depois {p} por período',
  nl:'{o} korting alleen op deze betaling, daarna {p} per periode',zh:'仅本次付款享 {o} 折扣，之后每期 {p}'};
var LOC={en:'en-US',fr:'fr-FR',es:'es-ES',de:'de-DE',it:'it-IT',pt:'pt-PT',nl:'nl-NL',zh:'zh-CN'};
function eur(v){return new Intl.NumberFormat(LOC[lang()],{style:'currency',currency:(window.ttCurrency||'usd').toUpperCase(),maximumFractionDigits:0,minimumFractionDigits:0}).format(v);}
function pct(){return new Intl.NumberFormat(LOC[lang()],{style:'percent'}).format(OFF);}
function note(p){return NOTE[lang()].replace('{o}',pct()).replace('{p}',eur(p));}
var CSS='[data-tt-rf]>[data-tt-rfo]{display:none!important}'+
  '[data-tt-rfp]{display:flex;flex-wrap:wrap;align-items:flex-end;gap:0 8px;margin:0;font-variant-numeric:tabular-nums}'+
  '[data-tt-rfp] s{text-decoration:none;font-size:18px;font-weight:500;line-height:1.2;color:var(--muted-foreground)}'+
  '[data-tt-rfp] b{font-weight:600;line-height:1;letter-spacing:-.02em}'+
  '[data-tt-rfn]{margin:2px 0 0;font-size:var(--ds-text-sm,12px);line-height:1.35;color:#3f8f1f}html.dark [data-tt-rfn]{color:#8bd05a}'+
  '[data-pricing=card][data-tt-rf] .pricing_price__row,[data-pricing=card][data-tt-rf] .pricing_freq__row{display:none!important}'+
  '.tt-rf-pp{display:flex;flex-wrap:wrap;align-items:flex-end;gap:0 .3em;font-variant-numeric:tabular-nums}.tt-rf-pp s{text-decoration:none;font-size:.4em;font-weight:500;opacity:.55;margin-bottom:.15em}'+
  '.tt-rf-pp b{font-weight:500;line-height:1}.tt-rf-pp em{font-style:normal;font-size:.3em;opacity:.55;margin-bottom:.22em}'+
  '.tt-rf-pn{margin-top:.5em;font-size:.875em;line-height:1.35;color:#3f8f1f}html.dark .tt-rf-pn{color:#8bd05a}'+
  '.tt-rf-st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 14px}.tt-rf-st>div{display:grid;gap:2px;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--card)}'+
  '.tt-rf-st span{font-size:var(--ds-text-xs,11px);color:var(--muted-foreground)}.tt-rf-st b{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums}';
var st=d.createElement('style');st.textContent=CSS;(d.head||d.documentElement).appendChild(st);
var WS={starter:'starter',professional:'pro',business:'business'},viewed=false;
// the discount is on monthly only: the period is read from the tab the person last clicked, never assumed
var tabIdx=null,pubMon=null,pend=null;
// The switch is handled in the same click, before the page rolls its own price digits: leaving monthly, the original
// price comes back first (so its roll plays in full) and the green line folds away smoothly; back to monthly, the
// referral price fades in and the green line unfolds. Nothing is rebuilt when nothing changed.
d.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-testid="billing-period-tabs"] [role=tab]');
  if(t){tabIdx=[].indexOf.call(t.parentNode.querySelectorAll('[role=tab]'),t);pend={list:t.parentNode,idx:tabIdx,at:Date.now()};apply();}
  var b=e.target.closest&&e.target.closest('[data-pricing=button]');if(b){pubMon=b.getAttribute('data-pricing-name')==='monthly';apply();}},true);
// each pack card reads the tabs of its own window (the upgrade window and Billing each have theirs)
function monthlyTabs(s){var c=s;while(c&&c!==d.body&&!(c.querySelector&&c.querySelector('[data-testid="billing-period-tabs"]')))c=c.parentElement;
  var tl=c&&c!==d.body&&c.querySelector('[data-testid="billing-period-tabs"]');
  if(tl&&pend&&Date.now()-pend.at<600&&tl.contains(pend.list))return pend.idx===0;
  var t=tl&&tl.querySelector('[role=tab][aria-selected=true]');
  if(t)return [].indexOf.call(tl.querySelectorAll('[role=tab]'),t)===0;if(tabIdx!==null)return tabIdx===0;return !(+ls('tt-period'));}
var EASE='cubic-bezier(.16,1,.3,1)';
function fold(n){if(n._out)return;n._out=1;n.style.overflow='hidden';n.style.maxHeight=n.scrollHeight+'px';void n.offsetHeight;
  n.style.transition='max-height .28s '+EASE+',opacity .18s ease,margin-top .28s '+EASE;n.style.maxHeight='0px';n.style.opacity='0';n.style.marginTop='0px';
  setTimeout(function(){n.remove();},320);}
function unfold(n){n.style.overflow='hidden';n.style.maxHeight='0px';n.style.opacity='0';void n.offsetHeight;
  n.style.transition='max-height .3s '+EASE+',opacity .25s ease .05s';n.style.maxHeight=n.scrollHeight+'px';n.style.opacity='1';
  setTimeout(function(){if(!n._out){n.style.maxHeight='';n.style.overflow='';}},340);}
function fadeIn(n){n.style.opacity='0';void n.offsetHeight;n.style.transition='opacity .22s ease';n.style.opacity='1';}
function apply(){var x=get(),P=window.ttPlans;if(!P)return;
  // the workspace pack cards (plan choice after sign-up, upgrade window)
  [].forEach.call(d.querySelectorAll('[data-testid^="billing plan "]'),function(s){var k=WS[s.getAttribute('data-testid').replace('billing plan ','')],p=P[k],box=s.querySelector('[class*="@container/price"]'),mon=monthlyTabs(s);if(!p||!box)return;
    var v=p.price[0],key=lang()+'|'+v,on=!!(x&&mon),has=box.hasAttribute('data-tt-rf'),row=box.querySelector(':scope>p:not([data-tt-rfp]):not([data-tt-rfn])');
    if(on&&has&&box.getAttribute('data-tt-rfk')===key&&box.querySelector('[data-tt-rfp]')&&row&&row.hasAttribute('data-tt-rfo'))return;
    var anim=on!==has;
    [].forEach.call(box.querySelectorAll('[data-tt-rfp]'),function(n){n.remove();});
    [].forEach.call(box.querySelectorAll('[data-tt-rfn]'),function(n){if(anim&&!on)fold(n);else n.remove();});
    box.removeAttribute('data-tt-rf');box.removeAttribute('data-tt-rfk');
    // the original price is shown again and its styles are settled now, so the page's own roll animates from here
    [].forEach.call(box.querySelectorAll('[data-tt-rfo]'),function(r){r.removeAttribute('data-tt-rfo');void r.offsetHeight;});
    if(!on||!row)return;
    // the original price row is hidden and the discounted one takes its exact place, same size, same "/ period"
    row.setAttribute('data-tt-rfo','');
    var per=row.querySelector('[data-tt-per]')||row.querySelector(':scope>span.text-body'),big=row.querySelector('.text-display'),nv=Math.round(v*(1-OFF));
    row.insertAdjacentHTML('beforebegin','<p data-tt-rfp><s>'+eur(v)+'</s><b class="'+(big?big.className:'text-display')+'">'+eur(nv)+'</b><span class="text-body leading-none text-muted-foreground" data-tt-per>'+(per?per.textContent:'')+'</span></p>');
    box.insertAdjacentHTML('beforeend','<p data-tt-rfn>'+note(v)+'</p>');box.setAttribute('data-tt-rf','');box.setAttribute('data-tt-rfk',key);
    if(anim){fadeIn(box.querySelector('[data-tt-rfp]'));var nn=box.querySelectorAll('[data-tt-rfn]');unfold(nn[nn.length-1]);}seen();});
  // the public pricing page
  var act=d.querySelector('[data-pricing=button][data-pricing-status=active]'),pm=pubMon!==null?pubMon:(!act||act.getAttribute('data-pricing-name')==='monthly');
  [].forEach.call(d.querySelectorAll('[data-pricing=card]'),function(card){var p=P[(card.getAttribute('data-pricing-name')||'').toLowerCase()],row=card.querySelector('.pricing_price__row');if(!p||!row)return;
    var v=p.price[0],key=lang()+'|'+v,on=!!(x&&pm),has=card.hasAttribute('data-tt-rf');
    if(on&&has&&card.getAttribute('data-tt-rfk')===key&&card.querySelector('.tt-rf-pp'))return;
    var anim=on!==has;
    [].forEach.call(card.querySelectorAll('.tt-rf-pp'),function(n){n.remove();});
    [].forEach.call(card.querySelectorAll('.tt-rf-pn'),function(n){if(anim&&!on)fold(n);else n.remove();});
    card.removeAttribute('data-tt-rf');card.removeAttribute('data-tt-rfk');void row.offsetHeight;if(!on)return;
    var fs=getComputedStyle(card.querySelector('.pricing_digit__wrap')||row).fontSize,per=card.querySelector('.pricing_freq__row .text-a50');
    row.insertAdjacentHTML('afterend','<div class=tt-rf-pp style="font-size:'+fs+'"><s>'+eur(v)+'</s><b>'+eur(Math.round(v*(1-OFF)))+'</b><em>'+(per?per.textContent:'')+'</em></div><div class=tt-rf-pn>'+note(v)+'</div>');
    card.setAttribute('data-tt-rf','');card.setAttribute('data-tt-rfk',key);if(anim){var pp=card.querySelector('.tt-rf-pp');fadeIn(pp);unfold(pp.nextElementSibling);}seen();});}
function seen(){if(viewed)return;viewed=true;track('plan_view');}
function later(){setTimeout(apply,40);}
d.addEventListener('click',function(e){later();var x=get();if(!x||!e.target.closest)return;
  var b=e.target.closest('[data-testid^="billing plan "] button,[data-pricing=card] a'),s=b&&b.closest('[data-testid^="billing plan "],[data-pricing=card]');if(!s)return;
  var k=s.getAttribute('data-pricing-name')||WS[(s.getAttribute('data-testid')||'').replace('billing plan ','')]||'';track('checkout',/^(starter|pro|business)$/.test(k.toLowerCase())?k.toLowerCase():undefined);},true);
addEventListener('load',later);addEventListener('storage',later);later();
new MutationObserver(later).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});

// ---------- the referrer's own numbers, in the referral window ----------
var SL={en:['Visits','Sign-ups','Packs viewed','Checkouts'],fr:['Visites','Inscriptions','Packs consultés','Paiements lancés'],es:['Visitas','Registros','Packs vistos','Pagos iniciados'],de:['Besuche','Anmeldungen','Pakete angesehen','Zahlungen gestartet'],
  it:['Visite','Iscrizioni','Pack visti','Pagamenti avviati'],pt:['Visitas','Registos','Packs vistos','Pagamentos iniciados'],nl:['Bezoeken','Aanmeldingen','Pakketten bekeken','Betalingen gestart'],zh:['访问','注册','查看套餐','发起付款']};
var portal=d.getElementById('tt-portal-referral');
var CL={en:['Confirmed sales','Commission'],fr:['Ventes confirmées','Commission'],es:['Ventas confirmadas','Comisión'],de:['Bestätigte Verkäufe','Provision'],it:['Vendite confermate','Commissione'],pt:['Vendas confirmadas','Comissão'],nl:['Bevestigde verkopen','Commissie'],zh:['已确认销售','佣金']};
function stats(){if(!portal||portal.style.display==='none'||!window.ttRefCode)return;var w=window.ttWS&&ttWS.cur&&ttWS.cur(),code=ttRefCode(w&&w.id),pn=portal.querySelectorAll('[role=tabpanel]')[1];if(!pn)return;
  fetch('/api/referral?code='+code,{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(n){if(!n)return;[].forEach.call(pn.querySelectorAll('.tt-rf-st'),function(o){o.remove();});
    var L=SL[lang()],html='<div class=tt-rf-st>'+[n.visit,n.signup,n.plan_view,n.checkout].map(function(v,i){return '<div><span data-tt-notr>'+L[i]+'</span><b>'+v+'</b></div>';}).join('')+'</div>';
    var cur=window.ttCurrency==='eur'?'eur':'usd',cm=n.commissions&&n.commissions[cur];if(cm){var C=CL[lang()],amount=new Intl.NumberFormat(LOC[lang()],{style:'currency',currency:cur.toUpperCase(),minimumFractionDigits:2,maximumFractionDigits:2}).format(cm.commissionCents/100);
      html+='<div class=tt-rf-st style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><span data-tt-notr>'+C[0]+'</span><b>'+cm.sales+'</b></div><div><span data-tt-notr>'+C[1]+'</span><b>'+amount+'</b></div></div>';}
    pn.insertAdjacentHTML('afterbegin',html);}).catch(function(){});}
if(portal)new MutationObserver(stats).observe(portal,{attributes:true,attributeFilter:['style']});
})();
