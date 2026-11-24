(function(){
// Defense · every section besides the erosion chart. Each one shows a different side of the same promise:
// the assistants as a live market, the omnipresence gauge, the positions under watch, the agents at work,
// what the others only measure, and what the next pack keeps.
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function k1(v){return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v);}
function sg(v,n){return (v>=0?'+':'−')+Math.abs(v).toFixed(n==null?1:n);}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var I={shield:S('<path d="M9 1.9l5.6 2.2v4.4c0 3.6-2.4 6.1-5.6 7.3-3.2-1.2-5.6-3.7-5.6-7.3V4.1z"/><path d="M6.4 9.1l1.8 1.8 3.4-3.6"/>'),candle:S('<path d="M5 2v3M5 12v4M13 4v2M13 13v3"/><rect x="3" y="5" width="4" height="7" rx="1"/><rect x="11" y="6" width="4" height="7" rx="1"/>'),
  gauge:S('<path d="M2.5 12.5a6.5 6.5 0 0 1 13 0"/><path d="M9 12.5l3-4.5"/>'),flag:S('<path d="M3.5 16V2.5M3.5 3h9l-1.8 3 1.8 3h-9"/>'),pulse:S('<path d="M1.5 9h3l2-5 3.5 10 2-5h4.5"/>'),
  term:S('<rect x="1.75" y="2.75" width="14.5" height="12.5" rx="2"/><path d="M5 7l2.2 2L5 11M9 11h4"/>'),crown:S('<path d="M2.5 6l3.5 3L9 3.5 12 9l3.5-3-1.5 8.5h-10z"/>'),
  ok:'<svg viewBox="0 0 16 16" width=14 height=14 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.5 8.5l3 3 6-7"/></svg>',
  no:'<svg viewBox="0 0 16 16" width=12 height=12 fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round aria-hidden=true><path d="M5 8h6"/></svg>',
  half:'<svg viewBox="0 0 16 16" width=14 height=14 aria-hidden=true><circle cx=8 cy=8 r=5 fill=none stroke=currentColor stroke-width=1.6 /><path d="M8 3a5 5 0 0 1 0 10z" fill=currentColor /></svg>'};
function G(){return window.ttDfGlyph;}
function av(a,sz){return '<span class=tt-df-av style="--ac:'+a.c+'"'+(sz?' data-sz='+sz:'')+'>'+G()[a.k]+'</span>';}
function ml(k){return '<span class=tt-df-ml><img src="/models/'+k+'.png" data-m="'+k+'" alt=""></span>';}
function head(ic,t,hint){return '<div class=tt-df-ch><span class=tt-df-ttl>'+ic+'<span role=heading aria-level=2>'+esc(t)+'</span></span>'+(hint||'')+'</div>';}
function ag(D,k){return D.agents.filter(function(a){return a.k===k;})[0];}

// ---------- the assistants as a market: a ticker, then one candle a day ----------
function ticker(D){var it=D.market.map(function(x){return '<span class=tt-df-tk__i>'+ml(x.m.k)+'<b>'+x.m.n+'</b><em>'+x.last.toFixed(1)+'</em><i data-up='+(x.chg>=0)+'>'+(x.chg>=0?'▲':'▼')+' '+sg(x.chg)+'</i></span>';}).join('');
  return '<div class=tt-df-tk aria-label="Your visibility on each assistant today"><span class=tt-df-tk__l><i></i>Live</span><div class=tt-df-tk__m><div class=tt-df-tk__t>'+it+it+'</div></div></div>';}
function candles(cs,w,h,big){var lo=Math.min.apply(0,cs.map(function(c){return c[2];})),hi=Math.max.apply(0,cs.map(function(c){return c[1];})),pad=(hi-lo)*.08||1;lo-=pad;hi+=pad;
  var n=cs.length,bw=w/n,y=function(v){return (1-(v-lo)/(hi-lo))*h;};
  return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio=none class=tt-df-cd aria-hidden=true>'+(big?[.25,.5,.75].map(function(f){return '<line x1=0 x2='+w+' y1='+(h*f)+' y2='+(h*f)+' class=tt-df-grid vector-effect=non-scaling-stroke />';}).join(''):'')+
    cs.map(function(c,i){var up=c[3]>=c[0],x=i*bw+bw/2,t=y(Math.max(c[0],c[3])),b=y(Math.min(c[0],c[3]));
      return '<g data-up='+up+' style="--i:'+i+'"><line x1='+x.toFixed(2)+' x2='+x.toFixed(2)+' y1='+y(c[1]).toFixed(2)+' y2='+y(c[2]).toFixed(2)+' vector-effect=non-scaling-stroke /><rect x='+(x-bw*.32).toFixed(2)+' y='+t.toFixed(2)+' width='+(bw*.64).toFixed(2)+' height='+Math.max(.8,b-t).toFixed(2)+' rx='+(big?1:.5)+' /></g>';}).join('')+'</svg>';}
function marketBig(D,i){var x=D.market[i],cs=x.cs,hi=Math.max.apply(0,cs.map(function(c){return c[1];})),lo=Math.min.apply(0,cs.map(function(c){return c[2];}));
  return '<div class=tt-df-mb__h>'+ml(x.m.k)+'<span><b>'+x.m.n+'</b><em>Your visibility index · 30 days</em></span><span class=tt-df-px><b>'+x.last.toFixed(1)+'</b><i data-up='+(x.chg>=0)+'>'+sg(x.chg)+' today</i></span></div>'+
    '<div class=tt-df-mb__c>'+candles(cs,300,150,1)+'<span class=tt-df-mb__y><em>'+hi.toFixed(0)+'</em><em>'+((hi+lo)/2).toFixed(0)+'</em><em>'+lo.toFixed(0)+'</em></span></div>'+
    '<div class=tt-df-mb__s><span><em>30 days</em><b data-up='+(x.chg30>=0)+'>'+sg(x.chg30)+' pts</b></span><span><em>Share of answers</em><b>'+x.share+'%</b></span><span><em>Asks / month</em><b>'+k1(x.asks)+'</b></span><span><em>30-day range</em><b>'+lo.toFixed(0)+'–'+hi.toFixed(0)+'</b></span></div>';}
function market(D){return '<section class="tt-df-card tt-df-mk2">'+head(I.candle,'Assistant market','<span class=tt-df-hint>Each assistant, traded like a stock: one candle a day</span>')+
  '<div class=tt-df-mkg><div class=tt-df-mb data-df-big>'+marketBig(D,0)+'</div><div class=tt-df-ml2 role=radiogroup aria-label=Assistant>'+D.market.map(function(x,i){
    return '<button type=button role=radio class=tt-df-mr data-df-m='+i+' aria-checked='+(i===0)+' style="--i:'+i+'">'+ml(x.m.k)+'<b>'+x.m.n+'</b>'+candles(x.cs.slice(-16),96,28)+'<span class=tt-df-px><b>'+x.last.toFixed(1)+'</b><i data-up='+(x.chg>=0)+'>'+sg(x.chg)+'</i></span></button>';}).join('')+'</div></div></section>';}

// ---------- the omnipresence gauge ----------
// three thick concentric rings, one per dimension, the index in the middle
function gauge(D){var v=D.omni,zone=v>=70?['ok','Omnipresent']:v>=40?['warn','Contested']:['bad','Exposed'];
  var rows=[['Assistants citing you',D.present,D.models.length,'var(--df-v)'],['Prompts you hold',D.heldAll,D.prompts,'var(--df-v2)'],['Markets covered',D.markets[0],D.markets[1],'var(--df-ok)']];
  var rings=rows.map(function(x,i){var r=70-i*17,C=2*Math.PI*r,f=Math.min(1,x[1]/x[2]);
    return '<circle cx=80 cy=80 r='+r+' class=tt-df-or__t /><circle cx=80 cy=80 r='+r+' class=tt-df-or__v style="--c:'+x[3]+';--C:'+C.toFixed(1)+';--o:'+(C*(1-f)).toFixed(1)+';--i:'+i+'" />';}).join('');
  return '<section class="tt-df-card tt-df-gc">'+head(I.gauge,'Omnipresence index','<span class=tt-df-chip data-up=true>'+sg(D.omniChg,0)+' this pack</span>')+
    '<div class=tt-df-or><div class=tt-df-or__g><svg viewBox="0 0 160 160" role=img aria-label="Omnipresence '+v+' out of 100">'+rings+'</svg>'+
      '<div class=tt-df-or__c><b>'+v+'</b><em>/100</em></div></div>'+
      '<div class=tt-df-or__l><span class=tt-df-or__z data-z='+zone[0]+'>'+zone[1]+'</span>'+rows.map(function(x,i){return '<div style="--i:'+i+';--c:'+x[3]+'"><i></i><span>'+x[0]+'</span><b>'+Math.round(x[1]/x[2]*100)+'%</b><em>'+x[1]+' of '+x[2]+'</em></div>';}).join('')+'</div></div></section>';}

// ---------- the positions under watch, and how fast each one slips ----------
var STL={secured:'Secured',attack:'Under attack',recovering:'Recovering',watch:'Under watch'};
var DO={writer:function(x){return 'Riposte in '+x.eta;},marketer:function(){return 'Echo live';},research:function(){return 'Watching';},strategy:function(){return 'Holding';}};
function positions(D,f){var L=D.pos.filter(function(x){return !f||f==='all'||x.st===f;}),mx=2.6,cnt=function(s){return D.pos.filter(function(x){return x.st===s;}).length;};
  var chips=[['all','All',D.pos.length],['attack','Under attack',cnt('attack')],['recovering','Recovering',cnt('recovering')],['secured','Secured',cnt('secured')]];
  return '<section class="tt-df-card tt-df-pc">'+head(I.flag,'Positions under watch','<div class=tt-df-seg role=radiogroup aria-label=Filter>'+chips.map(function(c){return '<button type=button role=radio data-df-f='+c[0]+' aria-checked='+((f||'all')===c[0])+'>'+c[1]+'<em>'+c[2]+'</em></button>';}).join('')+'</div>')+
    '<div class=tt-df-tw><table class=tt-df-tb><thead><tr><th>Prompt</th><th>Assistant</th><th class=tt-df-n>Position</th><th>Erosion speed</th><th>Pressure from</th><th>Status</th><th>Agent on it</th></tr></thead><tbody>'+
    L.map(function(x,i){var a=ag(D,x.a),w=Math.min(1,Math.abs(x.sp)/mx)*50;
      return '<tr style="--i:'+i+'" data-st='+x.st+'><td><span class=tt-df-pq data-tt-notr title="'+esc(x.p.t)+'">'+esc(x.p.t)+'</span><em>~'+k1(x.p.vol)+' asks / mo</em></td><td><span class=tt-df-ent>'+ml(x.m.k)+x.m.n+'</span></td>'+
        '<td class=tt-df-n><b class=tt-df-rk>#'+x.rank+'</b>'+(x.dl?'<i class=tt-df-dl data-up='+(x.dl>0)+'>'+(x.dl>0?'▲':'▼')+Math.abs(x.dl)+'</i>':'')+'</td>'+
        '<td><span class=tt-df-sp><i><u data-up='+(x.sp>=0)+' style="width:'+w.toFixed(1)+'%"></u></i><b data-up='+(x.sp>=0)+'>'+sg(x.sp)+'<em>/day</em></b></span></td>'+
        '<td><span class=tt-df-ent><span class=tt-df-rv>'+window.ttDfRvTile(x.rv)+'</span>'+x.rv.n+'<em>'+x.seen+' ago</em></span></td>'+
        '<td><span class=tt-df-st data-st='+x.st+'><i></i>'+STL[x.st]+'</span></td><td><span class=tt-df-ent>'+av(a,'s')+'<span><b>'+a.n+'</b><em>'+DO[x.a](x)+'</em></span></span></td></tr>';}).join('')+
    '</tbody></table></div></section>';}

// ---------- the agents at work, and their log ----------
var TASK={research:['Reading 412 fresh answers','Comparing rivals on Gemini','Scanning Perplexity sources','Watching G2 and Reddit'],strategy:['Ranking the next answers','Choosing Medium for this one','Spacing the week','Checking llms.txt'],
  writer:['Drafting the answer first','Rewriting for Claude','Citing two fresh sources','Tightening the title'],marketer:['Writing the LinkedIn echo','Picking the subreddit','Timing the X thread','Queuing 3 echoes']};
function agents(D){return '<section class="tt-df-card tt-df-ac">'+head(I.pulse,'Agents on duty','<span class=tt-df-hint><i class=tt-df-live></i>24 / 7</span>')+
  '<ol class=tt-df-al>'+D.agents.map(function(a,i){return '<li style="--i:'+i+';--ac:'+a.c+'">'+av(a)+'<span class=tt-df-al__t><b>'+a.n+'</b><em data-df-task='+a.k+'>'+TASK[a.k][0]+'</em></span>'+
    '<svg class=tt-df-hb viewBox="0 0 120 28" aria-hidden=true><path d="M0 14h30l5-9 6 18 5-14 4 5h70" /></svg><span class=tt-df-al__n><b>'+(58+i*21+D.pack.rips%9)+'</b><em>this week</em></span></li>';}).join('')+'</ol></section>';}
function logLine(D,x){var a=ag(D,x[0]);return '<li data-k='+x[1]+'><time>'+x[3]+'</time>'+av(a,'s')+'<span><b>'+a.n+'</b> '+x[2]+'</span></li>';}
function logPool(D){var o=[];D.pos.forEach(function(x,i){var r=x.rv.n,m=x.m.n,p='“'+esc(x.p.t)+'”';
  o.push(['research','sig','spotted <b>'+r+'</b> moving up on '+m+' for '+p],['strategy','plan','chose '+(i%2?'Medium':'your blog')+' and a '+(i%3?'comparison':'short answer')+' for '+p],
    ['writer','pub','published the riposte to '+p],['marketer','pub','echoed it on '+(i%2?'LinkedIn':'Reddit')+' and X'],['research','win','confirmed <b>+'+(2+i%5)+' pts</b> back on '+m]);});return o;}
function log(D){var pool=logPool(D),now=new Date(),t=function(k){var x=new Date(now.getTime()-k*7*60000);return x.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});};
  return '<section class="tt-df-card tt-df-lc">'+head(I.term,'Riposte log','<span class=tt-df-hint>What the team did, as it happened</span>')+
    '<ol class=tt-df-lg aria-live=polite>'+pool.slice(0,7).map(function(x,i){return logLine(D,x.concat(t(i)));}).join('')+'</ol></section>';}

// ---------- they measure, UseWok defends ----------
var CAP=[['Tracks your visibility in AI answers',[2,1,1,2,2,2]],['Explains why a position drops',[2,0,0,1,1,0]],['Writes the riposte for you',[2,0,0,0,0,0]],
  ['Publishes it on your blog, Medium, Substack',[2,0,0,0,0,0]],['Echoes it where assistants read',[2,0,0,0,0,0]],['Defends 24/7, without you',[2,0,0,0,0,0]],['Proves every action on the curve',[2,0,0,0,0,0]]];
function matrix(D){var cols=[{n:'UseWok',me:1}].concat(['semrush','ahrefs','profound','peec','scrunch'].map(function(k){return D.rivals.filter(function(r){return r.k===k;})[0];}));
  var cell=function(v){return '<span class=tt-df-cv data-v='+v+'>'+(v===2?I.ok:v===1?I.half:I.no)+'</span>';};
  return '<section class="tt-df-card tt-df-vs">'+head(I.crown,'They measure. UseWok defends.','<span class=tt-df-hint>The others are thermometers. UseWok is the doctor and the commando.</span>')+
    '<div class=tt-df-tw><table class=tt-df-mx><thead><tr><th></th>'+cols.map(function(c){return '<th'+(c.me?' data-me':'')+'><span class=tt-df-mxh>'+(c.me?'<span class=tt-df-rv data-me><img src="/logo.png" alt=""></span>':'<span class=tt-df-rv>'+window.ttDfRvTile(c)+'</span>')+'<b>'+esc(c.n)+'</b></span></th>';}).join('')+'</tr></thead><tbody>'+
    CAP.map(function(r,i){return '<tr style="--i:'+i+'"><td>'+r[0]+'</td>'+r[1].map(function(v,j){return '<td'+(j?'':' data-me')+'>'+cell(v)+'</td>';}).join('')+'</tr>';}).join('')+
    '<tr class=tt-df-mx__you><td>What you have to do</td><td data-me><b>Nothing</b></td>'+cols.slice(1).map(function(){return '<td><em>Read, write, publish, repeat</em></td>';}).join('')+'</tr></tbody></table></div>'+
    '<p class=tt-df-leg><span>'+cell(2)+'Built in</span><span>'+cell(1)+'Partly</span><span>'+cell(0)+'Not offered</span></p></section>';}

// ---------- what the next pack keeps ----------
function pack(D){var P=D.pack,C=2*Math.PI*40,f=P.left/P.days;
  return '<section class="tt-df-card tt-df-pk" id=tt-df-pack><div class=tt-df-pk__l><div class=tt-df-ring><svg viewBox="0 0 100 100" aria-hidden=true><circle cx=50 cy=50 r=40 class=tt-df-ring__b /><circle cx=50 cy=50 r=40 class=tt-df-ring__v style="--C:'+C.toFixed(1)+';--o:'+(C*(1-f)).toFixed(1)+'" /></svg><span><b>'+P.left+'</b><em>days left</em></span></div>'+
    '<div class=tt-df-pk__t><span class=tt-df-eyebrow>'+I.shield+esc(P.name)+'</span><h2>Your pack paid for every green point</h2><p>When it ends, the agents stop answering. The drops stay, and the curve falls with them.</p></div></div>'+
    '<div class=tt-df-pk__s>'+[[P.rips,'ripostes delivered'],['+'+P.prot+' pts','of visibility kept'],['~'+k1(P.asks),'monthly asks protected'],[P.held,'prompts held against rivals']].map(function(x,i){return '<div style="--i:'+i+'"><b>'+x[0]+'</b><em>'+x[1]+'</em></div>';}).join('')+'</div>'+
    '<div class=tt-df-pk__r><p class=tt-df-pk__h>If you stop, in 30 days</p><div class=tt-df-proj><span><em>Omnipresence</em><b>'+D.omni+'</b></span><i><u style="width:'+D.omni+'%"></u><u data-k=wo style="width:'+P.proj+'%"></u></i><span><em>Without the pack</em><b data-k=wo>'+P.proj+'</b></span></div>'+
    '<ol class=tt-df-lose>'+D.lose.map(function(x,i){return '<li style="--i:'+i+'"><span class=tt-df-rv>'+window.ttDfRvTile(x.rv)+'</span><span><b>'+x.rv.n+'</b> takes <span data-tt-notr>“'+esc(x.p.t)+'”</span><em>on '+x.m.n+'</em></span><time>~'+x.days+' days</time></li>';}).join('')+'</ol>'+
    '<div class=tt-df-pk__a><button type=button class=tt-df-cta data-df=renew>'+I.shield+'<span>Renew my pack</span></button><span>Your agents keep their watch without a gap.</span></div></div></section>';}

window.ttDfParts={ticker:ticker,market:market,marketBig:marketBig,gauge:gauge,positions:positions,agents:agents,log:log,logLine:logLine,logPool:logPool,matrix:matrix,pack:pack,head:head,icons:I,TASK:TASK,av:av};
})();
