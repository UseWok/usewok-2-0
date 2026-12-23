(function(){
// Explorer · Strengths, laid out like the Shop analytics "TikTok" page: Historic (three KPI lines), Balance and Trait ranking,
// then the Winners gallery of traits. Its own pieces only: nothing here is shared with the other tabs.
var d=document,ST=null,gid=0;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function k1(v){return v>=1e3?(Math.round(v/100)/10+'K').replace('.0K','K'):String(v);}
function SV(p,w){return '<svg viewBox="0 0 18 18" width='+(w||14)+' height='+(w||14)+' fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={hist:SV('<path d="M2.75 15.25h12.5"/><path d="M3 11.5l3.5-4 3 2.5 5.5-6"/>'),donut:SV('<circle cx="9" cy="9" r="6.25"/><circle cx="9" cy="9" r="2.75"/><path d="M9 2.75v3.5"/>'),
  list:SV('<path d="M3 4.75h12M3 9h8.5M3 13.25h5"/>'),trophy:SV('<path d="M5.25 2.75h7.5v4a3.75 3.75 0 0 1-7.5 0z"/><path d="M5.25 4.25h-2a2 2 0 0 0 2 2.75M12.75 4.25h2a2 2 0 0 1-2 2.75M9 10.5v2.75M6.25 15.25h5.5"/>'),
  ok:SV('<path d="M4 9.5l3 3 7-7.5"/>',12),warn:SV('<path d="M9 6.5v3.25M9 12.4v.1"/><path d="M7.7 2.9 1.9 13a1.5 1.5 0 0 0 1.3 2.25h11.6A1.5 1.5 0 0 0 16.1 13L10.3 2.9a1.5 1.5 0 0 0-2.6 0z"/>',12),
  clock:SV('<circle cx="9" cy="9" r="6.25"/><path d="M9 5.5V9l2.25 1.5"/>',12),up:SV('<path d="M5.5 8.5V15M5.5 8.5l3-5.75a1.75 1.75 0 0 1 1.75 1.75v2.75h3.6a1.5 1.5 0 0 1 1.5 1.75l-.9 5a1.5 1.5 0 0 1-1.5 1.25H5.5M5.5 8.5H3.25v6.5H5.5"/>',12),
  bot:SV('<rect x="3" y="5.5" width="12" height="9" rx="2.5"/><path d="M9 2.5v3M6.75 10h.01M11.25 10h.01"/>',12),chat:SV('<path d="M15.25 8.6a6 6 0 0 1-8.9 5.3L2.75 15l1.1-3.4A6 6 0 1 1 15.25 8.6z"/>',12),
  copy:SV('<rect x="6.25" y="6.25" width="9" height="9" rx="2"/><path d="M11.75 3.5a1.5 1.5 0 0 0-1.5-.75h-5.5a2 2 0 0 0-2 2v5.5a1.5 1.5 0 0 0 .75 1.5"/>'),
  prev:SV('<path d="M11 4 6 9l5 5"/>'),next:SV('<path d="M7 4l5 5-5 5"/>'),bulb:SV('<path d="M6.75 13.25h4.5M7.5 15.75h3M9 2.25a4.75 4.75 0 0 0-2.75 8.6c.4.3.5.6.5 1.15v.25h4.5V12c0-.55.1-.85.5-1.15A4.75 4.75 0 0 0 9 2.25z"/>',12)};
var COL={s:'var(--sg-1)',w:'var(--sg-4)',a:'var(--sg-3)'};
function mName(D,k){var m=D.models.filter(function(x){return x.k===k;})[0];return m?m.n:k;}
function logo(){return (window.ttWS&&ttWS.cur&&ttWS.cur()||{}).logo||'/logo.png';}
function panel(t,ic,right,body,cls){return '<section class="tt-sg-p'+(cls?' '+cls:'')+'"><div class=tt-sg-ph><span class=tt-sg-pt>'+ic+'<h2>'+esc(t)+'</h2></span>'+(right||'')+'</div>'+body+'</section>';}
function fd(dt,y){return dt.toLocaleDateString('en-US',y?{month:'short',day:'numeric',year:'numeric'}:{month:'short',day:'numeric'});}

// stored answers: every sentence an assistant wrote about you for this prompt, graded by its tone.
// Warm sentences are strengths, cautious ones weaknesses; the same sentence said again is counted once more.
var FIX={s:'Keep this point visible on your own pages and in the sources assistants read: they repeat it.',w:'Answer this doubt on your site and in a source assistants cite, so they stop repeating it.'};
function realData(D,p){var obs=((p&&p.observations)||[]).filter(function(r){return r.status==='ok'&&r.mentions_brand===true&&r.sentiment_evidence&&typeof r.sentiment==='number';});
  if(!obs.length)return null;
  var RX={chatgpt:/gpt|openai|o\d/i,gemini:/gemini/i,claude:/claude|anthropic/i,perplexity:/sonar|perplexity/i,grok:/grok|xai/i,copilot:/copilot/i,google:/google|ai.?mode/i,deepseek:/deepseek/i};
  var mk=function(r){var m=D.models.filter(function(x){return p.res[x.k]&&p.res[x.k].model===r.model;})[0]||D.models.filter(function(x){return RX[x.k]&&RX[x.k].test(r.model||'');})[0];return m?m.k:null;};
  var cut=function(t){t=String(t);return t.length>64?t.slice(0,63).replace(/\s+\S*$/,'')+'…':t;};
  var G={},now=new Date(),day=function(t){var x=new Date(t);return new Date(x.getFullYear(),x.getMonth(),x.getDate());};
  obs.forEach(function(r){var key=r.sentiment_evidence.toLowerCase().replace(/\s+/g,' ').trim(),g=G[key]||(G[key]={t:r.sentiment_evidence,k:r.sentiment>=60?'s':'w',ms:[],n:0,first:r.created_at||r.observed_at});
    g.n++;var k=mk(r);if(k&&g.ms.indexOf(k)<0)g.ms.push(k);var at=r.created_at||r.observed_at;if(at&&at<g.first)g.first=at;});
  var traits=Object.keys(G).map(function(key){var g=G[key];return {t:cut(g.t),k:g.k,ms:g.ms.length?g.ms:[D.models[0].k],f:Math.round(g.n/obs.length*100),q:g.t,fix:FIX[g.k],n:g.n,
    since:Math.max(0,Math.round((now-day(g.first))/864e5))};});
  // one point per day, from the first measured answer to today (two weeks at least)
  var t0=day(obs.reduce(function(a,r){var at=r.created_at||r.observed_at||'';return at&&at<a?at:a;},now.toISOString())),N=Math.max(14,Math.round((day(now)-t0)/864e5)+1),dates=[],s=[],w=[],a=[];
  for(var i=0;i<N;i++){var dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(N-1-i)),k0=+dt,k1d=k0+864e5,inDay=obs.filter(function(r){var x=+new Date(r.created_at||r.observed_at);return x>=k0&&x<k1d;});
    dates.push(dt);s.push(inDay.filter(function(r){return r.sentiment>=60;}).length);w.push(inDay.filter(function(r){return r.sentiment<60;}).length);
    a.push(inDay.length?Math.round(inDay.filter(function(r){return r.sentiment>=60;}).length/inDay.length*100):(a.length?a[a.length-1]:0));}
  return {D:D,real:true,dates:dates,ser:{s:s,w:w,a:a},sel:'s',traits:traits,tab:'agree',all:false,total:obs.length};}
function data(D,p){if(D.real)return realData(D,p);var R=rng(hash('sg|'+D.brand)),T=D.traits,N=180,t=new Date(),S=T.filter(function(x){return x.k==='s';}),Wk=T.filter(function(x){return x.k==='w';}),av=function(a){return a.length?a.reduce(function(s,x){return s+x.f;},0)/a.length:0;};
  var dates=[],s=[],w=[],a=[];for(var i=0;i<N;i++){dates.push(new Date(t.getFullYear(),t.getMonth(),t.getDate()-(N-1-i)));
    s.push(Math.round(14+i*.06+Math.sin(i/9)*3+R()*6));w.push(Math.max(2,Math.round(10-i*.02+Math.cos(i/11)*2+R()*4)));a.push(Math.round((av(S)-6+i*.035+(R()-.5)*5)*10)/10);}
  var traits=T.map(function(x,j){return {t:x.t,k:x.k,ms:x.ms,f:x.f,q:x.q,fix:x.fix,n:Math.round(x.f*(2.2+R()*1.6)),since:Math.round(7+R()*120)};});
  return {D:D,dates:dates,ser:{s:s,w:w,a:a},sel:'s',traits:traits,tab:'agree',all:false};}

// Historic: the chosen KPI drawn strong with its area, the other two faint behind it
var TABS=[['s','Strength mentions'],['w','Weakness mentions'],['a','Agreement']];
function sum(L,a,b){var s=0;for(var i=a;i<b;i++)s+=L[i];return s;}
function kpi(S,k){var L=S.ser[k],n=L.length;if(k==='a'){var v=L[n-1],p=L[Math.max(0,n-31)],c=p?Math.round((v-p)/p*1000)/10:0;return [Math.round(v)+'%',c];}
  var w=Math.min(30,Math.floor(n/2)),cur=sum(L,n-w,n),pr=sum(L,Math.max(0,n-2*w),n-w);return [k1(cur),pr?Math.round((cur-pr)/pr*1000)/10:(cur?100:0)];}
function chart(S){var k=S.sel,N=S.dates.length,id='sg'+(++gid),h='',lines='';
  function pts(L){var lo=Math.min.apply(0,L),hi=Math.max.apply(0,L),r=hi-lo||1;return L.map(function(v,i){return [(i/(N-1)).toFixed(5),(.06+(1-(v-lo)/r)*.88).toFixed(5)];});}
  TABS.forEach(function(t){if(t[0]===k)return;lines+='<path class=tt-sg-fl d="M'+pts(S.ser[t[0]]).join(' L')+'" vector-effect=non-scaling-stroke></path>';});
  var P=pts(S.ser[k]),L=S.ser[k],lo=Math.min.apply(0,L),hi=Math.max.apply(0,L);
  lines+='<path fill="url(#'+id+')" d="M0,1 L'+P.join(' L')+' L1,1Z"></path><path class=tt-sg-ln d="M'+P.join(' L')+'" vector-effect=non-scaling-stroke></path>';
  for(var g=0;g<5;g++){var f=g/4,v=lo+(hi-lo)*(1-((.06+(1-f)*.88)-.06)/.88);h+='<div class=tt-sg-gl style="top:'+((.06+(1-f)*.88)*100).toFixed(2)+'%"><span>'+(k==='a'?Math.round(v)+'%':Math.round(v))+'</span><i></i></div>';}
  var xl='',few=N<62;S.dates.forEach(function(dt,i){if(few?(i%Math.max(1,Math.round(N/5))===0):dt.getDate()===1)xl+=few?'<span style="left:'+(i/(N-1)*100).toFixed(2)+'%">'+fd(dt)+'</span>':'<span style="left:'+(i/(N-1)*100).toFixed(2)+'%">'+dt.toLocaleDateString('en-US',{month:'short'})+'</span>';});
  return '<div class=tt-sg-cb style="--c:'+COL[k]+'"><div class=tt-sg-pl><div class=tt-sg-gr>'+h+'</div><div class=tt-sg-a><svg viewBox="0 0 1 1" preserveAspectRatio=none aria-hidden=true><defs><linearGradient id='+id+' x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="'+COL[k]+'" stop-opacity=.22></stop><stop offset=1 stop-color="'+COL[k]+'" stop-opacity=0></stop></linearGradient></defs>'+lines+'</svg><span class=tt-sg-xh></span><span class=tt-sg-hd></span></div></div><div class=tt-sg-x>'+xl+'</div><div class=tt-sg-tip role=tooltip></div></div>';}
function hist(S){return panel('Historic',IC.hist,'','<div class=tt-sg-hb><div class=tt-sg-tabs role=group aria-label="Metric">'+TABS.map(function(t){var v=kpi(S,t[0]),good=t[0]==='w'?v[1]<=0:v[1]>=0;
    return '<button type=button class=tt-sg-tab data-sg-s='+t[0]+' aria-pressed='+(S.sel===t[0])+' style="--c:'+COL[t[0]]+'"><span class=tt-sg-tab__l><i></i>'+t[1]+'</span><span class=tt-sg-tab__v><b>'+v[0]+'</b><small data-up='+good+'>'+(v[1]>=0?'+':'−')+Math.abs(v[1])+'%</small></span></button>';}).join('')+'</div><div data-sg-ch>'+chart(S)+'</div></div>','tt-sg-hist');}

// Balance donut and the ranking list
function pol(r,a){return [70+r*Math.cos(a),70+r*Math.sin(a)];}
function f2(p){return p[0].toFixed(2)+','+p[1].toFixed(2);}
function sector(a0,a1,R,r,c){var da=a1-a0;c=Math.max(.01,Math.min(c,(R-r)/2,da*r/2*.9));var to=Math.asin(c/(R-c)),ti=Math.asin(c/(r+c)),ro=Math.sqrt((R-c)*(R-c)-c*c),ri=Math.sqrt((r+c)*(r+c)-c*c);
  return 'M'+f2(pol(ro,a0))+'A'+c+','+c+' 0 0 1 '+f2(pol(R,a0+to))+'A'+R+','+R+' 0 '+(da-2*to>Math.PI?1:0)+' 1 '+f2(pol(R,a1-to))+'A'+c+','+c+' 0 0 1 '+f2(pol(ro,a1))+
    'L'+f2(pol(ri,a1))+'A'+c+','+c+' 0 0 1 '+f2(pol(r,a1-ti))+'A'+r+','+r+' 0 '+(da-2*ti>Math.PI?1:0)+' 0 '+f2(pol(r,a0+ti))+'A'+c+','+c+' 0 0 1 '+f2(pol(ri,a0))+'Z';}
function balance(S){var s=0,w=0;S.traits.forEach(function(x){if(x.k==='s')s+=x.n;else w+=x.n;});var tot=s+w||1,I=[['Strengths',s,COL.s],['Weaknesses',w,COL.w]],a=0,g='';
  I.forEach(function(x,i){var da=x[1]/tot*Math.PI*2;g+='<path class=tt-sg-sl data-i='+i+' fill="'+x[2]+'" d="'+sector(a+.028,a+da-.028,65,47,4)+'"></path>';a+=da;});
  return panel('Balance',IC.donut,'','<div class=tt-sg-dn><div class=tt-sg-dn__c><svg viewBox="0 0 140 140" aria-hidden=true>'+g+'</svg><span><b>'+k1(tot)+'</b><small>Mentions</small></span></div><ul class=tt-sg-lg>'+
    I.map(function(x,i){return '<li><button type=button data-i='+i+'><i style="background:'+x[2]+'"></i><span>'+x[0]+'</span><em>'+Math.round(x[1]/tot*100)+'%</em></button></li>';}).join('')+'</ul></div>');}
function ranking(S){var L=S.traits.slice().sort(function(a,b){return b.n-a.n;}),mx=(L[0]&&L[0].n)||1,tot=L.reduce(function(s,x){return s+x.n;},0)||1;
  return panel('Trait ranking',IC.list,'','<div class=tt-sg-rk>'+L.map(function(x,i){return '<div class=tt-sg-rk__r style="--i:'+i+'" title="'+esc(x.t)+': '+x.f+'% of assistants agree"><span class=tt-sg-rk__f style="width:'+(x.n/mx*100).toFixed(1)+'%"></span><span class=tt-sg-rk__n data-k='+x.k+'>'+(x.k==='s'?IC.ok:IC.warn)+'<span>'+esc(x.t)+'</span></span><span class=tt-sg-rk__v>'+x.n+' · '+Math.round(x.n/tot*100)+'%</span></div>';}).join('')+'</div>');}

// Winners: one card per trait, ranked by the chosen tab
var WT=[['agree','Most agreed'],['reach','Most assistants'],['weak','Weak spots']];
function medal(r){var c=r===1?['#f5c542','#c8961e']:r===2?['#d4d4d8','#a1a1aa']:r===3?['#e0a372','#b06d3c']:null;
  return c?'<span class=tt-sg-md aria-label="Rank '+r+'"><svg viewBox="0 0 20 22" width=18 height=20 aria-hidden=true><path d="M5 1h4l2 6H7zM15 1h-4L9 7h4z" fill="'+c[1]+'"/><circle cx="10" cy="14" r="7" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="1.2"/><text x="10" y="17.4" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">'+r+'</text></svg></span>':'<span class=tt-sg-md data-n>'+r+'</span>';}
function hl(D,q){return esc(q).split(esc(D.brand)).join('<mark>'+esc(D.brand)+'</mark>');}
function card(S,x,r){var D=S.D,t=new Date(),since=new Date(t.getFullYear(),t.getMonth(),t.getDate()-x.since),age=x.since>=60?Math.round(x.since/30)+'mo':x.since>=14?Math.round(x.since/7)+'w':x.since+'d';
  return '<div class=tt-sg-gi><article class=tt-sg-cd style="--i:'+r+'"><div class=tt-sg-cd__h>'+medal(r)+'<span class=tt-sg-bd data-k='+x.k+'>'+(x.k==='s'?'Strength':'Weakness')+'</span><span class=tt-sg-ch>'+IC.clock+'<b>'+age+'</b><span>· '+fd(since,1)+'</span></span></div>'+
    '<div class=tt-sg-kp><span title="Assistants that agree">'+IC.up+'<b>'+x.f+'%</b></span><span title="Assistants">'+IC.bot+'<b>'+x.ms.length+'</b></span><span title="Mentions, 90 days">'+IC.chat+'<b>'+k1(x.n)+'</b></span></div>'+
    '<section class=tt-sg-pv><div class=tt-sg-an><div class=tt-sg-an__h><span class=tt-sg-pile>'+x.ms.slice(0,4).map(function(m){return '<img src="/models/'+m+'.png" alt="">';}).join('')+'</span><small>'+esc(mName(D,x.ms[0]))+(x.ms.length>1?' and '+(x.ms.length-1)+' more':'')+'</small></div>'+
      '<p data-tt-notr>“'+hl(D,x.q)+'”</p></div><p class=tt-sg-fx>'+IC.bulb+'<span>'+esc(x.fix)+'</span></p></section>'+
    '<footer class=tt-sg-cd__f><span class=tt-sg-who><img src="'+esc(logo())+'" alt=""><span><b>'+esc(x.t)+'</b><small>'+x.ms.length+' assistants<i></i>'+x.f+'% agree<i></i>'+k1(x.n)+' mentions</small></span></span>'+
      '<button type=button class=tt-sg-ib data-sg=copy data-q="'+esc(x.q)+'" aria-label="Copy the quote" title="Copy the quote">'+IC.copy+'</button></footer></article></div>';}
function list(S){var L=S.traits.slice();if(S.tab==='weak')L=L.filter(function(x){return x.k==='w';}).sort(function(a,b){return b.n-a.n;});
  else if(S.tab==='reach')L.sort(function(a,b){return b.ms.length-a.ms.length||b.f-a.f;});else L.sort(function(a,b){return b.f-a.f;});return L;}
function gallery(S){return '<div class="tt-sg-gal'+(S.all?' tt-sg-gal--all':'')+'">'+list(S).map(function(x,i){return card(S,x,i+1);}).join('')+'</div>';}
function winners(S){return '<section class="tt-sg-p tt-sg-win"><div class=tt-sg-ph><div class=tt-sg-et role=group aria-label=Ranking>'+WT.map(function(t){return '<button type=button data-sg-t='+t[0]+' aria-pressed='+(S.tab===t[0])+'>'+t[1]+'</button>';}).join('')+'</div>'+
  '<div class=tt-sg-nav><button type=button class=tt-sg-sm data-sg=more>'+(S.all?'See less':'See more')+'</button><button type=button class=tt-sg-ib data-sg=prev aria-label="Previous traits">'+IC.prev+'</button><button type=button class=tt-sg-ib data-sg=next aria-label="Next traits">'+IC.next+'</button></div></div><div data-sg-gal>'+gallery(S)+'</div></section>';}

function empty(){return '<div class=tt-sg><section class="tt-sg-p tt-sg-empty"><span class=tt-sg-empty__i>'+IC.trophy+'</span><b>No strength or weakness measured yet</b>'+
  '<p>As soon as an assistant describes you in its answer to this prompt, each sentence is graded here as a strength or a weakness, with the assistants that say it.</p></section></div>';}
function traits(D,p){ensure();ST=data(D,p);if(!ST||!ST.traits.length){ST=null;return empty();}
  // where this prompt is untapped or weak, assistant by assistant (tt-ex-engines.js)
  return '<div class=tt-sg><div class=tt-sg-r1>'+hist(ST)+'<div class=tt-sg-col>'+balance(ST)+ranking(ST)+'</div></div>'+(window.ttPdEngines?ttPdEngines(D,p):'')+winners(ST)+'</div>';}

d.addEventListener('click',function(e){var b,R=e.target.closest&&e.target.closest('.tt-sg');if(!R||!ST)return;
  if((b=e.target.closest('[data-sg-s]'))){ST.sel=b.getAttribute('data-sg-s');[].forEach.call(R.querySelectorAll('[data-sg-s]'),function(x){x.setAttribute('aria-pressed',x===b);});R.querySelector('[data-sg-ch]').innerHTML=chart(ST);return;}
  if((b=e.target.closest('[data-sg-t]'))){ST.tab=b.getAttribute('data-sg-t');[].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x===b);});R.querySelector('[data-sg-gal]').innerHTML=gallery(ST);return;}
  if((b=e.target.closest('[data-sg=more]'))){ST.all=!ST.all;b.textContent=ST.all?'See less':'See more';R.querySelector('[data-sg-gal]').innerHTML=gallery(ST);return;}
  if((b=e.target.closest('[data-sg=prev],[data-sg=next]'))){var g=R.querySelector('.tt-sg-gal'),it=g.firstElementChild;if(ST.all){ST.all=false;R.querySelector('[data-sg=more]').textContent='See more';R.querySelector('[data-sg-gal]').innerHTML=gallery(ST);g=R.querySelector('.tt-sg-gal');it=g.firstElementChild;}
    g.scrollBy({left:(b.getAttribute('data-sg')==='next'?1:-1)*((it?it.offsetWidth:280)+16),behavior:'smooth'});return;}
  if((b=e.target.closest('[data-sg=copy]'))){var q=b.getAttribute('data-q');(navigator.clipboard?navigator.clipboard.writeText(q):Promise.reject()).catch(function(){}).then(function(){window.ttSP&&ttSP.toast?ttSP.toast('Quote copied'):0;});}});
d.addEventListener('pointermove',function(e){var cb=e.target.closest&&e.target.closest('.tt-sg-cb');[].forEach.call(d.querySelectorAll('.tt-sg-cb[data-hov]'),function(x){if(x!==cb)x.removeAttribute('data-hov');});if(!cb||!ST)return;
  var A=cb.querySelector('.tt-sg-a'),r=A.getBoundingClientRect(),x=e.clientX-r.left;if(x<0||x>r.width){cb.removeAttribute('data-hov');return;}
  var N=ST.dates.length,i=Math.round(x/r.width*(N-1)),L=ST.ser[ST.sel],lo=Math.min.apply(0,L),hi=Math.max.apply(0,L),fy=.06+(1-(L[i]-lo)/(hi-lo||1))*.88,fx=i/(N-1);
  cb.style.setProperty('--hx',(fx*100).toFixed(2)+'%');cb.querySelector('.tt-sg-hd').style.top=(fy*100).toFixed(2)+'%';cb.setAttribute('data-hov','');
  var tip=cb.querySelector('.tt-sg-tip'),lab=TABS.filter(function(t){return t[0]===ST.sel;})[0][1];tip.innerHTML='<b>'+fd(ST.dates[i],1)+'</b><span><i></i>'+lab+'<em>'+(ST.sel==='a'?L[i]+'%':L[i])+'</em></span>';
  var c=cb.getBoundingClientRect(),px=r.left-c.left+fx*r.width,tw=tip.offsetWidth;var lx=px-tw-12;if(lx<0)lx=px+12;if(lx+tw>c.width)lx=Math.max(0,px-tw-12);
  tip.style.left=lx+'px';tip.style.top=Math.max(0,r.bottom-c.top-tip.offsetHeight-4)+'px';});
d.addEventListener('pointerover',function(e){var t=e.target.closest&&e.target,dn=t&&t.closest('.tt-sg-dn'),li=t&&t.closest('.tt-sg-lg button[data-i],.tt-sg-sl');
  [].forEach.call(d.querySelectorAll('.tt-sg-dn[data-f]'),function(x){if(x!==dn||!li)pick(x,x.getAttribute('data-pin'));});
  if(dn&&li)pick(dn,li.getAttribute('data-i'));});
// the slice under the pointer, or the one clicked, stands out: the others fade, it grows a little
function pick(dn,i){dn.toggleAttribute('data-f',i!=null);[].forEach.call(dn.querySelectorAll('[data-i]'),function(x){x.toggleAttribute('data-on',i!=null&&x.getAttribute('data-i')===i);});}
d.addEventListener('click',function(e){var li=e.target.closest&&e.target.closest('.tt-sg-lg button[data-i],.tt-sg-sl');
  [].forEach.call(d.querySelectorAll('.tt-sg-dn[data-pin]'),function(x){if(!li||!x.contains(li)){x.removeAttribute('data-pin');pick(x,null);}});if(!li)return;
  var dn=li.closest('.tt-sg-dn'),i=li.getAttribute('data-i');if(dn.getAttribute('data-pin')===i){dn.removeAttribute('data-pin');}else{dn.setAttribute('data-pin',i);pick(dn,i);}});

var loaded=false;function ensure(){if(loaded)return;loaded=true;fetch('/tt-ex-strengths.css?v=3',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);});}
ensure();
(function hook(){if(window.ttPdMore){ttPdMore.traits=traits;return;}setTimeout(hook,50);})();
})();
