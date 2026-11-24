(function(){
// Defense: what the agents did to hold the brand's AI positions, day by day. Seeded from the brand, so it stays stable.
// Two curves over 90 days: the visibility you kept, and the one you would have without the pack (erosion never answered).
// Every drop has a cause (a rival page, a model update, a news wave) and the ripostes that answered it.
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var MODELS=[{k:'chatgpt',n:'ChatGPT',b:74},{k:'gemini',n:'Gemini',b:61},{k:'perplexity',n:'Perplexity',b:69},{k:'claude',n:'Claude',b:57},{k:'deepseek',n:'DeepSeek',b:48},{k:'grok',n:'Grok',b:42}];
var RIVALS=[{k:'semrush',n:'Semrush',img:'/brands/semrush.png'},{k:'ahrefs',n:'Ahrefs',img:'/brands/ahrefs.png'},{k:'profound',n:'Profound',ini:'PR',c:'#0ea5e9'},
  {k:'peec',n:'Peec AI',ini:'PE',c:'#f59e0b'},{k:'scrunch',n:'Scrunch AI',ini:'SC',c:'#ec4899'}];
// one colour per agent, from the AI Strategist cursors
var AGENTS=[{k:'research',n:'Researcher',c:'#6d28d9',role:'Spots every drop, within minutes'},{k:'strategy',n:'Strategist',c:'#8b5cf6',role:'Chooses the answer and where it goes'},
  {k:'writer',n:'Writer',c:'#b46cf5',role:'Writes the riposte, answer first'},{k:'marketer',n:'Marketer',c:'#d9a8f8',role:'Echoes it where assistants read'}];
var CAUSES=[['page','published a comparison page that leaves you out'],['list','refreshed a “best tools” listicle'],['news','was covered in the press'],['review','got a wave of new reviews on G2'],['model','model update reshuffled its sources']];
var WHERE={blog:['Your blog',''],medium:['Medium','/models/medium.png'],substack:['Substack','/models/substack.png'],linkedin:['LinkedIn','/models/linkedin.svg'],x:['X','/models/x.svg'],reddit:['Reddit','/brands/reddit.png']};
var FALLBACK=['Best AI visibility tool for a small brand','How do I get cited by ChatGPT?','Semrush alternatives for AI search','What is AEO and which tools help?','Best GEO platform in 2026','How to appear in Perplexity answers','Profound vs Peec AI','Cheapest way to track AI mentions'];

function make(brand){var R=rng(hash('defense|'+brand)),ri=function(a,b){return a+Math.floor(R()*(b-a+1));},pick=function(a){return a[Math.floor(R()*a.length)];};
  var ex=window.ttExData?ttExData(brand):null,P=(ex?ex.prompts.map(function(p){return {t:p.t,vol:p.vol};}):[]);
  if(P.length<8)P=FALLBACK.map(function(t){return {t:t,vol:ri(6,36)*100};});
  var N=90,today=new Date(),day0=new Date(today.getFullYear(),today.getMonth(),today.getDate()-N+1);
  var dates=[];for(var i=0;i<N;i++)dates.push(new Date(day0.getFullYear(),day0.getMonth(),day0.getDate()+i));
  // what pushed you down, and when
  var ev=[5,14,25,36,48,60,71,82].map(function(d,i){var c=CAUSES[(i+ri(0,4))%CAUSES.length],rv=RIVALS[(i*2+ri(0,4))%RIVALS.length],m=MODELS[i%4],p=P[i%P.length];
    return {d:d+ri(-1,1),cause:c[0],who:c[0]==='model'?m.n:rv.n,rv:rv,txt:c[0]==='model'?m.n+' '+c[1]:rv.n+' '+c[1],mag:ri(2,4),lag:ri(1,2),m:m,p:p};});
  // without the pack: a slow natural slide, and every drop stays
  var without=[],withP=[],v=64,w=66;
  for(i=0;i<N;i++){v-=.06+(R()-.5)*.24;w+=.02+(R()-.5)*.28;
    ev.forEach(function(e){if(i>=e.d&&i<e.d+4){v-=e.mag/4;if(i<e.d+e.lag)w-=e.mag/4*1.05;}if(i>=e.d+e.lag&&i<e.d+e.lag+4)w+=e.mag*.7/4;});
    without.push(Math.max(18,v));withP.push(Math.min(94,Math.max(22,w)));}
  // each drop gets its ripostes: the signal, the answer, the echo
  var TT=[function(p,r){return 'Why '+brand+' is the answer to “'+p.t.replace(/\?$/,'')+'”';},function(p,r){return brand+' vs '+r.n+': an honest comparison for 2026';},
    function(p){return 'The short answer: '+p.t.replace(/\?$/,'').toLowerCase();},function(p,r){return 'What '+r.n+' does not tell you about AI visibility';}];
  var rip=[];ev.forEach(function(e,i){var dest=pick(['blog','medium','substack']),fix=i%3===2,gain=Math.round(e.mag*.72*10)/10;
    rip.push({d:e.d,a:'research',kind:'Signal',t:'Drop detected on '+e.m.n,sub:e.txt,where:'explorer',gain:0,ev:e,mins:ri(4,19)});
    rip.push(fix?{d:e.d+e.lag,a:'strategy',kind:'Fix',t:'Structured data and llms.txt updated for “'+e.p.t+'”',where:dest,gain:gain,ev:e}:
      {d:e.d+e.lag,a:'writer',kind:'Article',t:TT[i%TT.length](e.p,e.rv),where:dest,gain:gain,ev:e});
    rip.push({d:Math.min(N-1,e.d+e.lag+1),a:'marketer',kind:'Publication',t:ri(2,4)+' echoes on '+(i%2?'LinkedIn and X':'LinkedIn and Reddit'),where:i%2?'linkedin':'reddit',gain:Math.round(e.mag*.4*10)/10,ev:e});});
  rip=rip.filter(function(r){return r.d<N;});rip.forEach(function(r){r.v=withP[r.d];});
  // each assistant's "price": your visibility there, one candle a day for 30 days
  var market=MODELS.map(function(m){var c=m.b-6+R()*3,cs=[];for(var j=0;j<30;j++){var o=c;c=Math.max(8,Math.min(98,o+.22+(R()-.47)*3.2));var h=Math.max(o,c)+R()*1.6,l=Math.min(o,c)-R()*1.6;cs.push([o,h,l,c]);}
    var last=cs[29][3],prev=cs[28][3];return {m:m,cs:cs,last:last,chg:last-prev,chg30:last-cs[0][0],share:ri(18,46),asks:ri(9,52)*1000};});
  var avg=market.reduce(function(s,x){return s+x.last;},0)/market.length;
  // the positions you hold, and how fast each one is slipping
  var ST=['secured','attack','recovering','secured','watch','secured','attack','recovering'];
  var pos=P.slice(0,8).map(function(p,i){var st=ST[i],m=MODELS[(i*5)%6],rv=RIVALS[(i+ri(0,3))%RIVALS.length],rank=st==='attack'?ri(2,4):st==='secured'?1:ri(1,3);
    var sp=st==='attack'?-(1.4+R()*1.2):st==='watch'?-(.6+R()*.5):st==='recovering'?(.4+R()*.9):-(R()*.35);
    return {p:p,m:m,rv:rv,rank:rank,dl:st==='attack'?-ri(1,2):st==='recovering'?ri(1,2):0,sp:Math.round(sp*10)/10,st:st,a:st==='attack'?'writer':st==='recovering'?'marketer':st==='watch'?'research':'strategy',
      eta:st==='attack'?ri(2,6)+'h':st==='recovering'?'live':'',seen:ri(1,9)+(i%2?'h':'d'),hist:Array.apply(null,Array(14)).map(function(){return Math.round(R()*100);})};});
  var held=pos.filter(function(x){return x.st!=='attack';}).length,prompts=P.length*6,heldAll=Math.round(prompts*.82);
  var omni=Math.round(avg*.55+heldAll/prompts*100*.45);
  var left=ri(9,21),rips=rip.filter(function(r){return r.kind!=='Signal';}).length,prot=Math.round(withP[N-1]-without[N-1]);
  var lose=pos.filter(function(x){return x.st!=='recovering';}).slice(0,4).map(function(x,i){return {p:x.p,m:x.m,rv:x.rv,days:[4,6,9,13][i]};});
  return {brand:brand,models:MODELS,rivals:RIVALS,agents:AGENTS,where:WHERE,dates:dates,N:N,ev:ev,without:without,withP:withP,rip:rip,market:market,pos:pos,
    omni:omni,omniChg:ri(4,9),present:market.filter(function(x){return x.last>45;}).length,prompts:prompts,heldAll:heldAll,markets:[7,8],
    pack:{name:'Growth pack',days:30,left:left,rips:rips,prot:prot,asks:pos.reduce(function(s,x){return s+x.p.vol;},0)*3,held:heldAll,proj:Math.max(18,omni-prot-6)},lose:lose};}
window.ttDfData=make;
})();
