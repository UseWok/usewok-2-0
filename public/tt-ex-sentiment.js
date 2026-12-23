(function(){
// Explorer · Sentiment, laid out like the Shop analytics "Emails" page: Historic (weekly bars), Tone mix, Tone by assistant,
// then Praise mix and Reservations. Its own pieces only: nothing here is shared with the other tabs.
var d=document,ST=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function nice(v){if(v<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p;}
function k1(v){return v>=1e3?(Math.round(v/100)/10+'K').replace('.0K','K'):String(v);}
function SV(p){return '<svg viewBox="0 0 18 18" width=14 height=14 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={hist:SV('<path d="M2.75 15.25h12.5"/><path d="M5 12.25v-3.5M9 12.25v-7.5M13 12.25v-5"/>'),donut:SV('<circle cx="9" cy="9" r="6.25"/><circle cx="9" cy="9" r="2.75"/><path d="M9 2.75v3.5"/>'),
  bars:SV('<path d="M3.75 15.25v-5M7.25 15.25V4.75M10.75 15.25v-7M14.25 15.25V7.5"/>'),cal:SV('<path d="M5.75 3.25v-2M12.25 3.25v-2"/><rect x="2.25" y="3.25" width="13.5" height="12.5" rx="2"/><path d="M2.25 6.75h13.5"/>'),
  chev:'<svg viewBox="0 0 12 12" width=14 height=14 fill=currentColor aria-hidden=true class=tt-sn-chv><path d="M6 9.25a.75.75 0 0 1-.53-.22L1.22 4.78a.75.75 0 0 1 1.06-1.06L6 7.44l3.72-3.72a.75.75 0 1 1 1.06 1.06L6.53 9.03a.75.75 0 0 1-.53.22z"/></svg>'};
var COL=['var(--sn-1)','var(--sn-2)','var(--sn-3)','var(--sn-4)','var(--sn-5)','var(--sn-o)'];
function mName(D,k){var m=D.models.filter(function(x){return x.k===k;})[0];return m?m.n:k;}
function panel(t,ic,right,body,cls){return '<section class="tt-sn-p'+(cls?' '+cls:'')+'"><div class=tt-sn-ph><span class=tt-sn-pt>'+ic+'<h2>'+esc(t)+'</h2></span>'+(right||'')+'</div>'+body+'</section>';}
function wl(w){var o={month:'short',day:'numeric'},A=w.a.toLocaleDateString('en-US',o);if(+w.a===+w.b)return w.a.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});var B=w.a.getMonth()===w.b.getMonth()?w.b.getDate():w.b.toLocaleDateString('en-US',o);return A+' – '+B+', '+w.b.getFullYear();}

// the weeks (or, with stored answers, the scan days) inside the picked period
function win(S){if(!S.real)return S.W.slice(-S.range);var from=Date.now()-S.range*7*864e5,o=S.W.filter(function(w){return +w.a>=from;});return o.length?o:S.W.slice(-1);}
function short(t,n){t=String(t||'');return t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,'')+'…':t;}
// stored answers only: daily tone, answers measured per assistant, and the words they really use
function realData(D){var L=D.sentiment,cnt=L.reduce(function(s,x){return s+(x.count||0);},0)||1,share=function(k){return Math.round(L.reduce(function(s,x){return s+x[k]*(x.count||0);},0)/cnt);};
  var pos=share('pos'),neu=share('neu'),W=(D.sentimentDaily||[]).map(function(x){var a=new Date(x.date+'T12:00:00');return {a:a,b:a,pos:x.pos,n:x.n};});
  var words={};L.forEach(function(s){(s.wordCounts||[]).forEach(function(w){words[w.w]=(words[w.w]||0)+w.n;});});
  return {D:D,L:L,real:true,pos:pos,neu:neu,res:Math.max(0,100-pos-neu),W:W.length?W:[{a:new Date(),b:new Date(),pos:pos,n:0}],words:words,metric:'pos',range:26,per:'All',allRes:false,total:cnt};}
function data(D){if(D.real)return realData(D);var L=D.sentiment,n=L.length,R=rng(hash('sn|'+D.brand)),av=function(k){return Math.round(L.reduce(function(a,s){return a+s[k];},0)/n);};
  var pos=av('pos'),neu=av('neu'),res=Math.max(0,100-pos-neu),t=new Date(),mon=new Date(t.getFullYear(),t.getMonth(),t.getDate()-((t.getDay()+6)%7)),W=[];
  for(var i=25;i>=0;i--){var a=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()-i*7),b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+6);
    W.push({a:a,b:b,pos:Math.max(40,Math.min(98,Math.round(pos-i*.22+(R()-.5)*9))),n:Math.round(34+R()*26+(25-i)*.6)});}
  var words={};L.forEach(function(s){s.words.forEach(function(w,j){words[w]=(words[w]||0)+(s.words.length-j)*Math.round(3+R()*4);});});
  return {D:D,L:L,pos:pos,neu:neu,res:res,W:W,words:words,metric:'pos',range:26,per:'6M',allRes:false};}

// Historic: the weekly bars under the two KPI tabs
function band(S){var W=win(S),m=S.metric,n=W.length,v=W.map(function(w){return m==='pos'?w.pos:w.n;}),max=m==='pos'?100:nice(Math.max.apply(0,v)/4)*4,h='',k,pm=-1;
  for(k=0;k<=4;k++)h+='<div class=tt-sn-gl style="top:'+(100-k*25)+'%"><span>'+(m==='pos'?k*max/4+'%':k1(k*max/4))+'</span><i></i></div>';
  h+=W.map(function(w,j){return '<span class=tt-sn-bar data-k='+j+' style="left:'+((j+.18)/n*100).toFixed(3)+'%;width:'+(.64/n*100).toFixed(3)+'%;height:'+(v[j]/max*100).toFixed(2)+'%;--i:'+j+'"></span>';}).join('');
  var xl=W.map(function(w,j){var mm=w.a.getMonth();if(mm===pm)return '';pm=mm;return '<span style="left:'+((j+.5)/n*100).toFixed(3)+'%">'+w.a.toLocaleDateString('en-US',{month:'short'})+'</span>';}).join('');
  return '<div class=tt-sn-cb style="--c:'+(m==='pos'?COL[1]:COL[0])+'"><div class=tt-sn-a>'+h+'</div><div class=tt-sn-x>'+xl+'</div><div class=tt-sn-tip role=tooltip></div></div>';}
function hist(S){var W=win(S),last=W.slice(-4),prev=W.slice(-8,-4),a=function(L){return L.length?Math.round(L.reduce(function(s,w){return s+w.pos;},0)/L.length):0;},chg=prev.length?a(last)-a(prev):null,tot=W.reduce(function(s,w){return s+w.n;},0);
  var tabs=[['pos',S.real?'Positive share':'Positive / week',a(last)+'%',chg==null?'<span>Last runs</span>':'<span data-up='+(chg>=0)+'>'+(chg>=0?'+':'−')+Math.abs(chg)+' pts</span>',COL[1]],['n','Answers read',k1(tot),'Since '+W[0].a.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),COL[0]]];
  return panel('Historic',IC.hist,'','<div class=tt-sn-hb><div class=tt-sn-tabs role=group aria-label="Metric">'+tabs.map(function(t){return '<button type=button class=tt-sn-tab data-sn-m='+t[0]+' aria-pressed='+(S.metric===t[0])+' style="--c:'+t[4]+'"><span class=tt-sn-tab__l><i></i>'+t[1]+'</span><span class=tt-sn-tab__v><b>'+t[2]+'</b><small>'+t[3]+'</small></span></button>';}).join('')+'</div>'+
    '<div class=tt-sn-tb><button type=button class=tt-sn-ib data-sn=range aria-label="Select date range" aria-haspopup=menu aria-expanded=false>'+IC.cal+'</button><button type=button class=tt-sn-pill data-sn=range aria-haspopup=menu aria-expanded=false>Last '+(S.range===26?'6M':'3M')+IC.chev+'</button></div>'+band(S)+'</div>','tt-sn-hist');}

// donuts with rounded slices, like the "Category Mix" card
function pol(r,a){return [70+r*Math.cos(a),70+r*Math.sin(a)];}
function f2(p){return p[0].toFixed(2)+','+p[1].toFixed(2);}
function sector(a0,a1,R,r,c){var da=a1-a0;c=Math.max(.01,Math.min(c,(R-r)/2,da*r/2*.9));var to=Math.asin(c/(R-c)),ti=Math.asin(c/(r+c)),ro=Math.sqrt((R-c)*(R-c)-c*c),ri=Math.sqrt((r+c)*(r+c)-c*c);
  return 'M'+f2(pol(ro,a0))+'A'+c+','+c+' 0 0 1 '+f2(pol(R,a0+to))+'A'+R+','+R+' 0 '+(da-2*to>Math.PI?1:0)+' 1 '+f2(pol(R,a1-to))+'A'+c+','+c+' 0 0 1 '+f2(pol(ro,a1))+
    'L'+f2(pol(ri,a1))+'A'+c+','+c+' 0 0 1 '+f2(pol(r,a1-ti))+'A'+r+','+r+' 0 '+(da-2*ti>Math.PI?1:0)+' 0 '+f2(pol(r,a0+ti))+'A'+c+','+c+' 0 0 1 '+f2(pol(ri,a0))+'Z';}
function donut(items,center,label,extra){var tot=items.reduce(function(s,x){return s+x[1];},0)||1,a=0,pad=.028,g='';
  items.forEach(function(x,i){var da=x[1]/tot*Math.PI*2;if(da>pad*2.2)g+='<path class=tt-sn-sl data-i='+i+' fill="'+x[2]+'" d="'+sector(a+pad,a+da-pad,65,47,4)+'"></path>';a+=da;});
  return '<div class=tt-sn-dn><div class=tt-sn-dn__c><svg viewBox="0 0 140 140" aria-hidden=true>'+g+'</svg><span><b>'+center+'</b><small>'+label+'</small></span></div>'+
    '<ul class=tt-sn-lg>'+items.map(function(x,i){return '<li><button type=button data-i='+i+'><i style="background:'+x[2]+'"></i><span>'+esc(x[0])+'</span><em>'+Math.round(x[1]/tot*100)+'%</em></button></li>';}).join('')+(extra||'')+'</ul></div>';}
function mix(S){var tot=S.real?S.total:S.W.reduce(function(s,w){return s+w.n;},0);
  return panel('Tone Mix',IC.donut,'',donut([['Positive',S.pos,COL[0]],['Neutral',S.neu,COL[1]],['Reserved',S.res,COL[2]]],k1(tot),'Answers'));}
// Tone by assistant: one bar per assistant, count and share above it
var PER=['3M','6M','1Y','All'];
// stored answers: each assistant's real positive share (out of 100) and count, its own colour and logo
// one quiet colour for every assistant, the warmest one in the brand colour; its logo under each bar
function mlogo(k){return k==='copilot'?'/models/copilot.svg':k==='google'?'/models/google-ai.svg':'/models/'+k+'.png';}
function realPattern(S){var L=S.L.slice().sort(function(a,b){return b.pos-a.pos;});
  return '<div class=tt-sn-pat><div class=tt-sn-pat__a>'+L.map(function(s,i){var l=((i+.5)/L.length*100).toFixed(2)+'%',n=Math.round((s.count||0)*s.pos/100);
    return '<span class=tt-sn-pb'+(i===0?' data-top':'')+' style="left:'+l+';height:'+Math.max(2,s.pos)+'%;--i:'+i+'" title="'+esc(mName(S.D,s.m))+': '+n+' of '+(s.count||0)+' answers positive, '+s.pos+'%"><em>'+Math.round(s.pos)+'%</em></span>'+
      '<span class=tt-sn-px style="left:'+l+'" title="'+esc(mName(S.D,s.m))+'"><img src="'+mlogo(s.m)+'" alt="'+esc(mName(S.D,s.m))+'"></span>';}).join('')+'</div></div>';}
function pattern(S){if(S.real)return realPattern(S);var R=rng(hash('snp|'+S.D.brand+S.per)),L=S.L.map(function(s){var p=Math.max(30,Math.min(99,s.pos+Math.round((R()-.5)*(S.per==='3M'?8:S.per==='1Y'?6:S.per==='All'?10:0))));return {m:s.m,p:p,n:Math.round(p*(.5+R()*.4))};}),mx=Math.max.apply(0,L.map(function(x){return x.p;}));
  return '<div class=tt-sn-pat><div class=tt-sn-pat__a>'+L.map(function(x,i){var l=((i+.5)/L.length*100).toFixed(2)+'%',h=(x.p/mx*100).toFixed(2)+'%';
    return '<span class=tt-sn-pb'+(x.p===mx?' data-top':'')+' style="left:'+l+';height:'+h+';--i:'+i+'" title="'+esc(mName(S.D,x.m))+': '+x.n+' positive answers, '+x.p+'%"><em>'+x.p+'%</em></span><span class=tt-sn-px style="left:'+l+'" title="'+esc(mName(S.D,x.m))+'"><img src="'+mlogo(x.m)+'" alt="'+esc(mName(S.D,x.m))+'"></span>';}).join('')+'</div></div>';}
function byAi(S){if(S.real)return panel('Tone by assistant',IC.bars,'<span class=tt-sn-pt style="font-weight:400;opacity:.7">Positive share</span>','<div data-sn-pat>'+pattern(S)+'</div>');return panel('Tone by assistant',IC.bars,'<div class=tt-sn-seg role=group aria-label=Period>'+PER.map(function(p){return '<button type=button data-sn-p='+p+' aria-pressed='+(S.per===p)+'>'+p+'</button>';}).join('')+'</div>','<div data-sn-pat>'+pattern(S)+'</div>');}
function praise(S){if(S.real&&!Object.keys(S.words).length)return panel('Praise Mix',IC.donut,'','<p style="margin:0;padding:24px 4px;color:var(--muted-foreground)">No warm quote yet. As soon as an assistant praises you, the words it uses are counted here.</p>');var W=S.words,K=Object.keys(W).sort(function(a,b){return W[b]-W[a];}),top=K.slice(0,5),rest=K.slice(5).reduce(function(s,k){return s+W[k];},0),tot=K.reduce(function(s,k){return s+W[k];},0);
  return panel('Praise Mix',IC.donut,'',donut(top.map(function(k,i){return [k,W[k],COL[i]];}).concat(rest?[['Other words',rest,COL[5]]]:[]),k1(tot),'Mentions'));}
// stored answers: one slice per distinct reservation (shared by several assistants), with how many answers carry it
function realReserv(S){var G={},n=0;S.L.forEach(function(s){var c=Math.round((s.count||0)*s.res/100);n+=c;if(!s.warn||!c)return;var g=G[s.warn]||(G[s.warn]={t:s.warn,c:0,ms:[]});g.c+=c;g.ms.push(mName(S.D,s.m));});
  var list=Object.keys(G).map(function(k){return G[k];}).sort(function(a,b){return b.c-a.c;}),show=S.allRes?list:list.slice(0,5),hid=list.length-5;
  if(!list.length)return panel('Reservations',IC.donut,'','<div data-sn-res><p style="margin:0;padding:24px 4px;color:var(--muted-foreground)">No reservation found: no assistant has qualified its recommendation of you.</p></div>');
  return panel('Reservations',IC.donut,'','<div data-sn-res>'+donut(show.map(function(g,i){return [short(g.t,56)+' ('+g.ms.join(', ')+')',g.c,COL[i%6]];}),k1(n),'Answers',hid>0?'<li><button type=button class=tt-sn-more data-sn=res>'+(S.allRes?'Show less':'+'+hid+' not shown')+'</button></li>':'')+'</div>');}
function reserv(S){if(S.real)return realReserv(S);var L=S.L.slice().sort(function(a,b){return b.res-a.res;}),show=S.allRes?L:L.slice(0,5),hid=L.length-5,tot=S.W.reduce(function(s,w){return s+w.n;},0),n=Math.round(tot*S.res/100);
  return panel('Reservations',IC.donut,'','<div data-sn-res>'+donut(show.map(function(s,i){return [s.warn,s.res,COL[i%6]];}),k1(n),'Answers',hid>0?'<li><button type=button class=tt-sn-more data-sn=res>'+(S.allRes?'Show less':'+'+hid+' not shown')+'</button></li>':'')+'</div>');}

function sentiment(D){ensure();ST=data(D);
  return '<div class=tt-sn><div class=tt-sn-r1>'+hist(ST)+'<div class=tt-sn-col>'+mix(ST)+byAi(ST)+'</div></div><div class=tt-sn-r2>'+praise(ST)+reserv(ST)+'</div></div>';}

// interactions, delegated once
var menu=null;
function closeMenu(){if(menu){menu.b.setAttribute('aria-expanded','false');menu.el.remove();menu=null;}}
d.addEventListener('click',function(e){var b,R=e.target.closest&&e.target.closest('.tt-sn');if(menu&&!menu.el.contains(e.target))closeMenu();if(!R||!ST)return;
  if((b=e.target.closest('[data-sn-m]'))){ST.metric=b.getAttribute('data-sn-m');R.querySelector('.tt-sn-hist').outerHTML=hist(ST);return;}
  if((b=e.target.closest('[data-sn-p]'))){ST.per=b.getAttribute('data-sn-p');[].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-pressed',x===b);});R.querySelector('[data-sn-pat]').innerHTML=pattern(ST);return;}
  if((b=e.target.closest('[data-sn=res]'))){ST.allRes=!ST.allRes;var p=R.querySelector('[data-sn-res]').closest('.tt-sn-p');p.outerHTML=reserv(ST);return;}
  if((b=e.target.closest('[data-sn=range]'))){e.stopPropagation();var el=d.createElement('div');el.className='tt-sn-menu';el.setAttribute('role','menu');
    el.innerHTML=[[13,'Last 3M'],[26,'Last 6M']].map(function(o){return '<button type=button role=menuitemradio aria-checked='+(ST.range===o[0])+' data-v='+o[0]+'>'+o[1]+'</button>';}).join('');
    d.body.appendChild(el);var r=b.getBoundingClientRect();el.style.top=(r.bottom+6)+'px';el.style.left=Math.max(8,r.right-el.offsetWidth)+'px';menu={el:el,b:b};b.setAttribute('aria-expanded','true');
    el.addEventListener('click',function(ev){var o=ev.target.closest('[data-v]');if(!o)return;ST.range=+o.getAttribute('data-v');closeMenu();R.querySelector('.tt-sn-hist').outerHTML=hist(ST);});}},true);
// the weekly bars: the whole plot is one hover zone, the bar nearest the pointer is picked, so moving across the
// gaps never hides the value card. It glides from bar to bar and stays inside the card.
d.addEventListener('pointermove',function(e){var cb=e.target.closest&&e.target.closest('.tt-sn-cb');
  [].forEach.call(d.querySelectorAll('.tt-sn-cb[data-hov]'),function(x){if(x!==cb){x.removeAttribute('data-hov');var o=x.querySelector('.tt-sn-bar[data-on]');o&&o.removeAttribute('data-on');}});
  if(!cb||!ST)return;var a=cb.querySelector('.tt-sn-a'),ar=a.getBoundingClientRect(),bars=cb.querySelectorAll('.tt-sn-bar'),n=bars.length;if(!n)return;
  if(e.clientX<ar.left-6||e.clientX>ar.right+6||e.clientY<ar.top-12||e.clientY>ar.bottom+20){cb.removeAttribute('data-hov');return;}
  var j=Math.max(0,Math.min(n-1,Math.floor((e.clientX-ar.left)/ar.width*n))),bar=bars[j];if(bar.hasAttribute('data-on')&&cb.hasAttribute('data-hov'))return;
  var W=win(ST)[j],tip=cb.querySelector('.tt-sn-tip'),o=cb.querySelector('.tt-sn-bar[data-on]');o&&o.removeAttribute('data-on');bar.setAttribute('data-on','');
  tip.innerHTML='<b>'+wl(W)+'</b><span><i></i>'+(ST.metric==='pos'?'Positive<em>'+W.pos+'%</em>':'Answers read<em>'+W.n+'</em>')+'</span>';
  // beside the bar, at the bottom of the plot: left of it, or right of it when the left side lacks room
  var r=bar.getBoundingClientRect(),c=cb.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight,lx=r.left-c.left-tw-8;if(lx<4)lx=r.right-c.left+8;if(lx+tw>c.width-4)lx=Math.max(4,c.width-tw-4);
  tip.style.left=lx+'px';tip.style.top=Math.max(4,r.bottom-c.top-th)+'px';cb.setAttribute('data-hov','');},{passive:true});
d.addEventListener('pointerover',function(e){var t=e.target.closest&&e.target;if(!t)return;
  var dn=t.closest('.tt-sn-dn'),li=t.closest('.tt-sn-lg button[data-i],.tt-sn-sl');[].forEach.call(d.querySelectorAll('.tt-sn-dn[data-f]'),function(x){if(x!==dn||!li)pick(x,x.getAttribute('data-pin'));});
  if(dn&&li)pick(dn,li.getAttribute('data-i'));});
// the slice under the pointer, or the one clicked, stands out: the others fade, it grows a little
function pick(dn,i){dn.toggleAttribute('data-f',i!=null);[].forEach.call(dn.querySelectorAll('[data-i]'),function(x){x.toggleAttribute('data-on',i!=null&&x.getAttribute('data-i')===i);});}
d.addEventListener('click',function(e){var li=e.target.closest&&e.target.closest('.tt-sn-lg button[data-i],.tt-sn-sl');
  [].forEach.call(d.querySelectorAll('.tt-sn-dn[data-pin]'),function(x){if(!li||!x.contains(li)){x.removeAttribute('data-pin');pick(x,null);}});if(!li)return;
  var dn=li.closest('.tt-sn-dn'),i=li.getAttribute('data-i');if(dn.getAttribute('data-pin')===i){dn.removeAttribute('data-pin');}else{dn.setAttribute('data-pin',i);pick(dn,i);}});

var loaded=false;function ensure(){if(loaded)return;loaded=true;fetch('/tt-ex-sentiment.css?v=3',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);});}
ensure();
(function hook(){if(window.ttPdMore){ttPdMore.sentiment=sentiment;return;}setTimeout(hook,50);})();
})();
