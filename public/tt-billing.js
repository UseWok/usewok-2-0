(function(){
// Settings > Billing: the reference billing pane (tt-parts/billing-pane.html) and the "Billing details"
// dialog (tt-parts/billing-dialog.html), pixel for pixel, wired to the account's billing data in the cloud.
var d=document;
if(window.ttBilling)return;
window.ttBilling=1;
var V='?v=1',PARTS=null;

var CSS=
'.mt-1{margin-top:var(--spacing)}'+
'.grid-cols-\\[minmax\\(0\\,1fr\\)_minmax\\(0\\,1\\.45fr\\)_40px\\]{grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) 40px}'+
'.bg-muted\\/35{background-color:color-mix(in oklab,var(--muted) 35%,transparent)}.bg-muted\\/40{background-color:color-mix(in oklab,var(--muted) 40%,transparent)}.bg-clip-border{background-clip:border-box}'+
'@media (hover:hover){.hover\\:text-destructive:hover{color:var(--destructive)}}'+
'.data-placeholder\\:text-muted-foreground[data-placeholder]{color:var(--muted-foreground)}'+
'@media not all and (width>=720px){.max-\\[720px\\]\\:col-span-2{grid-column:span 2/span 2}.max-\\[720px\\]\\:grid-cols-\\[minmax\\(0\\,1fr\\)_40px\\]{grid-template-columns:minmax(0,1fr) 40px}}'+
'@media (width>=40rem){.sm\\:max-w-2xl{max-width:var(--container-2xl,42rem)}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\\:grid-cols-\\[minmax\\(0\\,1fr\\)_minmax\\(0\\,2fr\\)\\]{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}}'+
// country list of the dialog's selects
'.ttb-list{position:fixed;z-index:2147483200;min-width:200px;max-height:280px;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:4px;border-radius:12px;background:var(--popover);color:var(--popover-foreground);box-shadow:0 0 0 1px var(--border),0 12px 32px -8px rgb(0 0 0/.35)}'+
'.ttb-list [role=option]{display:flex;align-items:center;gap:8px;height:32px;padding:0 8px;border-radius:8px;font-size:13px;cursor:pointer}'+
'.ttb-list [role=option]{color:var(--popover-foreground);transition:background-color .12s}'+
'.ttb-list [role=option]:hover,.ttb-list [role=option][data-highlighted]{background:color-mix(in oklch,var(--foreground) 7%,transparent);color:var(--popover-foreground)}.ttb-list [aria-selected=true]{font-weight:500;background:color-mix(in oklch,var(--foreground) 4%,transparent)}'+
'.ttb-flag{display:inline-block;width:16px;text-align:center;line-height:1}'+
'[data-ttb-dialog]{z-index:2147483100!important}[data-ttb-backdrop]{z-index:2147483090!important}'+
'.ttb-foot{display:flex;justify-content:flex-end;align-items:center;gap:8px;padding:12px 12px 8px;flex-wrap:wrap}'+
'.ttb-foot>button{width:auto!important;min-width:0!important;flex:none!important;height:32px!important;padding:0 14px!important;border-radius:10px!important;white-space:nowrap;overflow:hidden;margin:0!important}'+
'.ttb-err{margin:0;font-size:12px;color:var(--destructive)}';

var COUNTRIES='AF Afghanistan|AL Albania|DZ Algeria|AD Andorra|AO Angola|AR Argentina|AM Armenia|AU Australia|AT Austria|AZ Azerbaijan|BH Bahrain|BD Bangladesh|BY Belarus|BE Belgium|BJ Benin|BO Bolivia|BA Bosnia and Herzegovina|BR Brazil|BG Bulgaria|BF Burkina Faso|KH Cambodia|CM Cameroon|CA Canada|CL Chile|CN China|CO Colombia|CR Costa Rica|CI Côte d\'Ivoire|HR Croatia|CY Cyprus|CZ Czechia|DK Denmark|DO Dominican Republic|EC Ecuador|EG Egypt|EE Estonia|ET Ethiopia|FI Finland|FR France|GE Georgia|DE Germany|GH Ghana|GR Greece|GT Guatemala|HK Hong Kong|HU Hungary|IS Iceland|IN India|ID Indonesia|IE Ireland|IL Israel|IT Italy|JP Japan|JO Jordan|KZ Kazakhstan|KE Kenya|KR South Korea|KW Kuwait|LV Latvia|LB Lebanon|LI Liechtenstein|LT Lithuania|LU Luxembourg|MG Madagascar|MY Malaysia|MT Malta|MU Mauritius|MX Mexico|MD Moldova|MC Monaco|MA Morocco|NL Netherlands|NZ New Zealand|NG Nigeria|MK North Macedonia|NO Norway|OM Oman|PK Pakistan|PA Panama|PY Paraguay|PE Peru|PH Philippines|PL Poland|PT Portugal|QA Qatar|RO Romania|RW Rwanda|SA Saudi Arabia|SN Senegal|RS Serbia|SG Singapore|SK Slovakia|SI Slovenia|ZA South Africa|ES Spain|LK Sri Lanka|SE Sweden|CH Switzerland|TW Taiwan|TH Thailand|TN Tunisia|TR Türkiye|UA Ukraine|AE United Arab Emirates|GB United Kingdom|US United States|UY Uruguay|UZ Uzbekistan|VN Vietnam'.split('|').map(function(x){return [x.slice(0,2),x.slice(3)];});
function cname(c){for(var i=0;i<COUNTRIES.length;i++)if(COUNTRIES[i][0]===c)return COUNTRIES[i][1];return '';}
function flag(c){return c?String.fromCodePoint(127397+c.charCodeAt(0),127397+c.charCodeAt(1)):'';}

function css(){if(d.getElementById('tt-billing-css'))return;var s=d.createElement('style');s.id='tt-billing-css';s.textContent=CSS;d.head.appendChild(s);}
function token(){try{return (window.ttToken&&ttToken())||'';}catch(e){return '';}}
function get(){return fetch('/api/account',{headers:{authorization:'Bearer '+token()},cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('load');return r.json();});}
function post(patch){var t=token();if(!t)return Promise.reject(new Error('Your session has expired. Reload the page.'));
  return fetch('/api/account',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(patch)})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(!r.ok)throw new Error(j&&j.error||'That could not be saved. Please try again.');return j;});});}
function parts(){return PARTS||(PARTS=Promise.all(['/tt-parts/billing-pane.html'+V,'/tt-parts/billing-dialog.html'+V].map(function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error('parts');return r.text();});})).catch(function(e){PARTS=null;throw e;}));}
function el(html){var t=d.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild;}
// the workspace's own plan chooser opens over Billing; closing it comes back here
function plans(){if(window.ttGo){ttGo({back:'settings-billing',modal:'upgrade'});return;}location.assign('/pricing');}

var account={};
// the page already carries the reference Billing pane: it is wired as it is instead of the older saved copy
function own(pane){return pane.querySelector('[data-testid=billing-start-checkout-state]')&&pane.querySelector('#settings-billing-invoices')?pane.outerHTML:'';}
function fill(pane){
  var mail=pane.querySelector('#settings-billing-payment-method input[type=email]');if(mail&&d.activeElement!==mail)mail.value=account.billingEmail||account.email||'';
  var nm=pane.querySelector('#settings-billing-details [data-slot=settings-row] span>span');if(nm)nm.textContent=account.billingName||account.name||'Not set';
}
function mount(pane,html){
  var ref=el(html);pane.innerHTML='';[].slice.call(ref.childNodes).forEach(function(n){pane.appendChild(n);});pane.setAttribute('data-ttb','');
  pane.querySelector('[data-testid=billing-start-checkout-state] button').addEventListener('click',plans);
  var pay=pane.querySelector('#settings-billing-payment-method [data-slot=settings-row] button');if(pay)pay.addEventListener('click',plans);
  var mail=pane.querySelector('#settings-billing-payment-method input[type=email]'),st=mail&&mail.parentNode.querySelector('[role=status]');
  if(mail){mail.id='ttb-billing-email';var lab=pane.querySelector('label[for]');if(lab)lab.setAttribute('for','ttb-billing-email');
    var save=function(){var v=mail.value.trim();if(v===(account.billingEmail||account.email||''))return;
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){mail.setAttribute('aria-invalid','true');st.textContent='Enter a valid email address.';return;}
      mail.removeAttribute('aria-invalid');mail.setAttribute('aria-busy','true');st.textContent='Saving…';
      post({billing_email:v}).then(function(){account.billingEmail=v;st.textContent='Saved';setTimeout(function(){if(st.textContent==='Saved')st.textContent='';},1800);},function(e){st.textContent=e.message;}).finally(function(){mail.setAttribute('aria-busy','false');});};
    mail.addEventListener('change',save);mail.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();mail.blur();}});}
  var upd=pane.querySelector('#settings-billing-details button');if(upd)upd.addEventListener('click',function(){parts().then(function(p){openDialog(p[1],pane);});});
  var all=pane.querySelector('#settings-billing-invoices button');if(all)all.addEventListener('click',function(){var e=pane.querySelector('[data-testid="billing invoices empty"]');if(e)e.scrollIntoView({block:'nearest',behavior:'smooth'});});
  fill(pane);
}

// ---------- Billing details dialog ----------
var list=null;
function closeList(){if(list){list.trig.setAttribute('aria-expanded','false');list.trig.removeAttribute('data-popup-open');list.remove();list=null;}}
function setSel(trig,c){trig.dataset.value=c||'';var v=trig.querySelector('[data-slot=select-value]');
  if(c){v.removeAttribute('data-placeholder');trig.removeAttribute('data-placeholder');v.innerHTML='<span aria-hidden=true class=ttb-flag></span><span></span>';v.firstChild.textContent=flag(c);v.lastChild.textContent=cname(c);}
  else{trig.setAttribute('data-placeholder','');v.setAttribute('data-placeholder','');v.textContent='Country';}}
function openList(trig){closeList();var r=trig.getBoundingClientRect();list=d.createElement('div');list.className='ttb-list';list.setAttribute('role','listbox');list.trig=trig;
  COUNTRIES.forEach(function(c){var o=d.createElement('div');o.setAttribute('role','option');o.dataset.v=c[0];o.setAttribute('aria-selected',String(trig.dataset.value===c[0]));o.innerHTML='<span class=ttb-flag aria-hidden=true></span><span></span>';o.firstChild.textContent=flag(c[0]);o.lastChild.textContent=c[1];list.appendChild(o);});
  d.body.appendChild(list);var h=Math.min(280,list.scrollHeight),below=innerHeight-r.bottom-8;
  list.style.left=r.left+'px';list.style.width=Math.max(200,r.width)+'px';list.style.top=(below>=h||below>r.top?r.bottom+4:r.top-4-h)+'px';
  trig.setAttribute('aria-expanded','true');trig.setAttribute('data-popup-open','');
  var cur=list.querySelector('[aria-selected=true]');if(cur)cur.scrollIntoView({block:'center'});
  list.addEventListener('click',function(e){var o=e.target.closest('[role=option]');if(!o)return;setSel(trig,o.dataset.v);closeList();trig.focus();});
  list.addEventListener('wheel',function(e){e.stopPropagation();},{passive:true});
}
function openDialog(html,pane){
  closeList();var old=d.querySelector('[data-ttb-dialog]');if(old)return;
  var bd=d.createElement('div');bd.setAttribute('role','presentation');bd.setAttribute('data-ttb-backdrop','');bd.className='scrim-glass fixed inset-0 z-overlay';
  var dl=el(html);dl.setAttribute('data-ttb-dialog','');dl.removeAttribute('data-nested');dl.style.setProperty('--nested-dialogs','0');
  var surface=dl.querySelector('[data-slot=dialog-surface]');
  var b=account.billingDetails||{},inputs=dl.querySelectorAll('[data-testid="billing details form"] input[data-slot=input]'),keys=['email','name','line1','line2','city','state','postal'];
  var vals={email:account.billingEmail||account.email||'',name:account.billingName||account.name||'',line1:b.line1,line2:b.line2,city:b.city,state:b.state,postal:b.postal};
  var taxBox=null,taxTpl=null;
  [].forEach.call(inputs,function(x,i){if(x.closest('[data-testid^="billing tax id"]'))return;var k=keys[i];x.dataset.k=k;x.value=vals[k]||'';});
  var countryTrig=dl.querySelector('[data-testid="billing details form"] [data-slot=select-trigger]');
  [].forEach.call(dl.querySelectorAll('input[aria-hidden=true],[data-base-ui-focus-guard]'),function(x){x.remove();});
  var row=dl.querySelector('[data-testid="billing tax id 1"]');
  if(row){taxBox=row.parentNode;taxTpl=row.cloneNode(true);row.remove();}
  function addTax(t){if(!taxTpl)return;var r=taxTpl.cloneNode(true),n=taxBox.children.length+1;r.setAttribute('data-testid','billing tax id '+n);
    var tr=r.querySelector('[data-slot=select-trigger]');tr.removeAttribute('id');tr.removeAttribute('aria-controls');setSel(tr,t&&t.country||'');
    var v=r.querySelector('input');v.value=t&&t.value||'';v.dataset.tax='1';
    var rm=r.querySelector('[data-variant=ghost]');rm.setAttribute('aria-label','Remove tax identifier '+n);rm.addEventListener('click',function(){r.remove();});taxBox.appendChild(r);}
  (b.tax_ids||[]).forEach(addTax);
  var addBtn=dl.querySelector('[data-slot=section-title]');addBtn=addBtn&&addBtn.parentNode.parentNode.querySelector('button[data-variant=secondary]');
  if(addBtn)addBtn.addEventListener('click',function(){if(taxBox.children.length<5)addTax(null);});
  // footer with the workspace's own buttons
  var refBtn=pane.querySelector('#settings-billing-details button'),prim=pane.querySelector('[data-testid=billing-start-checkout-state] button');
  var foot=d.createElement('div');foot.className='ttb-foot';var cancel=refBtn.cloneNode(false),save=prim.cloneNode(false);
  cancel.textContent='Cancel';save.textContent='Save';cancel.type=save.type='button';foot.appendChild(cancel);foot.appendChild(save);
  var err=d.createElement('p');err.className='ttb-err';err.setAttribute('role','alert');err.hidden=true;
  surface.appendChild(err);surface.parentNode.insertBefore(foot,surface.nextSibling);
  setSel(countryTrig,b.country||'');
  d.body.appendChild(bd);d.body.appendChild(dl);
  var prev=d.activeElement;
  function close(){closeList();removeEventListener('keydown',key,true);bd.remove();dl.remove();if(prev&&prev.isConnected)prev.focus();}
  function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(list)closeList();else close();}}
  addEventListener('keydown',key,true);
  [bd,dl].forEach(function(x){x.addEventListener('click',function(e){e.stopPropagation();});});
  bd.addEventListener('click',close);
  dl.addEventListener('click',function(e){var t=e.target.closest('[data-slot=select-trigger]');if(t){list&&list.trig===t?closeList():openList(t);return;}
    if(list&&!e.target.closest('.ttb-list'))closeList();
    if(e.target.closest('[data-slot=dialog-close-button]'))close();});
  cancel.addEventListener('click',close);
  save.addEventListener('click',function(){err.hidden=true;var v={};[].forEach.call(dl.querySelectorAll('input[data-k]'),function(x){v[x.dataset.k]=x.value.trim();});
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)){err.textContent='Enter a valid billing email.';err.hidden=false;return;}
    if(v.name.length<2){err.textContent='Enter a company or full name.';err.hidden=false;return;}
    var tax=[].map.call(taxBox?taxBox.children:[],function(r){return {country:r.querySelector('[data-slot=select-trigger]').dataset.value||'',value:r.querySelector('input').value.trim()};}).filter(function(t){return t.country||t.value;});
    var det={line1:v.line1,line2:v.line2,city:v.city,state:v.state,postal:v.postal,country:countryTrig.dataset.value||'',tax_ids:tax};
    save.disabled=true;save.textContent='Saving…';
    post({billing_email:v.email,billing_name:v.name,billing_details:det}).then(function(){account.billingEmail=v.email;account.billingName=v.name;account.billingDetails=det;fill(pane);close();},
      function(e){err.textContent=e.message;err.hidden=false;}).finally(function(){save.disabled=false;save.textContent='Save';});});
  requestAnimationFrame(function(){var f=dl.querySelector('input[data-k]');if(f)f.focus();});
}

function init(){
  var portal=d.getElementById('tt-portal-settings-billing');if(!portal)return;css();
  var busy=false;
  function sync(){if(portal.style.display==='none')return;var pane=portal.querySelector('[data-slot=settings-pane]');if(!pane)return;
    if(pane.getAttribute('data-testid')!=='settings billing')pane.setAttribute('data-testid','settings billing');
    get().then(function(a){account=a;if(pane.hasAttribute('data-ttb'))fill(pane);}).catch(function(){});
    if(pane.hasAttribute('data-ttb')||busy)return;busy=true;
    parts().then(function(p){if(!pane.hasAttribute('data-ttb'))mount(pane,own(pane)||p[0]);}).catch(function(){}).finally(function(){busy=false;});}
  new MutationObserver(function(r){if(r.some(function(x){return x.target===portal;}))sync();}).observe(portal,{attributes:true,attributeFilter:['style']});sync();
  // the billing pane is built ahead of time, so opening Billing never shows the old plans first
  var early=portal.querySelector('[data-slot=settings-pane]');
  if(early&&!early.hasAttribute('data-ttb')&&!busy){busy=true;parts().then(function(p){if(!early.hasAttribute('data-ttb'))mount(early,own(early)||p[0]);}).catch(function(){}).finally(function(){busy=false;});}
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
