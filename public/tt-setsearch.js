(function(){
// Settings search: the menu still filters by page, and above it every matching option is listed on its own
// ("Text size · Appearance"). Picking one opens that page, scrolls to the option and highlights it.
var d=document,SEL='input[aria-label="Search settings"]',NAV='nav[aria-label="Settings navigation"]',BTN='[data-testid^="settings dialog nav "]';
var KEYS=['profile','appearance','notifications','security','general','members','billing','usage','integrations','mcp','api'];
var PAGE={profile:'Profile',appearance:'Appearance',notifications:'Notifications',security:'Security',general:'General',members:'Members',billing:'Billing',usage:'Usage',integrations:'Integrations',mcp:'MCP',api:'API'};
var EXTRA={profile:'name display name username account close account delete profil nom compte',appearance:'theme dark light mode language display apparence theme sombre clair langue',
  notifications:'email alerts push notifications alertes',security:'password email sessions devices sign out two factor securite mot de passe',
  general:'workspace name slug image logo url personal information privacy espace de travail general confidentialite',members:'team invite users roles membres equipe inviter',
  billing:'pack plan subscription invoice payment upgrade card facturation abonnement paiement',usage:'credits limits quota utilisation',integrations:'connect apps integrations',
  mcp:'mcp server ai clients claude chatgpt',api:'api key token developer cle'};
// words people type for an option, in English and French, beyond its own label
var SYN={'Theme':'dark light mode sombre clair theme couleur','Shell':'sidebar layout disposition barre laterale coque','Text size':'font size zoom taille texte police grand petit lecture',
  'Control bar position':'toolbar barre controle position bas haut','Language':'langue francais english anglais espanol deutsch traduction','Avatar':'photo picture image profil',
  'Display name':'nom affiche prenom','Username':'identifiant pseudo handle','Close my account':'delete supprimer fermer compte','Email address':'mail adresse courriel',
  'Password':'mot de passe changer','Other active sessions':'sessions appareils devices deconnecter','Image':'logo workspace photo','Title':'nom workspace titre','Slug':'url lien adresse',
  'Hide personal information':'privacy confidentialite masquer cacher donnees','Demo mode':'demo exemple','Remove this workspace':'supprimer workspace effacer'};
var EXTRA_OPTS=[['billing','Current pack','Your pack, what it includes and when it renews','pack plan abonnement offre renouveler upgrade'],['billing','Payment method','The card your packs are charged to','carte paiement card'],
  ['billing','Invoices','Download every invoice','factures facture recu'],['billing','Billing email','Where invoices are sent','email facturation'],['billing','Billing details','Company name, address and VAT number','adresse tva societe'],
  ['usage','AI credits','What your agents used this cycle','credits ia quota'],['usage','Look ups','Searches left this month','recherches limite'],
  ['mcp','MCP server','Use UseWok from Claude or ChatGPT','mcp serveur claude chatgpt'],['api','API keys','Create and revoke keys','cle api token'],['security','Two-factor authentication','A code on sign in','2fa double authentification code']];
var idx=null,opts=[],Q='';
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();}
function en(el){return (window.ttEn?ttEn(el):'')+' '+(el.textContent||'');}
function pageOf(el){var p=el.closest('[data-slot=settings-pane]'),t=p&&p.getAttribute('data-testid');return t?t.replace('settings ',''):'';}
function build(){idx={};opts=[];var seen={};
  KEYS.forEach(function(k){idx[k]=norm(k+' '+(EXTRA[k]||''));});
  [].forEach.call(d.querySelectorAll('[data-slot=settings-row]'),function(r){var k=pageOf(r),lab=r.querySelector('.font-medium');if(!k||!lab||!PAGE[k])return;
    var L=window.ttEn?ttEn(lab).trim():lab.textContent.trim(),p=r.querySelector('p'),g=r.closest('[data-slot=settings-group]'),gt=g&&g.querySelector('[data-slot=settings-group-title]');
    if(!L||seen[k+L])return;seen[k+L]=1;
    var s=norm(L+' '+lab.textContent+' '+(p?en(p):'')+' '+(SYN[L]||'')+' '+(gt?en(gt):''));idx[k]+=' '+s;
    opts.push({k:k,l:lab.textContent.trim(),sub:p?p.textContent.trim():'',el:r,lab:norm(L+' '+lab.textContent),s:s});});
  EXTRA_OPTS.forEach(function(o){if(seen[o[0]+o[1]])return;var s=norm(o[1]+' '+o[2]+' '+o[3]);idx[o[0]]+=' '+s;opts.push({k:o[0],l:o[1],sub:o[2],lab:norm(o[1]),s:s});});}
function score(o,q){if(o.lab.indexOf(q)===0)return 4;if(o.lab.indexOf(q)>=0)return 3;var w=q.split(' ');
  if(w.every(function(x){return o.lab.indexOf(x)>=0;}))return 2;if(w.every(function(x){return o.s.indexOf(x)>=0;}))return 1;return 0;}
function hit(b,q){var k=b.getAttribute('data-testid').slice(20),lab=norm(en(b));if(!q||lab.indexOf(q)>=0)return true;
  return q.split(' ').every(function(w){return (idx[k]||'').indexOf(w)>=0||lab.indexOf(w)>=0;});}
function icon(nav,k){var b=nav.querySelector('[data-testid="settings dialog nav '+k+'"] svg');return b?b.outerHTML:'';}
function mark(t,q){var n=norm(t),i=q?n.indexOf(q):-1,e=function(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  return i<0||n.length!==t.length?e(t):e(t.slice(0,i))+'<mark>'+e(t.slice(i,i+q.length))+'</mark>'+e(t.slice(i+q.length));}
function results(nav,q){var box=nav.querySelector('.tt-ss-res');
  var list=q?opts.map(function(o){return [o,score(o,q)];}).filter(function(x){return x[1];}).sort(function(a,b){return b[1]-a[1];}).slice(0,8).map(function(x){return x[0];}):[];
  if(!list.length){if(box)box.remove();return 0;}
  if(!box){box=d.createElement('div');box.className='tt-ss-res';nav.insertBefore(box,nav.firstChild);}
  box.innerHTML='<p class=tt-ss-h>Options</p>'+list.map(function(o,i){return '<button type=button class=tt-ss-o data-i="'+opts.indexOf(o)+'"'+(i?'':' data-first')+'><span class=tt-ss-ic>'+icon(nav,o.k)+'</span><span class=tt-ss-t><b>'+mark(o.l,q)+'</b><em>'+PAGE[o.k]+(o.sub?' · '+mark(o.sub,''):'')+'</em></span></button>';}).join('');
  return list.length;}
function apply(nav){var q=norm(Q),any=0;
  [].forEach.call(nav.querySelectorAll(':scope > div:not(.tt-ss-res)'),function(g){var vis=0;
    [].forEach.call(g.querySelectorAll(BTN),function(b){var ok=hit(b,q);b.style.display=ok?'':'none';if(ok)vis++;});
    if(g.querySelector(BTN))g.style.display=vis?'':'none';any+=vis;});
  any+=results(nav,q);
  var e=nav.querySelector('.tt-ss-empty');
  if(!any&&q){if(!e){e=d.createElement('p');e.className='tt-ss-empty';e.style.cssText='margin:0;padding:16px 10px;font-size:13px;line-height:1.45;color:var(--muted-foreground);text-align:center';nav.appendChild(e);}
    e.textContent='No settings match “'+Q.trim()+'”';}else if(e)e.remove();}
function all(){[].forEach.call(d.querySelectorAll(NAV),apply);[].forEach.call(d.querySelectorAll(SEL),function(i){if(i.value!==Q)i.value=Q;});}
// open the page of an option, then bring the option itself into view and light it up
// the click goes through the open window's own menu: a button of a hidden page is ignored by the window switcher
function go(o){var nav=[].filter.call(d.querySelectorAll(NAV),function(n){return n.offsetParent;})[0]||d.querySelector('#tt-portal-settings-'+o.k+' '+NAV),b=nav&&nav.querySelector('[data-testid="settings dialog nav '+o.k+'"]');
  if(b)b.click();Q='';var n=0;setTimeout(function reveal(){
    // the option is lit up once the page's loading skeleton is gone, so the highlight is actually seen
    if(d.querySelector('#tt-portal-settings-'+o.k+' [data-tt-ms-load]')&&n++<60)return setTimeout(reveal,50);all();var el=o.el&&o.el.offsetParent?o.el:null;
    if(!el){var p=d.getElementById('tt-portal-settings-'+o.k);el=p&&[].filter.call(p.querySelectorAll('[data-slot=settings-row],h3'),function(x){return norm(en(x)).indexOf(o.lab)>=0;})[0];}
    if(!el)return;el.scrollIntoView({block:'center',behavior:'smooth'});el.removeAttribute('data-tt-ss-hit');void el.offsetWidth;el.setAttribute('data-tt-ss-hit','');
    setTimeout(function(){el.removeAttribute('data-tt-ss-hit');},2200);},60);}
d.addEventListener('input',function(e){var i=e.target;if(!i.matches||!i.matches(SEL))return;build();Q=i.value;all();},true);
d.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches(SEL))build();},true);
d.addEventListener('keydown',function(e){var i=e.target;if(!i.matches||!i.matches(SEL))return;e.stopPropagation();
  if(e.key==='Escape'&&Q){e.preventDefault();Q='';all();return;}
  if(e.key==='Enter'){e.preventDefault();var nav=i.closest('[role=dialog],[id^=tt-portal-settings]');nav=nav&&nav.querySelector(NAV);
    var o=nav&&nav.querySelector('.tt-ss-o[data-first]');if(o){o.click();return;}
    var b=nav&&[].filter.call(nav.querySelectorAll(BTN),function(x){return x.style.display!=='none';})[0];if(b)b.click();}},true);
d.addEventListener('click',function(e){var o=e.target.closest&&e.target.closest('.tt-ss-o');if(o){e.preventDefault();e.stopPropagation();go(opts[+o.getAttribute('data-i')]);return;}
  if(Q&&e.target.closest&&e.target.closest(BTN))setTimeout(all,0);},true);
var st=d.createElement('style');st.textContent=
'.tt-ss-res{display:flex;flex-direction:column;gap:2px;padding:4px 0 8px;margin-bottom:4px;border-bottom:1px solid var(--border)}'+
'.tt-ss-h{margin:0;padding:8px 8px 4px;font-size:var(--ds-text-xs,11px);color:var(--muted-foreground)}'+
'.tt-ss-o{all:unset;box-sizing:border-box;display:flex;align-items:flex-start;gap:10px;width:100%;padding:7px 8px;border-radius:8px;cursor:pointer;animation:ttSsIn .22s cubic-bezier(.2,0,0,1) both;transition:background-color .12s}'+
'.tt-ss-o:hover,.tt-ss-o:focus-visible{background:color-mix(in oklch,var(--background) 70%,transparent)}.tt-ss-o:focus-visible{box-shadow:0 0 0 1px var(--ring)}.tt-ss-o:active{scale:.99}'+
'.tt-ss-ic{flex:none;display:grid;place-items:center;width:16px;height:18px;color:var(--muted-foreground)}.tt-ss-ic svg{width:16px;height:16px}'+
'.tt-ss-t{min-width:0;display:flex;flex-direction:column;gap:1px}.tt-ss-t b{font-size:13px;font-weight:500;color:var(--foreground)}'+
'.tt-ss-t em{font-style:normal;font-size:11.5px;line-height:1.35;color:var(--muted-foreground);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
'.tt-ss-o mark{background:color-mix(in oklch,var(--brand,#a594ff) 26%,transparent);color:inherit;border-radius:3px;padding:0 1px}'+
'[data-tt-ss-hit]{position:relative;border-radius:10px;animation:ttSsHit 2.2s ease both}'+
'@keyframes ttSsHit{0%,60%{box-shadow:0 0 0 2px var(--brand,#a594ff),0 0 0 6px color-mix(in oklch,var(--brand,#a594ff) 18%,transparent);background:color-mix(in oklch,var(--brand,#a594ff) 7%,transparent)}100%{box-shadow:0 0 0 0 transparent}}'+
'@keyframes ttSsIn{from{opacity:0;translate:0 3px}}@media (prefers-reduced-motion:reduce){.tt-ss-o,[data-tt-ss-hit]{animation-duration:1ms}}';
d.head.appendChild(st);
})();
