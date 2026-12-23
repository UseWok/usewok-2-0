(function(){var k="uw.v2.site-config.snapshot",c=null,fallback={"plans": {"starter": {"monthly": 89, "quarterly": 225, "yearly": 744}, "pro": {"monthly": 169, "quarterly": 429, "yearly": 1416}, "business": {"monthly": 299, "quarterly": 762, "yearly": 2508}}, "promo": null, "announcement": null, "news": []};var fresh=false;try{var s=JSON.parse(sessionStorage.getItem(k)||"null");if(s&&s.config){c=s.config;fresh=Date.now()-(s.at||0)<60000;}}catch(e){}c=c||fallback;if(c.promo&&Date.parse(c.promo.ends_at)<=Date.now())c.promo=null;window.ttConfig=c;
window.uwConfigReady=fetch('/api/site-config',{cache:'no-store',signal:AbortSignal.timeout(6500)}).then(function(r){return r.ok?r.json():null;}).then(function(x){if(!x?.plans)return;var changed=JSON.stringify(x.maintenance)!==JSON.stringify(c.maintenance);Object.assign(c,x);try{sessionStorage.setItem(k,JSON.stringify({config:x,at:Date.now()}));}catch(e){}if(changed)window.dispatchEvent(new Event('uw:config-loaded'));}).catch(function(){});})();
// Adaptive pricing: one price list in dollars (subscription totals per billing period), shown in euros to
// European visitors. Euros are converted once from the monthly price, rounded to a clean price ending in 9,
// and the quarterly and annual prices keep the same discount, so no price ever shows cents.
(function(){
  var MONTHS=[1,3,12],RATE=0.86,KEYS=['starter','pro','business'];
  var BASE={starter:{monthly:89,quarterly:225,yearly:744},pro:{monthly:169,quarterly:429,yearly:1416},business:{monthly:299,quarterly:762,yearly:2508}};
  function detect(){
    try{var o=localStorage.getItem('uw-currency');if(o==='eur'||o==='usd')return o;}catch(e){}
    if(window.ttCurrency==='eur'||window.ttCurrency==='usd')return window.ttCurrency;
    try{if(/^Europe\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone||''))return 'eur';}catch(e){}
    return 'usd';
  }
  var cur=detect(),sym=cur==='eur'?'€':'$';
  function charm(n){return n<20?Math.round(n):Math.round((n+1)/10)*10-1;}
  function build(b){
    var usd=[+b.monthly,+b.quarterly,+b.yearly],perUsd=usd.map(function(t,i){return Math.round(t/MONTHS[i]);}),per,total;
    if(cur==='usd'){per=perUsd;total=usd;}
    else{var m=charm(usd[0]*RATE);per=perUsd.map(function(p,i){return i?Math.round(m*p/perUsd[0]):m;});total=per.map(function(p,i){return p*MONTHS[i];});}
    return {per:per,total:total,save:per.map(function(p,i){return i?Math.max(0,Math.floor((1-p/per[0])*100)):0;})};
  }
  var src=(window.ttConfig&&window.ttConfig.plans)||{},plans={};
  KEYS.forEach(function(k){var s=src[k],ok=s&&[s.monthly,s.quarterly,s.yearly].every(function(v){return +v>0;});plans[k]=build(ok?s:BASE[k]);});
  window.ttCurrency=cur;window.ttCurrencySymbol=sym;
  window.uwPricing={currency:cur,symbol:sym,months:MONTHS,plans:plans,
    // site style: 89€ in euros, $89 in dollars
    fmt:function(n){return cur==='eur'?n+'€':'$'+n;}};
})();
