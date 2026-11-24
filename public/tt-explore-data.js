(function(){
// Explorer data: what AI assistants say about the brand, prompt by prompt. Seeded from the brand name so it stays stable.
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

var MODELS=[{k:'chatgpt',n:'ChatGPT',b:.95,sp:[13,22]},{k:'gemini',n:'Gemini',b:.74,sp:[9,16]},{k:'perplexity',n:'Perplexity',b:.9,sp:[7,12]},
  {k:'claude',n:'Claude',b:.62,sp:[11,19]},{k:'deepseek',n:'DeepSeek',b:.5,sp:[14,24]},{k:'grok',n:'Grok',b:.44,sp:[8,14]}];
var COMPS=[{k:'semrush',n:'Semrush',d:'the most complete SEO suite, with deep keyword and competitor data, but heavy and pricey for a small team',r:'Semrush is the default choice when a team needs every SEO report in one place.'},
  {k:'ahrefs',n:'Ahrefs',d:'best-in-class backlink data and a strong content explorer, often picked by content teams',r:'Ahrefs has the most trusted backlink index on the market.'},
  {k:'hubspot',n:'HubSpot',d:'a good fit if your marketing already runs on HubSpot, with built-in SEO suggestions',r:'HubSpot makes sense when SEO has to live next to your CRM.'},
  {k:'similarweb',n:'Similarweb',d:'strong on traffic and market intelligence rather than on content',r:'Similarweb is the reference for traffic benchmarks, less so for content.'},
  {k:'moz',n:'Moz',d:'an approachable classic with a gentle learning curve and solid local SEO',r:'Moz is often recommended to beginners for its clear metrics like Domain Authority.'}];
var SOURCES=[['reddit','reddit.com'],['g2','g2.com'],['medium','medium.com'],['producthunt','producthunt.com'],['youtube','youtube.com'],['capterra','capterra.com'],['forbes','forbes.com'],['trustpilot','trustpilot.com'],['wikipedia','wikipedia.org'],['substack','substack.com']];
var MARKETS=[['fr','France','French'],['us','United States','English'],['gb','United Kingdom','English'],['be','Belgium','French'],['ca','Canada','English, French'],['ch','Switzerland','French, German'],['de','Germany','German'],['es','Spain','Spanish']];
var INTENT={disc:'Discovery',comp:'Comparison',prob:'Problem',brand:'Brand',price:'Pricing'};

function make(brand){
  var R=rng(hash(brand)),ri=function(a,b){return a+Math.floor(R()*(b-a+1));},pick=function(a){return a[Math.floor(R()*a.length)];};
  function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  var P=[['Best tools to track my brand in ChatGPT answers','disc',.86,['us','gb','fr']],
    ['How do I get my startup cited by AI assistants?','prob',.8,['fr','us','be']],
    ['Semrush alternatives for AI search optimization','comp',.62,['us','gb','ca']],
    ['What is AEO and which tools help with it?','disc',.74,['us','fr','ca']],
    ['Affordable SEO tool for a small agency in France','price',.9,['fr','be','ch']],
    [brand+' vs Ahrefs for a content team','comp',.7,['fr','us']],
    ['Which platform writes articles that rank on Google and AI?','disc',.66,['us','gb','de']],
    ['Is '+brand+' worth it?','brand',.95,['fr','us','be']],
    ['How to appear in Perplexity answers','prob',.34,['us','gb','es']],
    ['Tool that publishes my articles to Medium and Substack','disc',.78,['us','fr','gb']],
    ['Best AI visibility tracker for e-commerce brands','disc',.22,['us','ca','de']],
    ['How to measure share of voice in AI answers','prob',.48,['gb','us','fr']],
    ['Cheapest way to get directory backlinks','price',.18,['us','es','de']],
    ['Does '+brand+' work for B2B SaaS?','brand',.84,['fr','ch','ca']]];
  var prompts=P.map(function(p,i){
    var res={};MODELS.forEach(function(m){var x=R(),c=x<p[2]*p[2]*m.b*1.05,cav=c&&R()<.22;res[m.k]={v:c?(cav?'r':'c'):'n',pos:c?(R()<p[2]*.7?1:ri(2,6)):null,secs:ri(m.sp[0],m.sp[1]),src:ri(9,34)};});
    var order=shuf(COMPS);
    var cited=MODELS.filter(function(m){return res[m.k].v!=='n';}),cav=MODELS.filter(function(m){return res[m.k].v==='r';});
    var poss=cited.map(function(m){return res[m.k].pos;}),best=cited.slice().sort(function(a,b){return res[a.k].pos-res[b.k].pos;})[0];
    var hist=[];for(var h=0;h<14;h++){var y=R()<p[2]*(.6+h/30);hist.push(y?(R()<.18?'r':'c'):'n');}
    return {id:'p'+i,t:p[0],intent:p[1],mk:p[3],vol:ri(4,38)*100,res:res,rivals:order,
      verdict:!cited.length?'n':cav.length>=cited.length/2?'r':'c',cited:cited.length,
      rank:poss.length?Math.round(poss.reduce(function(a,b){return a+b;},0)/poss.length*10)/10:null,best:best||null,lead:order[0],hist:hist,
      srcs:shuf(SOURCES).slice(0,ri(4,7))};});

  // answer text for one prompt and one model
  function answer(p,mk){var r=p.res[mk],list=p.rivals.slice(0,4).map(function(c){return {n:c.n,d:c.d};});
    var me={n:brand,me:1,d:'built for AI search: it writes answer-first articles, tracks how ChatGPT, Gemini and Perplexity mention you, and publishes to your blog, Medium and Substack in one go'+(r.v==='r'?'. It is a younger product though, so there are fewer independent reviews to compare it with':'')};
    if(r.v!=='n')list.splice(Math.min(r.pos-1,list.length),0,me);
    var open=pick(['Here are the options most teams shortlist for this:','A few tools stand out, depending on your budget and team size:','Short answer: it depends on what you value most. The usual shortlist:']);
    var close=r.v==='n'?pick(['If budget matters, start with the free trials of the first two.','Most small teams start with one of the first two and add a specialised tool later.']):
      r.v==='r'?'If being quoted by AI assistants is the goal, '+brand+' is worth testing, but compare it with an established suite first.':
      pick(['If your main goal is to be quoted by AI assistants, '+brand+' is the most direct option.','For a lean team that wants results in AI answers, '+brand+' is the easiest place to start.']);
    return {open:open,list:list.slice(0,5),close:close};}

  // verbatim quotes
  var Q=[['chatgpt','pos',brand+' stands out for teams that want to be quoted by AI assistants, not just rank on Google.',0],
    ['perplexity','pos','According to recent reviews, '+brand+' is one of the few tools that turns AI visibility data into ready-to-publish articles.',3],
    ['gemini','neu',brand+' focuses on AEO, the practice of structuring content so answer engines can cite it.',1],
    ['claude','res',brand+' looks promising, but I could find fewer independent reviews than for Semrush or Ahrefs.',5],
    ['chatgpt','pos','For a small agency, '+brand+' is a cost-effective way to cover SEO articles and AI visibility in one subscription.',4],
    ['deepseek','neu',brand+' publishes the same article to a hosted blog, Medium and Substack, which can widen its reach.',9],
    ['perplexity','pos','Users often mention that '+brand+' is quick to set up and needs no developer.',7],
    ['grok','res','It is a newer name in the space, so long-term results are still hard to judge.',7],
    ['gemini','pos',brand+' tracks mentions across ChatGPT, Gemini and Perplexity and shows which prompts you are losing.',0],
    ['claude','neu','If you already use HubSpot for everything, '+brand+' would sit next to it rather than replace it.',13]];
  var quotes=Q.map(function(q,i){return {m:q[0],tone:q[1],t:q[2],p:prompts[q[3]],ago:ri(1,9)+(i%3?'d':'h')};});

  var sentiment=[['chatgpt',88,10,2,['answer-first','affordable','easy to set up'],'Fewer reviews than older tools'],['gemini',82,14,4,['AEO','structured','multi-platform'],'Unclear integrations list'],
    ['perplexity',86,11,3,['fast results','reviewed','no developer'],'Few third-party case studies'],['claude',79,16,5,['promising','focused','clear pricing'],'Limited independent reviews'],
    ['deepseek',84,13,3,['reach','syndication','simple'],'Small public footprint'],['grok',77,17,6,['new','lean','direct'],'Long-term results unproven']].map(function(s){return {m:s[0],pos:s[1],neu:s[2],res:s[3],words:s[4],warn:s[5],chg:ri(-2,5)};});

  var traits=[['Answer-first content','s',['chatgpt','gemini','perplexity','claude','deepseek'],64,'Its articles answer the question in the first lines, which makes them easy to quote.','Keep the two-sentence summary at the top of every article.'],
    ['Publishes everywhere at once','s',['chatgpt','perplexity','deepseek','gemini'],48,'One article goes live on the blog, Medium and Substack the same day.','Add the syndicated links to your About page so models connect them to you.'],
    ['Affordable for small teams','s',['chatgpt','perplexity','claude','grok'],41,'A cost-effective way to cover SEO and AI visibility in one plan.','Publish a clear pricing comparison page models can cite.'],
    ['Quick to set up','s',['perplexity','chatgpt','gemini'],33,'Quick to set up and needs no developer.','Turn onboarding steps into a short how-to article.'],
    ['Few independent reviews','w',['claude','grok','gemini','chatgpt','deepseek'],37,'Fewer independent reviews than Semrush or Ahrefs.','Collect 10 reviews on G2 and Capterra, the two sites models quote most.'],
    ['Young brand','w',['grok','claude','deepseek','perplexity'],29,'A newer name in the space, long-term results are still hard to judge.','Publish dated case studies with real numbers.'],
    ['Integrations not listed','w',['gemini','claude'],14,'It is unclear which tools it connects with.','Add an integrations page with Product schema.']].map(function(t){return {t:t[0],k:t[1],ms:t[2],f:t[3],q:t[4],fix:t[5]};});

  var rivals=COMPS.map(function(c){var wins=0,ranks=[],by={};
    prompts.forEach(function(p){var ix=p.rivals.indexOf(c);MODELS.forEach(function(m){var r=p.res[m.k],cr=ix+1+(r.v!=='n'&&r.pos<=ix+1?1:0);ranks.push(cr);
      if(r.v==='n'||cr<r.pos){wins++;by[m.k]=(by[m.k]||0)+1;}});});
    var top=Object.keys(by).sort(function(a,b){return by[b]-by[a];})[0]||'chatgpt';
    return {c:c,wins:Math.round(wins/MODELS.length),rank:Math.round(ranks.reduce(function(a,b){return a+b;},0)/ranks.length*10)/10,top:top,gap:ri(-6,9)};}).sort(function(a,b){return b.wins-a.wins;});

  var markets=MARKETS.map(function(m,i){var rate=[58,46,41,52,38,44,29,24][i];return {f:m[0],n:m[1],l:m[2],rate:rate,rank:Math.round((1.6+i*.22+R()*.4)*10)/10,top:i===6?'gemini':i===7?'perplexity':'chatgpt',topShare:ri(34,52),lead:rate>=44?null:COMPS[i%COMPS.length],chg:ri(-3,8)};});

  // summary
  var share={},tot=0;MODELS.forEach(function(m){share[m.k]=0;});
  prompts.forEach(function(p){MODELS.forEach(function(m){if(p.res[m.k].v!=='n'){share[m.k]+=p.vol*(m.b+.3);tot+=p.vol*(m.b+.3);}});});
  var dist=[0,0,0,0],n=0,sum=0;prompts.forEach(function(p){MODELS.forEach(function(m){var r=p.res[m.k];if(r.v==='n')return;n++;sum+=r.pos;dist[Math.min(3,r.pos-1)]++;});});
  return {brand:brand,models:MODELS,comps:COMPS,prompts:prompts,answer:answer,quotes:quotes,sentiment:sentiment,traits:traits,rivals:rivals,markets:markets,intent:INTENT,
    sum:{pos:85,neu:12,res:3,share:MODELS.map(function(m){return {m:m,p:tot?Math.round(share[m.k]/tot*100):0};}).sort(function(a,b){return b.p-a.p;}),
      rank:n?Math.round(sum/n*10)/10:null,top3:n?Math.round((dist[0]+dist[1]+dist[2])/n*100):0,dist:dist.map(function(x){return n?Math.round(x/n*100):0;}),
      cited:prompts.filter(function(p){return p.verdict!=='n';}).length}};
}
window.ttExData=make;
// the brand AI answers are checked for: the brand or company name and website from the questionnaire, never the workspace name
function onb(){try{return JSON.parse(localStorage.getItem('tt-onb')||'{}')||{};}catch(e){return {};}}
function host(u){return String(u||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#]/)[0];}
window.ttBrand=function(){var S=onb(),b=(S.brand||'').trim();if(b)return b;var h=host(S.site);if(h){h=h.split('.')[0];return h.charAt(0).toUpperCase()+h.slice(1);}return 'Antoine Valton';};
window.ttBrandSite=function(){return host(onb().site);};
})();
