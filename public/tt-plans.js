(function(){
// Checkout resolves the account's verified monthly referral discount on the server.
// Checkout opens straight from the button: it shows its own loading state, then Stripe; leaving Stripe returns here.
function ttCheckout(btn,plan,period){if(btn&&btn.hasAttribute('data-tt-busy'))return;
  var back=location.href;if(/^\/(workspace|(en|fr|es|de|it|pt|nl|zh)\/[\w-]+$)/.test(location.pathname)){var u=new URL(back);u.searchParams.set('modal','upgrade');if(window.ttState&&ttState.back==='settings-billing')u.searchParams.set('settings','billing');back=u.toString();}
  function load(){return window.ttToken?Promise.resolve():new Promise(function(r){var sc=document.createElement('script');sc.src='/tt-session.js?v=s56';sc.onload=sc.onerror=function(){r();};document.head.appendChild(sc);});}
  if(btn){btn.setAttribute('data-tt-busy','');btn.setAttribute('aria-busy','true');btn.style.opacity='.6';btn.style.pointerEvents='none';}
  function reset(){if(btn){btn.removeAttribute('data-tt-busy');btn.removeAttribute('aria-busy');btn.style.opacity='';btn.style.pointerEvents='';}}
  var isFramed = window.self !== window.top;
  var checkoutTab = isFramed ? window.open('', '_blank') : null;
  if (isFramed && !checkoutTab) { reset(); alert('Allow popups to continue to checkout.'); return; }
  if (checkoutTab) checkoutTab.opener = null;

  load().then(function(){var t=window.ttToken?window.ttToken():'';
    if(!t){
      if(checkoutTab) checkoutTab.close();
      location.assign(btn&&btn.matches('[data-pricing=card] a')?'/signup#access-signup-form':'/login?returnTo='+encodeURIComponent(location.pathname+location.search));
      return;
    }
    return fetch('/api/checkout',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({plan:plan,period:+period,back:back})})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,status:r.status,j:j};});})
      .then(function(x){
        if(x.ok&&x.j.url){
          if(checkoutTab) checkoutTab.location.replace(x.j.url);
          else window.location.assign(x.j.url);
          return;
        }
        if(checkoutTab) checkoutTab.close();
        if(x.status===401){location.assign('/login');return;}
        reset();
        alert(x.j&&x.j.error||'Unable to open the hosted invoice.');
      });
  }).catch(function(err){if(checkoutTab) checkoutTab.close(); reset();});}
var d=document,UP=window.uwPricing,CS=UP?UP.symbol:(window.ttCurrencySymbol||'$');
function money(n){return UP?UP.fmt(n):n+CS;}
function q(s,r){return (r||d).querySelector(s);}
function qa(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

// ---------- plan data (shared by the pricing page and the workspace) ----------
// Subscriptions: every plan has the same AI team access per tier and the same deliverables on every billing
// period; only the price per month drops on quarterly (-15%) and annual (-30%) billing.
var FEAT=['Defense agent 24/7','AI squad','Chief SEO Officer','AI Visibility Strategist','Social Engagement Director','Marketing Lead'];
var FEATURE_ORDER=[0,1,2,3,4,5];
var QN=['Agent Activity','Prompts tracked daily','AEO/GEO articles','Brand mentions','Quality backlinks'];
var PLANS={
  starter:{feat:[1,1,0,0,0,0],q:['1×','25','18/mo','18/mo','5/mo']},
  pro:{feat:[1,1,1,1,0,0],q:['2×','50','36/mo','36/mo','10/mo']},
  business:{feat:[1,1,1,1,1,1],q:['5×','100','60/mo','60/mo','15/mo']}
};
var PER=['/ mo','/ mo','/ mo'];
// prices per month for each billing period, in the visitor's currency (uw-site-config.js, admin prices included)
Object.keys(PLANS).forEach(function(k){var p=PLANS[k],u=UP&&UP.plans[k]||{per:[89,75,62],total:[89,225,744],save:[0,15,30]};
  p.price=u.per.slice();p.total=u.total.slice();p.save=u.save.slice();p.was=[0,u.per[0],u.per[0]];});
// a running promotion lowers the price of the periods it covers; the checkout charges exactly the same
var PRM=window.ttConfig&&ttConfig.promo;
function promoOn(i){var p=PRM;if(!p||!(Date.parse(p.ends_at)>Date.now()))return false;if(p.kind==='first_payment')return true;
  if(p.kind!=='percent_off'&&p.kind!=='amount_off')return false;return p.applies_to==='all'||p.applies_to===['monthly','quarterly','yearly'][i];}
Object.keys(PLANS).forEach(function(k){var p=PLANS[k],v=PRM?+PRM.value||0:0,m=p.price[0],on=v&&[0,1,2].some(promoOn);
  p.price=p.price.map(function(x,i){if(!promoOn(i)||!v)return x;return Math.max(1,PRM.kind==='amount_off'?Math.round(x-v/[1,3,12][i]):Math.round(x*(1-Math.min(v,95)/100)));});
  if(on)p.save=p.price.map(function(x){return Math.max(0,Math.floor((1-x/m)*100));});});
window.ttPlans=PLANS;
// the moment the promotion ends, every price on the page goes back to the regular price without a reload
(function(){var end=PRM?Date.parse(PRM.ends_at):0,left=end-Date.now();if(!(left>0)||left>2147483000)return;
  setTimeout(function(){PRM=null;Object.keys(PLANS).forEach(function(k){var p=PLANS[k],u=UP&&UP.plans[k];if(!u)return;p.price=u.per.slice();p.total=u.total.slice();p.save=u.save.slice();});
    d.dispatchEvent(new Event('tt:reprice'));},left+250);})();
// quotas are monthly on every billing period
function QV(v){return String(v).replace('1000','1,000');}
function setQ(idx){qa('[data-tt-q]').forEach(function(x){x.textContent=QV(x.getAttribute('data-tt-q'),idx);});}

// ---------- pricing page ----------
var ROW='data-wf--element-pricing-details-row--settings-variant---settings';
function label(card,txt){return qa('div',card).filter(function(x){return !x.children.length&&x.textContent.trim()===txt;})[0];}
function icons(box){return qa('.pricing_icon',box).map(function(x){return x.innerHTML;});}
function row(v,ic,name,val){return '<div '+ROW+'='+v+' class=pricing_row><div class="flex-row gap-8"><div class="pricing_icon w-embed">'+ic+'</div><div class=weight-500>'+esc(name)+'</div>'+(name==='AI squad'?squadInfo():'')+'</div><div>'+val+'</div></div>';}
// AI squad: a small "i" that names the four agents behind it
var SQUAD_TIP='Researcher, Strategist, Writer and Promoter.';
var SQUAD=[['Researcher','<circle cx="7" cy="7" r="4.25"/><path d="m10.2 10.2 3.3 3.3"/>'],['Strategist','<circle cx="8" cy="8" r="5.75"/><circle cx="8" cy="8" r="2"/>'],
  ['Writer','<path d="M10.6 2.6l2.8 2.8L6 12.8H3.2V10z"/>'],['Promoter','<path d="M2.5 6.4v3.2h2.2l5.1 3V3.4L4.7 6.4zM12.2 5.8a3 3 0 0 1 0 4.4"/>']];
function squadInfo(){return '<span class=tt-sq-i tabindex=0 role=img aria-label="AI squad: '+esc(SQUAD_TIP)+'"><svg width=14 height=14 viewBox="0 0 16 16" fill=none aria-hidden=true><circle cx=8 cy=8 r=6.5 stroke=currentColor stroke-width=1.2 /><path d="M8 7.2v3.6" stroke=currentColor stroke-width=1.3 stroke-linecap=round /><circle cx=8 cy=5.1 r=.8 fill=currentColor /></svg><span class=tt-sq-tip role=tooltip>'+
  SQUAD.map(function(a){return '<span class=tt-sq-r><svg width=13 height=13 viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+a[1]+'</svg>'+a[0]+'</span>';}).join('')+'</span></span>';}
var cards=qa('[data-pricing=card]');
if(cards.length){
  var CHECK=(q('['+ROW+'=available] .pricing_boolean')||{}).innerHTML||'',CROSS=(q('['+ROW+'=not-available] .pricing_boolean')||{}).innerHTML||'';
  cards.forEach(function(card){
    var p=PLANS[(card.getAttribute('data-pricing-name')||'').toLowerCase()];if(!p)return;
    card.setAttribute('data-pricing-price',p.price.join(','));card.setAttribute('data-save',p.save.join(','));
    // the rolling digits stay out of automatic page translation, which would break them
    var prow=q('.pricing_price__row',card);if(prow)prow.setAttribute('translate','no');
    // currency of the rolling price: "89€" in euros, "$89" in dollars
    var cs=q('[data-pricing=currency]',card),col=cs&&cs.parentNode,wrap=col&&col.parentNode;
    if(cs){cs.textContent=CS;if(UP&&UP.currency==='usd'&&wrap&&wrap.firstElementChild!==col)wrap.insertBefore(col,wrap.firstElementChild);}
    var fl=label(card,'Features'),ql=label(card,'Quotas'),fb=fl&&fl.nextElementSibling,qb=ql&&ql.nextElementSibling;if(!fb||!qb)return;
    fl.textContent='Your AI team';ql.textContent='What they deliver';
    var fi=icons(fb),qi=icons(qb).concat(fi).slice(0,6);
    qb.innerHTML=QN.map(function(n,i){return row('base',qi[i],n,'<div class="text-fade text-s" data-tt-q="'+p.q[i]+'">'+p.q[i]+'</div>');}).join('');
    fb.innerHTML=FEATURE_ORDER.map(function(f){var n=FEAT[f],ok=p.feat[f];return row(ok?'available':'not-available',fi[f]||fi[0],n,'<div><div class=pricing_boolean>'+(ok?CHECK:CROSS)+'</div></div>');}).join('');
  });
  // "instead of" reference price follows the selected period
  function setWas(idx){cards.forEach(function(card){var p=PLANS[(card.getAttribute('data-pricing-name')||'').toLowerCase()],s=q('.deal_was__price',card);if(!p||!s)return;
    var t=[].slice.call(s.childNodes).filter(function(n){return n.nodeType===3;})[0];if(t&&p.was[idx])t.nodeValue=money(p.was[idx]);});}
  // comparison table: rebuilt from the plan data so it always matches the cards
  var K3=['starter','pro','business'],PERIOD=['30 days','90 days','1 year'];
  var heads=qa('.plan_header .text-s.text-fade').filter(function(x){return /per month|one.time/.test(x.textContent);}).slice(0,3);
  function setHead(idx){heads.forEach(function(x,k){var p=PLANS[K3[k]];if(p)x.textContent=money(p.price[idx])+' / mo';});}
  function Q(i){return K3.map(function(k){return {q:PLANS[k].q[i]};});}
  function F(i){return K3.map(function(k){return PLANS[k].feat[i];});}
  var lists=qa('.plan_list');
  if(lists.length){
    var L0=lists[0],tRow=q('.plan_row',L0),tTitle=q('.plan_title',L0);
    var ck=q('.plan_cel__details .icon.cc-12'),CK=ck?ck.parentNode.outerHTML:'';
    var cx=qa('.plan_cel__details > .icon > .icon').filter(function(x){return !x.classList.contains('cc-12');})[0],CX=cx?cx.parentNode.outerHTML:'';
    // Starter: ChatGPT, Gemini, Google AI Mode. Pro adds Copilot, Perplexity and Grok. Business adds Claude.
    var MOD=[['chatgpt.png','ChatGPT','chatgpt-w.png'],['gemini.png','Gemini'],['google-ai.svg','Google AI Mode'],['copilot.svg','Copilot'],['perplexity.png','Perplexity'],['grok.png','Grok','grok-w.png'],['claude.png','Claude']],MN=[3,6,7];
    var PLAT=[['/logo.png','UseWok'],['/models/medium.png','Medium'],['/models/substack.png','Substack'],['/models/hashnode.png','Hashnode']];
    var FD=['Watches how AI assistants talk about your brand around the clock and reacts the moment something changes.',
      SQUAD_TIP,
      'Owns your search strategy: keywords, articles and technical SEO that rank on Google.',
      'Plans how AI assistants discover, quote and recommend your brand.',
      'Places your brand in the communities and social threads AI models learn from.',
      'Coordinates the whole AI team and turns visibility into qualified leads.'];
    var QD=['How much work your AI team handles for you each month.',
      'The questions asked to AI assistants every day to measure how often your brand is recommended.',
      'Answer-first articles written to rank on Google and to be cited by AI assistants.',
      'Your brand placed in relevant articles, roundups and communities.',
      'Links from trusted, relevant sites that build authority for Google and AI search.'];
    var DATA=[
      ['Your AI team',FEAT.map(function(n,i){return [n,FD[i],F(i)];})],
      ['AI visibility',[['AI models covered','The AI assistants where your AI team tracks every prompt and improves how your brand shows up in answers.','models']]],
      ['What they deliver',QN.map(function(n,i){return [n,QD[i],n==='Brand mentions'?Q(i).map(function(v){return {m:v.q};}):Q(i)];})
        .concat([['Publishing platforms','Where your AI team publishes your articles: the UseWok blog, Medium, Substack and Hashnode.','platforms']])],
      ['Plan & support',[
        ['Billing','A subscription billed monthly, quarterly or yearly. Cancel anytime.',['Subscription','Subscription','Subscription']],
        ['Priority support','Faster answers from our team, by chat and email.',[0,0,1]]]]];
    function cell(v,k){
      if(v===1)return CK;if(v===0)return CX;
      if(v==='models')return '<div class=tt-mwrap><div class=tt-stack data-tt-light>'+MOD.slice(0,MN[k]).map(function(m){return '<span class=tt-chip title="'+m[1]+'"><img src="/models/'+m[0]+'" data-w="'+(m[2]?'/models/'+m[2]:'')+'" alt="'+m[1]+'" class="tt-model tt-m-'+m[0].split('.')[0]+'"></span>';}).join('')+'</div><div class=tt-mcount>'+MN[k]+' AI models</div></div>';
      if(v&&v.m)return '<div style="display:flex;flex-direction:column;align-items:center;gap:.5em"><div class="text-s weight-500" data-tt-q="'+esc(v.m)+'">'+esc(QV(v.m,0))+'</div><div class="flex-row center tt-models" data-tt-light>'+[['quora','Quora'],['x','X',1],['linkedin','LinkedIn'],['mastodon','Mastodon']].map(function(m){return '<img src="/models/'+m[0]+'.svg" data-w="'+(m[2]?'/models/'+m[0]+'-w.svg':'')+'" alt="'+m[1]+'" title="'+m[1]+'" class="tt-model tt-plat">';}).join('')+'</div></div>';
      if(v==='platforms')return '<div class="flex-row center tt-models">'+PLAT.map(function(p){return '<img src="'+p[0]+'" alt="'+p[1]+'" title="'+p[1]+'" class="tt-model tt-plat">';}).join('')+'</div>';
      if(v&&v.q)return '<div class="text-s weight-500" data-tt-q="'+esc(v.q)+'">'+esc(QV(v.q,0))+'</div>';
      return '<div class="text-s weight-500">'+esc(v)+'</div>';}
    var frag=d.createDocumentFragment();
    DATA.forEach(function(g){var l=L0.cloneNode(false),t=tTitle.cloneNode(true),tl=q('div',t);if(tl)tl.textContent=g[0];l.appendChild(t);
      g[1].forEach(function(r){var row=tRow.cloneNode(true),nm=q('.plan_main_cel__title .text-s',row),tip=q('.tooltip_inner .text-s',row);if(nm)nm.textContent=r[0];if(tip)tip.textContent=r[1];
        qa('.plan_cel',row).forEach(function(c,k){c.setAttribute('data-tt-plan',['Starter','Pro','Business'][k]);var det=q('.plan_cel__details',c);if(det)det.innerHTML=cell(Array.isArray(r[2])?r[2][k]:r[2],k);});l.appendChild(row);});
      frag.appendChild(l);});
    L0.parentNode.insertBefore(frag,L0);lists.forEach(function(x){x.remove();});
    qa('[data-tt-light]').forEach(function(box){var m=getComputedStyle(box).color.match(/[\d.]+/g);if(!(m&&(0.2126*m[0]+0.7152*m[1]+0.0722*m[2])/255>0.5))return;
      qa('img[data-w]',box).forEach(function(i){var w=i.getAttribute('data-w');if(w)i.src=w;});});
  }
  var IDX={monthly:0,quarterly:1,yearly:2};
  function setPeriod(i){setWas(i);setHead(i);setQ(i);}
  qa('[data-pricing=button]').forEach(function(b){b.addEventListener('click',function(){setPeriod(IDX[b.getAttribute('data-pricing-name')]||0);});});
  var act=q('[data-pricing=button][data-pricing-status=active]')||qa('[data-pricing=button]').pop();setPeriod(act?IDX[act.getAttribute('data-pricing-name')]||0:0);
  d.addEventListener('tt:reprice',function(){cards.forEach(function(card){var p=PLANS[(card.getAttribute('data-pricing-name')||'').toLowerCase()];if(p){card.setAttribute('data-pricing-price',p.price.join(','));card.setAttribute('data-save',p.save.join(','));}});
    var a=q('[data-pricing=button][data-pricing-status=active]');if(a)a.click();});
}

// ---------- workspace plans (upgrade modal + billing settings) ----------
var WS={starter:'starter',professional:'pro',business:'business'};
var secs=qa('[data-testid^="billing plan "]');
if(secs.length){
  var avail=null,miss=null;
  secs.forEach(function(s){qa('li',s).forEach(function(li){if(q('.sr-only',li.lastElementChild||li)){if(!miss)miss=li;}else if(!avail)avail=li;});});
  function li(tpl,iconLi,name,val){var x=tpl.cloneNode(true),b=q('.plan-bubble',x),ib=iconLi&&q('.plan-bubble',iconLi);if(b&&ib)b.innerHTML=ib.innerHTML;
    var n=q('span.min-w-0:not(.flex)',x);if(n){n.textContent=name;if(name==='AI squad')n.insertAdjacentHTML('afterend',squadInfo());}if(val!=null){x.lastElementChild.textContent=val;if(/\/mo$/.test(val))x.lastElementChild.setAttribute('data-tt-q',val);}return x;}
  secs.forEach(function(s){
    var p=PLANS[WS[s.getAttribute('data-testid').replace('billing plan ','')]],uls=qa('ul',s);if(!p||uls.length<2||!avail||!miss)return;
    var qIcons=qa('li',uls[0]),fIcons=qa('li',uls[1]),all=qIcons.concat(fIcons);
    var nq=QN.map(function(n,i){return li(avail,all[i%all.length],n,p.q[i]);}),nf=FEATURE_ORDER.map(function(f){var n=FEAT[f];return p.feat[f]?li(avail,fIcons[f%fIcons.length],n,'Included'):li(miss,fIcons[f%fIcons.length],n,null);});
    uls[0].innerHTML='';nq.forEach(function(x){uls[0].appendChild(x);});uls[1].innerHTML='';nf.forEach(function(x){uls[1].appendChild(x);});
    var pw=q('.sr-only',s);pw=pw&&pw.parentNode;var sp=pw&&pw.nextElementSibling,bp=sp&&sp.nextElementSibling;
    if(sp&&sp.tagName==='SPAN')sp.setAttribute('data-tt-per','');
    var pbox=q('[class*="@container/price"]',s),pps=pbox?qa(':scope > p',pbox):[];
    if(pps.length>1){pps[pps.length-1].setAttribute('data-tt-save','');pps[pps.length-1]._p=p;}
    qa('p',s).forEach(function(x){var t=x.textContent.trim();
      if(/users? included/.test(t)){var n=[].slice.call(x.childNodes).filter(function(c){return c.nodeType===3&&c.nodeValue.trim();}).pop();if(n)n.nodeValue='1 user included';}});
  });
  // Workspace-only copy, translated explicitly so automatic translation cannot restore removed wording.
  var DESC={
    en:{starter:'Make AI your next source of customers',pro:'Get shortlisted before buyers talk to sales',business:'Turn AI discovery into qualified leads'},
    fr:{starter:'Faites de l’IA votre prochaine source de clients',pro:'Soyez présélectionné avant tout échange commercial',business:'Transformez la découverte par l’IA en prospects qualifiés'},
    es:{starter:'Convierte la IA en tu próxima fuente de clientes',pro:'Entra en la preselección antes de hablar con ventas',business:'Convierte el descubrimiento por IA en clientes potenciales'},
    de:{starter:'Mach KI zu deiner nächsten Kundenquelle',pro:'Komm auf die Shortlist, bevor Käufer mit Vertrieb sprechen',business:'Verwandle KI-Entdeckung in qualifizierte Leads'},
    it:{starter:'Fai dell’IA la tua prossima fonte di clienti',pro:'Entra nella rosa prima che i clienti parlino con le vendite',business:'Trasforma la scoperta tramite IA in lead qualificati'},
    pt:{starter:'Faz da IA a tua próxima fonte de clientes',pro:'Entra na seleção antes de os compradores falarem com vendas',business:'Transforma a descoberta por IA em leads qualificados'},
    nl:{starter:'Maak van AI je volgende bron van klanten',pro:'Kom op de shortlist voordat kopers met sales praten',business:'Zet AI-ontdekking om in gekwalificeerde leads'},
    zh:{starter:'让 AI 成为你的下一个客户来源',pro:'在买家联系销售之前进入候选名单',business:'将 AI 发现转化为合格潜在客户'}
  },SAVE={en:'Save',fr:'Économisez',es:'Ahorra',de:'Spare',it:'Risparmia',pt:'Poupe',nl:'Bespaar',zh:'节省'};
  function lang(){var l=(window.ttLangCode||d.documentElement.lang||'en').slice(0,2);return DESC[l]?l:'en';}
  function wsLook(){var ev=window.ttPromoKit&&ttPromoKit.promo,col=ev?ttPromoKit.theme()[0]:'',L=DESC[lang()];
    secs.forEach(function(s){var k=WS[s.getAttribute('data-testid').replace('billing plan ','')],dp=q('p.min-h-10',s);if(dp&&L[k]&&dp.textContent!==L[k])dp.textContent=L[k];if(dp){dp.setAttribute('data-tt-notr','');if(!dp._o){dp._o=new MutationObserver(function(){if(L[k]&&dp.textContent!==DESC[lang()][k])dp.textContent=DESC[lang()][k];});dp._o.observe(dp,{childList:true,characterData:true,subtree:true});}}
      qa('span',s).forEach(function(x){if(x.textContent.trim()==='Most chosen'&&!x.hasAttribute('data-tt-mc')){x.setAttribute('data-tt-mc','');x.className='rounded-md px-1.5 py-0.5 text-caption leading-4 shrink-0';}});});
    qa('p').forEach(function(x){if(x.textContent.trim()==='You can switch plans at any time.')x.remove();});
    qa('[data-testid="billing-period-tabs"]').forEach(function(t){if(t.closest('[data-tt-ref2]'))return;t.setAttribute('data-tt-tabs','');t.style.setProperty('--tt-ev',col||'#7d68f2');
      var heading=t.parentElement&&t.parentElement.firstElementChild;if(heading)qa('p',heading).forEach(function(x){x.remove();});
      if(t.parentElement)t.parentElement.setAttribute('data-tt-tabs-wrap','');
      var bs=qa('[role="tab"],[role="radio"]',t);[null,'-15%','-30%'].forEach(function(v,i){var b=bs[i],sp=b&&b.children[1];if(sp&&v){sp.textContent=v;sp.setAttribute('data-tt-pb',i);}});
      var ql=bs[1]&&bs[1].children[0];if(ql&&!ql.children.length&&ql.textContent.trim()==='3 months')ql.textContent='Quarterly';
      var h=t.closest('[role="dialog"]')||t.parentNode&&t.parentNode.parentNode;
      if(h){var w=q(':scope>.tt-wind',h);if(ev&&!w){h.classList.add('tt-windhost');h.insertAdjacentHTML('afterbegin','<div class=tt-wind aria-hidden=true><i></i><i></i><i></i></div>');w=q(':scope>.tt-wind',h);}if(w){w.style.setProperty('--tt-wc','var(--brand,#7c5cff)');if(!ev)w.remove();}}});}
  // Only the native price digits roll. Subscription copy and event labels stay perfectly still.
  var pidx=0;
  window.ttPlansPer=function(i){per(i);};
  // the updated window (data-tt-ref2) carries its own rolling digits, "billed …" line and Save badges
  var NOTE=['billed monthly','billed quarterly','billed annually'];
  function rollDigits(w,val){var digits=String(val).split(''),cols=qa(':scope > span.inline-block',w),tpl=cols[0];if(!tpl)return;
    while(cols.length<digits.length){var c=tpl.cloneNode(true);cols[cols.length-1].after(c);cols.push(c);}
    while(cols.length>digits.length)cols.shift().remove();
    var sr=q('.sr-only',w);if(sr)sr.textContent=CS+val;var sy=q(':scope > span[aria-hidden]:not(.inline-block)',w);if(sy)sy.textContent=CS;void w.offsetWidth;
    cols.forEach(function(c,i){c.firstChild.style.transitionDelay=(40*(i+1))+'ms';c.firstChild.style.transform='translateY(-'+digits[i]+'em)';});}
  function native(idx){secs.forEach(function(s){if(!s.closest('[data-tt-ref2]'))return;var p=PLANS[WS[s.getAttribute('data-testid').replace('billing plan ','')]];if(!p)return;
    var sr=q('[class*="@container/price"] .sr-only',s);if(sr)rollDigits(sr.parentNode,p.price[idx]);
    var v=p.save[idx],lb=(SAVE[lang()]||SAVE.en)+' '+v+'%';
    qa('[class*="@container/price"] [data-slot=badge]',s).forEach(function(b){b.textContent=lb;b.style.display=v?'':'none';});
    var bp=qa('[class*="@container/price"] > p',s)[1],tn=bp&&[].filter.call(bp.childNodes,function(n){return n.nodeType===3;})[0];if(tn)tn.nodeValue=NOTE[idx]||NOTE[0];});}
  function per(idx){var changed=idx!==pidx;pidx=idx;wsLook();setQ(idx);native(idx);qa('[data-tt-per]').forEach(function(x){x.textContent=PER[idx]||PER[0];});setTimeout(function(){save(changed);},0);}
  addEventListener('load',function(){setTimeout(function(){save(false);},0);});
  // the event colour while a promotion runs, the brand violet otherwise
  function sc(){var k=window.ttPromoKit;return k&&k.promo?k.theme()[0]:'#7d68f2';}
  function roll(n,v,animate){v=String(v);if(n._v===v)return;var old=n._v||n.textContent;n._v=v;if(n._a)n._a.cancel();
    if(!animate||!old||matchMedia('(prefers-reduced-motion: reduce)').matches){n.textContent=v;return;}
    var track=d.createElement('span');track.className='tt-slot-track';track.innerHTML='<span>'+esc(old)+'</span><span>'+esc(v)+'</span>';n.textContent='';n.appendChild(track);
    n._a=track.animate([{transform:'translateY(0)'},{transform:'translateY(-50%)'}],{duration:180,easing:'cubic-bezier(.22,1,.36,1)'});
    n._a.onfinish=function(){if(n._v===v)n.textContent=v;};n._a.oncancel=function(){if(n._v===v)n.textContent=v;};}
  function save(animate){var idx=pidx,label=SAVE[lang()]||SAVE.en;
    qa('[data-tt-save]').forEach(function(x){if(x.closest('[data-tt-ref2]'))return;var p=x._p,box=x.parentNode,n=q('[data-tt-sv]',box),v=p&&p.save[idx];if(!v){if(n)n.remove();return;}
      if(!n){x.insertAdjacentHTML('beforeend','<span data-tt-sv class="rounded-md px-1.5 py-0.5 text-caption leading-4"><span data-tt-sv-l></span> <span data-tt-sv-n class=tt-slot></span>%</span>');n=q('[data-tt-sv]',box);}
      n.style.background='color-mix(in srgb,'+sc()+' 10%,transparent)';n.style.color=sc();q('[data-tt-sv-l]',n).textContent=label;roll(q('[data-tt-sv-n]',n),v,animate);});}
  new MutationObserver(function(){per(pidx);}).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
  // the updated window uses a segmented control (role=radio): its checked state is set here
  function check(b){qa('[role="radio"]',b.parentNode).forEach(function(x){var on=x===b;x.setAttribute('aria-checked',on?'true':'false');x.toggleAttribute('data-checked',on);x.toggleAttribute('data-unchecked',!on);x.tabIndex=on?0:-1;});}
  d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-testid="billing-period-tabs"] [role="tab"],[data-testid="billing-period-tabs"] [role="radio"]');if(!b)return;var i=qa('[role="tab"],[role="radio"]',b.parentNode).indexOf(b);if(b.getAttribute('role')==='radio')check(b);try{localStorage.setItem('tt-period',String(i));}catch(x){}per(i);},true);
  d.addEventListener('keydown',function(e){const item=e.target.closest?.('[data-testid="workspace upgrade dialog"] [data-testid="billing-period-tabs"] [role=radio]');if(!item)return;
    const choices=qa('[role=radio]',item.parentNode),i=choices.indexOf(item),next={ArrowRight:(i+1)%choices.length,ArrowLeft:(i+choices.length-1)%choices.length,Home:0,End:choices.length-1,Enter:i,' ':i}[e.key];
    if(typeof next!=='number')return;e.preventDefault();choices[next].focus();choices[next].click();});
  var sv=0;try{sv=+localStorage.getItem('tt-period')||0;}catch(e){}
  qa('[data-testid="billing-period-tabs"]').forEach(function(t){var b=qa('[role="radio"]',t)[sv];if(b)check(b);});per(sv);
  d.addEventListener('tt:reprice',function(){qa('[data-testid="billing-period-tabs"] [role="tab"][aria-selected="true"],[data-testid="billing-period-tabs"] [role="radio"][aria-checked="true"]').forEach(function(b){b.click();});});
  // Each plan's "Choose plan" opens the subscription checkout for the selected billing period.
  d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button'),sec=b&&b.closest('[data-testid^="billing plan "]');if(!sec)return;
    if(/onboarding/.test(location.pathname))return;var plan=WS[sec.getAttribute('data-testid').replace('billing plan ','')];if(!plan)return;
    if(b.closest('[data-testid="billing-period-tabs"]')||!/choose|plan|upgrade/i.test(b.textContent||''))return;
    e.preventDefault();e.stopImmediatePropagation();ttCheckout(b,plan,[30,90,365][pidx||0]);},true);
}

// ---------- contact sales modal ----------
var CSS='[data-tt-save]{display:flex;flex-wrap:wrap;align-items:center;gap:8px}'+
'.tt-sq-i{position:relative;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-left:2px;border-radius:999px;opacity:.5;cursor:help;outline:0;transition:opacity .15s;vertical-align:middle;flex:none}'+
'.tt-sq-i:hover,.tt-sq-i:focus-visible{opacity:1}'+
'.tt-sq-tip{position:absolute;z-index:50;left:50%;bottom:calc(100% + 8px);width:max-content;max-width:min(280px,calc(100vw - 32px));padding:10px 12px;border-radius:10px;background:#141414;color:#fafafa;font-size:12.5px;font-weight:400;line-height:1.45;text-align:left;white-space:normal;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 12px 32px -8px rgba(0,0,0,.5);opacity:0;visibility:hidden;transform:translate(-50%,4px);transition:opacity .15s,transform .15s,visibility .15s;pointer-events:none}'+
'.tt-sq-i:hover .tt-sq-tip,.tt-sq-i:focus-visible .tt-sq-tip{opacity:1;visibility:visible;transform:translate(-50%,0)}'+
'.tt-sq-tip{display:grid;grid-template-columns:auto auto;gap:7px 16px;padding:10px 12px}.tt-sq-r{display:flex;align-items:center;gap:7px;white-space:nowrap;font-weight:500}.tt-sq-r svg{flex:none;color:#a594ff}'+
'.tt-mwrap{display:flex;flex-direction:column;align-items:center;gap:.5em}.tt-stack{display:flex;align-items:center;justify-content:center}'+
'.tt-chip{width:1.75em;height:1.75em;flex:none;border-radius:999px;display:flex;align-items:center;justify-content:center;background:#181c1c;box-shadow:0 0 0 2px #0b1010}.tt-chip+.tt-chip{margin-left:-.3em}'+
'.tt-chip .tt-model{width:1em;height:1em}.tt-mcount{font-size:.75em;opacity:.5;white-space:nowrap}'+
'@media (max-width:767px){.tt-sq-tip{left:auto;right:-8px;transform:translateY(4px)}.tt-sq-i:hover .tt-sq-tip,.tt-sq-i:focus-visible .tt-sq-tip{transform:none}}'+
'[data-testid^="billing plan "] p.min-h-10{min-height:0;white-space:nowrap}'+
'[data-tt-mc]{border-radius:6px!important;background:color-mix(in srgb,#7d68f2 15%,transparent)!important;color:#a594ff!important;font-weight:500}'+
'[data-tt-tabs-wrap]{flex-direction:column!important;align-items:flex-start!important;gap:10px!important}'+
'[data-tt-tabs]{border:0!important;background:#ebebeb!important;padding:3px!important;gap:2px!important;border-radius:999px!important;display:inline-flex!important;align-items:center!important;width:auto!important;max-width:100%!important;height:auto!important}'+
'[data-tt-tabs] [role=tab]{font-size:13px!important;font-weight:400!important;height:28px!important;min-height:28px!important;padding:0 14px!important;gap:7px!important;flex-direction:row!important;align-items:center!important;border-radius:999px!important;border:1px solid transparent!important;background:transparent!important;color:#666!important;box-shadow:none!important;transition:background-color .16s,color .16s!important}'+
'[data-tt-tabs] [role=tab][aria-selected=true]{background:#fff!important;color:#0b0b0b!important;border-color:#dcdcdc!important;box-shadow:none!important}'+
'html.dark [data-tt-tabs]{background:#0b0b0b!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),inset 0 1px 2px rgba(0,0,0,.6)!important}html.dark [data-tt-tabs] [role=tab]{color:#d5d5d5!important}html.dark [data-tt-tabs] [role=tab][aria-selected=true]{background:#424242!important;color:#fafafa!important;border-color:#515151!important}html.dark [data-tt-tabs] [data-tt-pb]{background:color-mix(in srgb,var(--tt-ev,#7d68f2) 22%,#0b0b0b)!important;color:color-mix(in srgb,var(--tt-ev,#7d68f2) 70%,#fff)!important}'+

'[data-tt-pb]{border-radius:999px!important;padding:0 6px!important;font-weight:500!important;font-size:11.5px!important;line-height:18px!important;font-variant-numeric:tabular-nums;background:color-mix(in srgb,var(--tt-ev,#7d68f2) 14%,#fff)!important;color:var(--tt-ev,#7d68f2)!important;transition:background-color .16s,color .16s!important}'+
'[data-tt-tabs] [role=tab][aria-selected=true] [data-tt-pb]{background:#141414!important;color:color-mix(in srgb,var(--tt-ev,#7d68f2) 70%,#fff)!important}'+
'[data-testid^="billing plan "] [class*="@container/price"] .text-hero [aria-hidden=true]>span{transition-duration:360ms!important;transition-timing-function:cubic-bezier(.22,1,.36,1)!important}'+
'.tt-slot{display:inline-block;height:1em;overflow:hidden;vertical-align:-.1em;line-height:inherit}.tt-slot-track{display:flex;flex-direction:column}.tt-slot-track>span{display:block;height:1em;line-height:inherit}'+
'.tt-windhost{isolation:isolate;overflow:hidden}.tt-wind{position:absolute;inset:0;z-index:-1;pointer-events:none;background:#050505;overflow:hidden}'+
'.tt-wind i{position:absolute;width:70%;height:60%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--tt-wc) 34%,transparent),transparent);filter:blur(40px);opacity:.75;animation:ttWind 18s ease-in-out infinite alternate}'+
'.tt-wind i:nth-child(1){left:-15%;top:-20%}.tt-wind i:nth-child(2){right:-20%;top:20%;animation-duration:24s;animation-delay:-6s}.tt-wind i:nth-child(3){left:20%;bottom:-30%;animation-duration:30s;animation-delay:-12s;opacity:.5}'+
'@keyframes ttWind{0%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(12%,6%,0) scale(1.12)}100%{transform:translate3d(-8%,-4%,0) scale(.95)}}'+
'@media (prefers-reduced-motion:reduce){.tt-wind i{animation:none}}'+
'.tt-cs:not(.tt-cs--ws){font-family:Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif}.tt-cs:not(.tt-cs--ws) .tt-cs__panel{border-radius:1.25em;padding:2em;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 24px 64px -16px rgba(0,0,0,.5)}.tt-cs:not(.tt-cs--ws) .flex-col{display:flex;flex-direction:column;gap:.5em;margin-bottom:1.5em}.tt-cs:not(.tt-cs--ws) .tt-cs__t{font-size:1.375em;font-weight:500;line-height:1.3;padding-right:2.5em}.tt-cs:not(.tt-cs--ws) .tt-cs__d{font-size:.9375em;line-height:1.5;opacity:.55}html:not(.w-mod-js) .tt-cs__b{height:3em;border-radius:999px;background:#fff!important;color:#0b1010!important;font-weight:500;display:flex!important;align-items:center;justify-content:center}html:not(.w-mod-js) .tt-cs__b .btn_bg{display:none}'+
// phones: each line of the comparison keeps its title on top and the three plans side by side under it
'@media screen and (max-width:767px){'+
'.plan_title{padding:2em 1em .75em!important;border-bottom:0!important}'+
'.plan_row{grid-template-columns:repeat(3,minmax(0,1fr))!important;row-gap:.75em;padding:1em 1em 1.125em;border-bottom:1px solid color-mix(in srgb,currentColor 6%,transparent)!important}'+
'.plan_row>.plan_main__cel{grid-column:1/-1;padding:0!important;border:0!important;justify-content:flex-start;gap:.375em}'+
'.plan_row>.plan_cel{display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;gap:.5em;min-width:0;padding:.75em .375em .875em!important;text-align:center;border:0!important;border-radius:0!important;background:color-mix(in srgb,currentColor 3%,transparent)!important}'+
'.plan_row>.plan_cel+.plan_cel{box-shadow:inset 1px 0 0 color-mix(in srgb,currentColor 7%,transparent)}'+
'.plan_row>.plan_main__cel+.plan_cel{border-radius:.875em 0 0 .875em!important}.plan_row>.plan_cel:last-child{border-radius:0 .875em .875em 0!important}'+
'.plan_row>.plan_cel::before{content:attr(data-tt-plan);font-size:.625em;font-weight:600;letter-spacing:.06em;text-transform:uppercase;opacity:.45}'+
'.plan_row>.plan_cel[data-highlight=true]{background:color-mix(in srgb,#7d68f2 8%,transparent)!important}'+
'.plan_row>.plan_cel[data-highlight=true]::before{color:#9583ff;opacity:1}'+
'.plan_row .plan_cel__title{display:none!important}.plan_row .plan_cel__details{display:flex;justify-content:center;width:100%}'+
'.plan_row .tt-models{gap:.25em;max-width:5.5em}.plan_row .tt-model{width:1em;height:1em}'+
'.plan_row .tt-chip{width:1.375em;height:1.375em}.plan_row .tt-chip+.tt-chip{margin-left:-.35em}.plan_row .tt-chip .tt-model{width:.8em;height:.8em}}'+
'.tt-models{gap:.5em;flex-wrap:wrap;justify-content:center}.tt-model{width:1.375em;height:1.375em;object-fit:contain;display:block}.tt-m-deepseek{transform:scale(1.25)}.tt-plat{border-radius:.3125em}.tt-m-gemini,.tt-m-claude{transform:scale(.92)}'+
'.tt-cs{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:1.25em;background:rgba(1,8,8,.6);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .25s ease}'+
'.tt-cs[data-on]{opacity:1}.tt-cs__panel{position:relative;width:100%;max-width:32em;max-height:calc(100vh - 2.5em);overflow:auto;background-color:#0b1010!important;color:#fff;transform:translateY(12px) scale(.98);transition:transform .3s cubic-bezier(.16,1,.3,1);scrollbar-width:none}'+
'.tt-cs[data-on] .tt-cs__panel{transform:none}.tt-cs__x{position:absolute;top:1.25em;right:1.25em;width:2em;height:2em;border:0;border-radius:.625em;background:color-mix(in srgb,currentColor 6%,transparent);color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}'+
'.tt-cs__x:hover{background:color-mix(in srgb,currentColor 14%,transparent)}.tt-cs__grid{display:grid;grid-template-columns:1fr 1fr;gap:.875em}.tt-cs__f{display:flex;flex-direction:column;gap:.375em}.tt-cs__f.cc-full{grid-column:1/-1}'+
'.tt-cs__f label{font-size:.875em;opacity:.5;font-weight:500}.tt-cs__f input,.tt-cs__f textarea{font:inherit;font-size:.9375em;color:inherit;background:color-mix(in srgb,currentColor 5%,transparent);border:1px solid color-mix(in srgb,currentColor 10%,transparent);border-radius:.75em;padding:.75em .875em;outline:0;transition:border-color .15s,background .15s;width:100%;box-sizing:border-box}'+
'.tt-cs__f textarea{min-height:7em;resize:vertical}.tt-cs__f input:hover,.tt-cs__f textarea:hover{background:color-mix(in srgb,currentColor 8%,transparent)}.tt-cs__f input:focus,.tt-cs__f textarea:focus{border-color:#a594ff}'+
'.tt-cs__f input::placeholder,.tt-cs__f textarea::placeholder{color:currentColor;opacity:.3}.tt-cs__err{color:#ff8a8a;font-size:.875em;min-height:1.2em}.tt-cs button.btn_wrap{border:0;font:inherit;cursor:pointer;width:100%}.tt-cs button.btn_wrap[disabled]{opacity:.6;pointer-events:none}'+
'.tt-cs__ok{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.75em;padding:2em 0 1em}'+
'.tt-cs__ck{position:relative;width:4em;height:4em;margin-bottom:.5em;display:flex;align-items:center;justify-content:center}.tt-cs__ck::before{content:"";position:absolute;inset:-.5em;border-radius:50%;background:color-mix(in srgb,#a594ff 16%,transparent);animation:ttCkHalo .9s cubic-bezier(.16,1,.3,1) both}'+
'.tt-cs__ck svg{position:relative;width:100%;height:100%;display:block;animation:ttCkPop .5s cubic-bezier(.34,1.56,.64,1) both}.tt-cs__ck circle{fill:#a594ff}.tt-cs__ck path{fill:none;stroke:#0b1010;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:22;stroke-dashoffset:22;animation:ttCkDraw .42s .22s cubic-bezier(.65,0,.35,1) forwards}'+
'@keyframes ttCkPop{from{transform:scale(.4);opacity:0}}@keyframes ttCkDraw{to{stroke-dashoffset:0}}@keyframes ttCkHalo{from{transform:scale(.6);opacity:0}}'+
'.tt-cs--ws{font-family:Inter Variable,Inter,ui-sans-serif,system-ui,sans-serif;background:rgba(0,0,0,.42)}.tt-cs--ws .tt-cs__panel{background-color:var(--popover)!important;color:var(--popover-foreground);border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:20px;max-width:30rem;box-shadow:0 0 0 1px var(--border),0 24px 64px -16px rgba(0,0,0,.35)}'+
'.tt-cs--ws .tt-cs__t{font-size:18px;font-weight:600;letter-spacing:-.01em;line-height:1.35;padding-right:2.5em}.tt-cs--ws .tt-cs__d{font-size:14px;line-height:1.45;color:var(--muted-foreground)}.tt-cs--ws .flex-col{display:flex;flex-direction:column;gap:4px}'+
'.tt-cs--ws .tt-cs__f label{font-size:13px;opacity:1;color:var(--muted-foreground)}.tt-cs--ws .tt-cs__f input,.tt-cs--ws .tt-cs__f textarea{font-size:14px;border-radius:10px;padding:10px 12px;background:var(--input);border-color:transparent}.tt-cs--ws .tt-cs__f input:focus,.tt-cs--ws .tt-cs__f textarea:focus{border-color:color-mix(in srgb,currentColor 25%,transparent)}'+
'.tt-cs--ws .tt-cs__b{height:40px;border-radius:10px;display:flex!important;align-items:center;justify-content:center;background:var(--foreground)!important;color:var(--background)!important;font-size:14px;font-weight:500;transition:opacity .15s,transform .1s}.tt-cs--ws .tt-cs__b:hover{opacity:.9}.tt-cs--ws .tt-cs__b:active{transform:scale(.985)}.tt-cs--ws .btn_bg{display:none}'+
'.tt-cs--ws .tt-cs__x{top:16px;right:16px}.tt-cs--ws .tt-cs__ck circle{fill:var(--brand,#a594ff)}.tt-cs--ws .tt-cs__ck path{stroke:var(--brand-foreground,#0a0a0a)}.tt-cs--ws .tt-cs__ok{padding:1.25em 0 .5em}'+
// Site window: original fields with slightly squarer corners; the send button is a plain white pill (no square veil).
'.tt-cs .tt-cs__f input,.tt-cs .tt-cs__f textarea{border-radius:.5em}'+
'.tt-cs .tt-cs__b{all:unset;box-sizing:border-box;width:100%;height:3em;border-radius:999px;display:flex;align-items:center;justify-content:center;background:#fff;color:#0a0a0a;font-size:.9375em;font-weight:500;cursor:pointer;transition:opacity .15s,scale .12s}'+
'.tt-cs .tt-cs__b:hover{opacity:.9}.tt-cs .tt-cs__b:active{scale:.985}.tt-cs .tt-cs__b[disabled]{opacity:.7;pointer-events:none}'+
'@media (max-width:479px){.tt-cs__grid{grid-template-columns:1fr}.tt-cs__f.cc-full{grid-column:auto}}';
var st=d.createElement('style');st.textContent=CSS;d.head.appendChild(st);
var FIELDS=[['first_name','First name','Jane',1],['last_name','Last name','Doe',1],['email','Work email','jane@company.com',1,'email'],['company','Company name','Acme Inc.',1],['role','Role','Head of Marketing',0],['message','What would you like to discuss?','Tell us about your brands, goals and timeline',1,'area']];
var modal=null,ct;
function form(){return '<button type=button class=tt-cs__x aria-label=Close><svg width=14 height=14 viewBox="0 0 14 14" fill=none><path d="M10.5 3.5L3.5 10.5M10.5 10.5L3.5 3.5" stroke=currentColor stroke-width=1.4 stroke-linecap=round /></svg></button>'+
  '<div class="flex-col gap-4"><div class="text-l weight-500 tt-cs__t">Contact sales</div><div class="text-s text-fade tt-cs__d">Tell us about your team and we will get back to you within one business day.</div></div>'+
  '<form class=tt-cs__grid novalidate>'+FIELDS.map(function(f){var full=f[0]==='message'||f[0]==='email'||f[0]==='company'||f[0]==='role'?'':'';
    var inp=f[5]==='area'?'<textarea name='+f[0]+' maxlength=3000 placeholder="'+f[2]+'"'+(f[3]?' required':'')+'></textarea>':'<input name='+f[0]+' type='+(f[4]||'text')+' maxlength='+(f[0]==='email'?200:120)+' placeholder="'+f[2]+'"'+(f[3]?' required':'')+'>';
    return '<div class="tt-cs__f'+(f[0]==='message'||f[0]==='email'?' cc-full':'')+'"><label>'+f[1]+(f[3]?'':' <span style=opacity:.6>(optional)</span>')+'</label>'+inp+'</div>';}).join('')+
  '<div class="tt-cs__err cc-full" style=grid-column:1/-1></div><div style=grid-column:1/-1><button type=submit class=tt-cs__b>Send message</button></div></form>';}
var WSM=false,prevOv='',prevMo=false;
qa('a[href*="iclosed.io"]').forEach(function(a){a.setAttribute('data-tt-contact','');a.removeAttribute('target');});
function close(){if(!modal)return;var m=modal;modal=null;m.removeAttribute('data-on');d.documentElement.style.overflow=prevOv;if(!prevMo)d.documentElement.removeAttribute('data-modal-open');clearTimeout(ct);ct=setTimeout(function(){m.remove();},260);}
function open(){if(modal)return;prevOv=d.documentElement.style.overflow;prevMo=d.documentElement.hasAttribute('data-modal-open');modal=d.createElement('div');modal.className='tt-cs'+(WSM?' tt-cs--ws':'');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Contact sales');
  modal.innerHTML='<div class="tt-cs__panel">'+form()+'</div>';d.body.appendChild(modal);d.documentElement.style.overflow='hidden';d.documentElement.setAttribute('data-modal-open','');
  var m=modal;requestAnimationFrame(function(){m.setAttribute('data-on','');});
  m.addEventListener('wheel',function(e){e.stopPropagation();},{passive:true});
  m.addEventListener('mousedown',function(e){if(e.target===m)close();});
  q('.tt-cs__x',m).addEventListener('click',close);
  var f=q('form',m),err=q('.tt-cs__err',m),btn=q('button[type=submit]',m);
  setTimeout(function(){var i=q('input',f);if(i)i.focus();},120);
  f.addEventListener('submit',function(e){e.preventDefault();err.textContent='';
    var data={};FIELDS.forEach(function(x){data[x[0]]=f.elements[x[0]].value.trim();});
    var bad=FIELDS.filter(function(x){return x[3]&&!data[x[0]];})[0];if(bad){err.textContent=bad[1]+' is required.';f.elements[bad[0]].focus();return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){err.textContent='Please enter a valid email address.';f.elements.email.focus();return;}
    btn.disabled=true;btn.textContent='Sending…';
    fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'error');});})
      .then(function(){q('.tt-cs__panel',m).innerHTML='<button type=button class=tt-cs__x aria-label=Close><svg width=14 height=14 viewBox="0 0 14 14" fill=none><path d="M10.5 3.5L3.5 10.5M10.5 10.5L3.5 3.5" stroke=currentColor stroke-width=1.4 stroke-linecap=round /></svg></button><div class=tt-cs__ok><span class=tt-cs__ck aria-hidden=true><svg viewBox="0 0 48 48"><circle cx=24 cy=24 r=24 /><path d="M15 24.5l6 6 12-13" /></svg></span><div class="text-l weight-500 tt-cs__t" style=padding-right:0>Thanks, '+esc(data.first_name)+'!</div><div class="text-s text-fade tt-cs__d">Your message is on its way. Our team will reach out at '+esc(data.email)+' shortly.</div></div>';
        q('.tt-cs__x',m).addEventListener('click',close);})
      .catch(function(){btn.disabled=false;btn.textContent='Send message';err.textContent='Something went wrong. Please try again.';});});
}
// In the workspace, the same window as "Close my account" (tt-confirm.js), wider, with the contact form.
function wsContact(){ttConfirm({wide:true,title:'Contact sales',text:'Tell us about your team and we will get back to you within one business day.',cta:'Send message',
  fields:FIELDS.filter(function(f){return f[0]!=='role';}).map(function(f){return {name:f[0],label:f[1]+(f[3]?'':' (optional)'),type:f[5]==='area'?'area':(f[4]||'text'),placeholder:f[2],half:f[5]!=='area',autocomplete:f[0]==='email'?'email':'off'};}),
  onConfirm:function(v){var data={};FIELDS.forEach(function(x){data[x[0]]=String(v[x[0]]||'').trim();});
    var bad=FIELDS.filter(function(x){return x[3]&&!data[x[0]];})[0];if(bad)return Promise.reject(new Error(bad[1]+' is required.'));
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return Promise.reject(new Error('Please enter a valid email address.'));
    return fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){if(!r.ok)throw new Error('Something went wrong. Please try again.');
      setTimeout(function(){ttConfirm({variant:'primary',title:'Thanks, '+data.first_name+'!',text:'Your message is on its way. Our team will reply to '+data.email+' within one business day.',cta:'Done',cancel:'Close'});},0);});}});}
window.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tt-contact]');if(!t)return;e.preventDefault();e.stopPropagation();if(window.ttGo&&window.ttConfirm)wsContact();else open();},true);
window.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal){e.stopPropagation();close();}},true);

// Checkout follows the billing period already selected in the pricing grid.
qa('[data-pricing=card]').forEach(function(card){
  var plan=(card.getAttribute('data-pricing-name')||'').toLowerCase();
  if(plan!=='pro'&&plan!=='starter'&&plan!=='business')return;
  var action=q('a[data-ph-action=start]',card);if(!action)return;
  action.addEventListener('click',function(e){
    var active=q('[data-pricing=button][data-pricing-status=active]');
    var selected=active&&active.getAttribute('data-pricing-name');
    if(selected!=='monthly'&&selected!=='quarterly'&&selected!=='yearly')return;
    e.preventDefault();e.stopImmediatePropagation();
    ttCheckout(action,plan,selected==='yearly'?365:selected==='quarterly'?90:30);
  },true);
});
})();
