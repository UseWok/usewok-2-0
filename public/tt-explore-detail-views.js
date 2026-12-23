(function(){
// Explorer detail page: the numbers behind one prompt and the HTML of each tab (Overview, Sources, Competitors).
// Every figure is derived from the prompt itself, seeded so it stays the same from one visit to the next.
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function k1(v){if(v==null)return '—';return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(Math.round(v));}
function rng(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}var s=h>>>0;
  return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function S(p,vb){return '<svg viewBox="0 0 '+(vb||18)+' '+(vb||18)+'" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var I={vis:S('<path d="M2.75 14.25l3.5-4.5 3 2.5 6-7.5"/><path d="M11.75 4.75h3.5v3.5"/>'),runs:S('<path d="M3.75 15.25v-5M7.25 15.25V4.75M10.75 15.25v-7M14.25 15.25v-3.5"/>'),
  stand:S('<path d="M5.25 15.25v-5.5M9 15.25V2.75M12.75 15.25V7.25"/><path d="M2.75 15.25h12.5"/>'),link:S('<path d="M7.5 10.5a3 3 0 0 0 4.24 0l2.5-2.5a3 3 0 0 0-4.24-4.24l-.75.75M10.5 7.5a3 3 0 0 0-4.24 0l-2.5 2.5a3 3 0 0 0 4.24 4.24l.75-.75"/>'),
  bot:S('<rect x="3.25" y="6.25" width="11.5" height="8.5" rx="2.5"/><path d="M9 3.25v3M6.75 10.25h.01M11.25 10.25h.01"/>'),cal:S('<path d="M5.75 3.25v-2M12.25 3.25v-2"/><rect x="2.25" y="3.25" width="13.5" height="12.5" rx="2"/><path d="M2.25 6.75h13.5"/>'),
  chev:'<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3 4.75l3 3 3-3"/></svg>',
  users:S('<circle cx="6.75" cy="6" r="2.75"/><path d="M1.75 15.25a5 5 0 0 1 10 0M12 3.5a2.75 2.75 0 0 1 0 5M13.75 10.6a5 5 0 0 1 2.5 4.65"/>')};
var VERD={c:'Cited',r:'Cited with caveat',m:'Uncited mention',n:'Not mentioned',f:'Failed',u:'No data yet'};
function vlab(r){if(['m','n','f','u'].indexOf(r.v)>=0)return VERD[r.v];if(r.pos==null)return VERD[r.v];return r.v==='n'?'Not cited':(r.v==='r'?'Caveat · #':'#')+r.pos;}
function logoOf(D,p,n,me){if(n===D.brand)return me;var c=p.rivals.filter(function(x){return x.n===n;})[0];return c?'/brands/'+c.k+'.png':me;}
function srcLogo(k){if(k.indexOf('.')>=0)return '/api/logo?domain='+encodeURIComponent(k);return k==='medium'?'/models/medium.png':'/brands/'+k+'.png';}
function flag(f){return '<span class=tt-pd-flag><img src="/flags/'+f+'.png" alt=""></span>';}
function mlogo(k,off){return '<span class=tt-pd-ml'+(off?' data-off':'')+'><img src="/models/'+k+'.png" data-m="'+k+'" alt=""></span>';}

function derive(D,p){if(p._pd)return p._pd;if(D.real){
 var now=new Date(),mon=[],monL=[],days=[],daysL=[],mention=[],asks=[],pages=[],cite=[],sov=[],read=[],obs=p.observations||[],N=p.sampled;
 function valid(a){return a.filter(function(r){return r.status==='ok'&&typeof r.mentions_brand==='boolean';});}
 function metrics(a){var ok=valid(a),named=ok.filter(function(r){return r.mentions_brand===true;}).length,cited=ok.filter(function(r){return (r.citations||[]).some(function(c){return c.verified&&c.brand;});}).length;
 var rivals=ok.filter(function(r){return r.competitor_domain&&r.competitor_domain!==D.domain&&(D.tracked||[]).indexOf(r.competitor_domain)>=0;}).length;
 const urls=new Set(ok.flatMap(r=>(r.citations||[]).filter(c=>c.verified&&c.url).map(c=>c.url)));
 return {answers:ok.length||null,urls:ok.length?urls.size:null,rate:ok.length?named/ok.length*100:null,cite:ok.length?cited:null,sov:named+rivals?named/(named+rivals)*100:null};}
 // AI visibility: one point per scan day over the last six months, so the curve shows every run
 var visKeys=[],from=new Date(now.getTime()-183*864e5).toISOString().slice(0,10),seenDay={};
 valid(obs).forEach(function(r){var k=r.created_at.slice(0,10);if(k>=from)seenDay[k]=1;});visKeys=Object.keys(seenDay).sort();
 visKeys.forEach(function(key){var dt=new Date(key+'T00:00:00Z');mon.push(dt.toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}));monL.push(dt.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}));const m=metrics(obs.filter(r=>r.created_at.slice(0,10)===key));mention.push(m.rate);asks.push(m.answers);pages.push(m.urls);});
 var i;for(i=13;i>=0;i--){var at=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-i)),day=at.toISOString().slice(0,10),m=metrics(obs.filter(function(r){return r.created_at.slice(0,10)===day;}));days.push(String(at.getUTCDate()));daysL.push(day);cite.push(m.cite);sov.push(m.sov);read.push(m.urls);}
 var sources=p.srcs.map(function(s){var matches=valid(obs).filter(function(r){return (r.citations||[]).some(function(c){try{return c.verified&&new URL(c.url).hostname.replace(/^www\./,'')===s[0];}catch(e){return false;}});});return {pct:valid(obs).length?Math.round(matches.length/valid(obs).length*1000)/10:null,used:D.models.filter(function(m){return matches.some(function(r){return p.res[m.k].model===r.model;});}).map(function(m){return m.k;})};});
 return p._pd={N:N,rate:metrics(obs).rate,src:null,visKeys:visKeys,mon:mon,monL:monL,days:days,daysL:daysL,mention:mention,asks:asks,pages:pages,cite:cite,sov:sov,read:read,share:[],used:sources.map(function(s){return s.used;}),pct:sources.map(function(s){return s.pct;}),runs:p.hist.filter(function(v){return v==='c'||v==='r';}).length,cav:p.hist.filter(function(v){return v==='r';}).length};
 }var R=rng(p.id+'|'+D.brand),N=D.models.length,now=new Date(),i;
  function ser(a,b,noise,round){var o=[];for(var j=0;j<6;j++){var v=a+(b-a)*j/5+(j<5?(R()-.5)*noise:0);o.push(Math.max(0,round?Math.round(v/round)*round:v));}o[5]=b;return o;}
  var mon=[],monL=[];for(i=5;i>=0;i--){var dt=new Date(now.getFullYear(),now.getMonth()-i,1);mon.push(dt.toLocaleDateString('en-US',{month:'short'}));monL.push(dt.toLocaleDateString('en-US',{month:'long',year:'numeric'}));}
  var days=[],daysL=[];for(i=13;i>=0;i--){var dd=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);days.push(String(dd.getDate()));daysL.push(dd.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}));}
  var rate=Math.round(p.cited/N*100),up=p.verdict!=='n',src=0;D.models.forEach(function(m){src+=p.res[m.k].src;});
  var mention=ser(up?rate*(.48+R()*.22):10+R()*14,rate,12,1),asks=ser(p.vol*(.7+R()*.2),p.vol,p.vol*.14,10),pages=ser(src*(.55+R()*.2),src,src*.16,1);
  var cite=p.hist.map(function(h){var v=h==='c'?p.cited+Math.round(R()*2-1):h==='r'?p.cited-1-Math.round(R()):0;return Math.max(h==='n'?0:1,Math.min(N,v||0));});
  var sov=p.hist.map(function(h){return Math.round(h==='c'?18+R()*14:h==='r'?9+R()*8:R()*5);}),read=p.hist.map(function(){return Math.round(src/14*(.6+R()*.8));});
  var w=[.5+R()*.08,.3+R()*.05],sh=p.mk.map(function(f,j){return j<2?w[j]:0;});sh[p.mk.length-1]=Math.max(.08,1-w[0]-(p.mk.length>2?w[1]:0));if(p.mk.length===2)sh[1]=1-w[0];
  // which assistants leaned on each source
  var used=p.srcs.map(function(s,j){return D.models.filter(function(m,k){return (j+k)%3!==1||p.res[m.k].v!=='n';}).slice(0,3+(j%3)).map(function(m){return m.k;});});
  var tot=0,wts=p.srcs.map(function(s,j){var v=p.srcs.length-j+1;tot+=v;return v;});
  return (p._pd={N:N,mon:mon,monL:monL,days:days,daysL:daysL,rate:rate,src:src,mention:mention,asks:asks,pages:pages,cite:cite,sov:sov,read:read,
    share:sh.map(function(x){return Math.round(x*1000)/10;}),used:used,pct:wts.map(function(v){return Math.round(v/tot*100);}),
    runs:p.hist.filter(function(h){return h!=='n';}).length,cav:p.hist.filter(function(h){return h==='r';}).length});}
function delta(a,unit){var nums=a.filter(function(v){return typeof v==='number';});if(nums.length<2)return '<em class=tt-pd-dl>No earlier data yet</em>';var x=nums[nums.length-1],y=nums[nums.length-2],v=unit==='pts'?Math.round(x-y):(y?Math.round((x-y)/y*100):0);
  return '<em class=tt-pd-dl data-up='+(v>=0)+'>'+(v>=0?'+':'−')+Math.abs(v)+(unit==='pts'?' pts':'%')+'</em>';}

// ---------- building blocks, shaped like the Shop analytics cards ----------
function head(ic,t,go,tool){return '<div class=tt-pd-ch><button type=button class=tt-pd-ttl'+(go?' data-go='+go:'')+'>'+ic+'<span role=heading aria-level=2>'+esc(t)+'</span>'+(go?'<span class=tt-pd-more>Details</span>':'')+'</button>'+(tool||'')+'</div>';}
// the card's period: the calendar and the pill both open the period menu (tt-explore-detail-range.js)
function tool(c){var R=window.ttPdRange;return '<span class=tt-pd-tb><button type=button class=tt-pd-cal data-rng='+c+' title="Date range" aria-label="Date range" aria-haspopup=menu>'+I.cal+'</button>'+
  '<button type=button class=tt-pd-rng data-rng='+c+' aria-haspopup=menu><span>'+esc(R?R.label(c):'')+'</span>'+I.chev+'</button></span>';}
// the Daily runs figures over the last n days
function runsK(X,p,n){if(p.observations){var keys=X.daysL.slice(-n),rows=p.observations.filter(function(r){return keys.indexOf(r.created_at.slice(0,10))>=0&&r.status==='ok'&&typeof r.mentions_brand==='boolean';}),count=rows.filter(function(r){return (r.citations||[]).some(function(c){return c.verified&&c.brand;});}).length;var share=X.sov.slice(-n).filter(function(v){return typeof v==='number';});return [{l:'Runs cited',v:rows.length?count+'<small>/'+rows.length+'</small>':'—',s:'',c:'var(--pd-c1)'},{l:'Share of voice',v:share.length?Math.round(share[share.length-1])+'%':'—',s:'',c:'var(--pd-c4)'},{l:'Cited pages / day',v:X.read.slice(-n).filter(Number.isFinite).at(-1)??'—',s:'',c:'var(--pd-c3)'}];}var h=p.hist.slice(-n),rd=X.read.slice(-n),sum=0;rd.forEach(function(v){sum+=v;});
  return [{l:'Runs cited',v:h.filter(function(x){return x!=='n';}).length+'<small>/'+n+'</small>',s:'<em class=tt-pd-dl>'+h.filter(function(x){return x==='r';}).length+' with a caveat</em>',c:'var(--pd-c1)'},
    {l:'Share of voice',v:X.sov[X.sov.length-1]+'%',s:'<em class=tt-pd-dl>today</em>',c:'var(--pd-c4)'},{l:'Pages / day',v:String(X.read[X.read.length-1]),s:'<em class=tt-pd-dl>avg '+Math.round(sum/n)+'</em>',c:'var(--pd-c3)'}];}
function kpis(card,list){return '<div class=tt-pd-kts role=tablist>'+list.map(function(k,i){return '<button type=button role=tab class=tt-pd-kt data-card='+card+' data-i='+i+' aria-selected='+(i?'false':'true')+' style="--c:'+k.c+'">'+
  '<span class=tt-pd-kt__l><i></i>'+esc(k.l)+'</span><span class=tt-pd-kt__v><b>'+k.v+'</b>'+(k.s||'')+'</span></button>';}).join('')+'</div>';}
function card(cls,inner){return '<section class="tt-pd-card '+(cls||'')+'">'+inner+'</section>';}

function overview(D,p,ctx){var X=derive(D,p),N=X.N;
  var vis=card('',head(I.vis,'AI visibility','answer',tool('vis'))+
    kpis('vis',[{l:'Mention rate',v:X.rate==null?'—':Math.round(X.rate*10)/10+'%',s:delta(X.mention,'pts'),c:'var(--pd-c1)'},{l:D.real?'Answers / day':'Asks / mo',v:k1(D.real?X.asks.at(-1):p.vol),s:delta(X.asks),c:'var(--pd-c2)'},{l:D.real?'Cited pages':'Pages read',v:D.real?(X.pages.at(-1)??'—'):X.src==null?'—':String(X.src),s:delta(X.pages),c:'var(--pd-c3)'}])+
    '<div class=tt-pd-chart data-chart=vis></div>'+
    '<div class=tt-pd-foot><span class=tt-pd-foot__l>Asked from</span>'+p.mk.map(function(f,i){return '<span class=tt-pd-pill title="'+f.toUpperCase()+' · '+X.share[i]+'%">'+flag(f)+'<span>'+X.share[i]+'%</span></span>';}).join('')+'</div>');
  var runs=card('',head(I.runs,'Daily runs','answer',tool('runs'))+
    kpis('runs',runsK(X,p,window.ttPdRange?ttPdRange.get('runs'):14))+
    '<div class=tt-pd-chart data-chart=runs></div>'+
    '<div class=tt-pd-foot><span class=tt-pd-foot__l>Cited by</span>'+D.models.map(function(m){var r=p.res[m.k];return '<button type=button class=tt-pd-pill data-k="'+m.k+'" title="'+esc(m.n+' · '+VERD[r.v])+'">'+mlogo(m.k,r.v==='n')+'<span'+(r.v==='n'?' class=tt-pd-mu':'')+'>'+(r.pos==null?'—':'#'+r.pos)+'</span></button>';}).join('')+'</div>');
  var seg='<div class=tt-pd-seg role=radiogroup aria-label=Assistant>'+D.models.map(function(m){return '<button type=button role=radio data-stand="'+m.k+'" aria-checked='+(m.k===ctx.mk)+' title="'+esc(m.n)+'">'+mlogo(m.k)+'</button>';}).join('')+'</div>';
  // each assistant's visibility on one chart (tt-pd-aivis.js) in place of the single-assistant standing
  var stand=window.ttPdAiVis?ttPdAiVis.card(D,p,card,head,I.stand):card('',head(I.stand,'Where you stand','answer',seg)+'<div data-stand-body>'+standBody(D,p,ctx.mk,ctx.logo)+'</div>');
  var pages=card('',head(I.link,'Pages AI leaned on','sources','<span class=tt-pd-hint>Share of the answer</span>')+srcList(D,p,X,7));
  return '<div class=tt-pd-grid>'+vis+runs+'</div><div class=tt-pd-grid>'+stand+pages+'</div>'+card('tt-pd-wide',head(I.bot,'Assistants',null,'<span class=tt-pd-hint>Last run · today</span>')+table(D,p,X));}

function standBody(D,p,mk,me){if(D.real){var rr=p.res[mk]||{v:'u'},m=D.models.find(function(x){return x.k===mk;});return '<div class="tt-pd-standing"><div class="tt-pd-standing-top">'+mlogo(mk,false)+'<div><b>'+esc(m?m.n:'Assistant')+'</b><span class="tt-pd-v" data-v="'+esc(rr.v)+'">'+esc(VERD[rr.v]||vlab(rr))+'</span></div>'+(rr.pos?'<strong aria-label="Rank '+esc(rr.pos)+'">#'+esc(rr.pos)+'</strong>':'')+'</div>'+(rr.evidence?'<blockquote>'+esc(rr.evidence)+'</blockquote>':'')+'</div>'; }var r=p.res[mk],A=D.answer(p,mk),m=D.models.filter(function(z){return z.k===mk;})[0],lead=p.rivals[0],top=p.srcs[0][1];
  var note=r.v==='c'?(r.pos===1?m.n+' recommends you first.':lead.n+' comes first in '+m.n+'. Pages on '+top+' weighed the most.'):
    r.v==='r'?m.n+' recommends you, with a line about the small number of independent reviews.':'You are not in '+m.n+'’s answer. '+lead.n+' is named first, mostly on the strength of '+top+'.';
  return '<p class=tt-pd-note><span class=tt-pd-v data-v='+r.v+'>'+vlab(r)+'</span>'+esc(note)+'</p><ol class=tt-pd-rk>'+A.list.map(function(x,i){var you=x.n===D.brand;
    return '<li'+(you?' data-me':'')+' style="--i:'+i+'"><span class=tt-pd-rk__n>'+(i+1)+'</span><span class=tt-pd-lg><img src="'+esc(logoOf(D,p,x.n,me))+'" alt=""></span><span class=tt-pd-rk__t>'+esc(x.n)+'</span>'+(you?'<em>You</em>':'')+'</li>';}).join('')+
    (r.v==='n'?'<li data-out style="--i:'+A.list.length+'"><span class=tt-pd-rk__n>–</span><span class=tt-pd-lg><img src="'+esc(me)+'" alt=""></span><span class=tt-pd-rk__t>'+esc(D.brand)+'</span><em>Not cited</em></li>':'')+'</ol>';}

// always sorted: the page AI leaned on most comes first
function srcList(D,p,X,max){var ord=p.srcs.map(function(s,i){return i;}).sort(function(a,b){return (X.pct[b]||0)-(X.pct[a]||0);});
  return '<ul class=tt-pd-sr>'+ord.slice(0,max||99).map(function(i){return [p.srcs[i],i];}).map(function(si,row){var s=si[0],i=si[1];return '<li style="--i:'+row+';--w:'+(X.pct[i]||0)+'%"><span class=tt-pd-lg><img src="'+srcLogo(s[0])+'" alt=""></span><a class=tt-pd-sr__t href="'+esc(s[2]||'https://'+s[1])+'" target=_blank rel=noopener>'+esc(s[1])+'</a>'+
  (max?'':'<span class=tt-pd-pile>'+X.used[i].map(function(k){return '<img src="/models/'+k+'.png" data-m="'+k+'" alt="">';}).join('')+'</span>')+'<i><b></b></i><em>'+(X.pct[i]==null?'—':X.pct[i]+'%')+'</em></li>';}).join('')+'</ul>';}

function table(D,p,X){var rows=D.models.map(function(m,j){var r=p.res[m.k],h=D.real?r.history.map(function(v){return v.v;}):p.hist.map(function(v,i){return (i+j)%5===0&&v!=='n'?'r':v;});
  return '<tr tabindex=0 data-k="'+m.k+'"><td><span class=tt-pd-ent>'+mlogo(m.k,r.v==='n')+'<b>'+esc(m.n)+'</b></span></td><td><span class=tt-pd-v data-v='+r.v+'>'+VERD[r.v]+'</span></td>'+
    '<td class=tt-pd-num>'+(r.pos?'#'+r.pos:'—')+'</td><td class=tt-pd-num>'+(r.src==null?'—':r.src)+'</td><td class=tt-pd-num>'+(r.secs==null?'—':r.secs+'s')+'</td>'+
    '<td><span class=tt-pd-runs>'+h.map(function(v,i){return '<i data-v='+v+' style="--i:'+i+'"></i>';}).join('')+'</span></td></tr>';}).join('');
  return '<div class=tt-pd-tw><table class=tt-pd-tbl><thead><tr><th>Assistant</th><th>Verdict</th><th class=tt-pd-num>Position</th><th class=tt-pd-num>Pages read</th><th class=tt-pd-num>Answer time</th><th>Recent runs</th></tr></thead><tbody>'+rows+'</tbody></table></div>';}

function sources(D,p){var X=derive(D,p);return card('tt-pd-wide',head(I.link,'Sources cited',null,'<span class=tt-pd-hint>'+(X.src==null?'Pages read unavailable':X.src+' pages read')+' · '+X.N+' sampled assistants</span>')+srcList(D,p,X));}

function rivals(D,p,me){if(D.real){return card('tt-pd-wide',head(I.users,'Competitors in these answers',null,'<span class=tt-pd-hint>'+p.rivals.length+' verified domains</span>')+'<ol class="tt-pd-rk tt-pd-rk--rv">'+p.rivals.map(function(c,i){var by=D.models.filter(function(m){return p.res[m.k].competitor===c.k;}).length;return '<li style="--i:'+i+'"><span class=tt-pd-rk__n>'+(i+1)+'</span><span class=tt-pd-lg><img src="'+esc(c.logo)+'" alt=""></span><span class=tt-pd-rv><b>'+esc(c.n)+'</b><span>'+esc(c.k)+'</span></span><span class=tt-pd-rv__k><b>'+by+'<small>/'+D.models.length+'</small></b><span>'+(by===1?'assistant names them':'assistants name them')+'</span></span></li>';}).join('')+'</ol>');}var X=derive(D,p),rows=p.rivals.map(function(c,i){var by=D.models.filter(function(m){var A=D.answer(p,m.k);return A.list.some(function(x){return x.n===c.n;});}).length,
    first=D.models.filter(function(m){return D.answer(p,m.k).list[0].n===c.n;}).length;
  return '<li style="--i:'+i+'"><span class=tt-pd-rk__n>'+(i+1)+'</span><span class=tt-pd-lg><img src="/brands/'+c.k+'.png" alt=""></span><span class=tt-pd-rv><b>'+esc(c.n)+'</b><span>'+esc(c.d.charAt(0).toUpperCase()+c.d.slice(1))+'.</span></span>'+
    '<span class=tt-pd-rv__k><b>'+by+'<small>/'+X.N+'</small></b><span>named by</span></span><span class=tt-pd-rv__k><b>'+first+'</b><span>named first</span></span></li>';}).join('');
  return card('tt-pd-wide',head(I.users,'Competitors in these answers',null,'<span class=tt-pd-hint>'+p.rivals.length+' brands</span>')+'<ol class="tt-pd-rk tt-pd-rk--rv">'+rows+'</ol>');}

window.ttPdViews={runsK:runsK,derive:derive,overview:overview,standBody:standBody,sources:sources,rivals:rivals,icons:I,vlab:vlab,mlogo:mlogo,k1:k1,VERD:VERD};
})();
