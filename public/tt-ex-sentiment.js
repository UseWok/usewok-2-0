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
function wl(w){var o={month:'short',day:'numeric'},A=w.a.toLocaleDateString('en-US',o),B=w.a.getMonth()===w.b.getMonth()?w.b.getDate():w.b.toLocaleDateString('en-US',o);return A+' – '+B+', '+w.b.getFullYear();}

function data(D){var L=D.sentiment,n=L.length,R=rng(hash('sn|'+D.brand)),av=function(k){return Math.round(L.reduce(function(a,s){return a+s[k];},0)/n);};
  var pos=av('pos'),neu=av('neu'),res=Math.max(0,100-pos-neu),t=new Date(),mon=new Date(t.getFullYear(),t.getMonth(),t.getDate()-((t.getDay()+6)%7)),W=[];
  for(var i=25;i>=0;i--){var a=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()-i*7),b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+6);
    W.push({a:a,b:b,pos:Math.max(40,Math.min(98,Math.round(pos-i*.22+(R()-.5)*9))),n:Math.round(34+R()*26+(25-i)*.6)});}
  var words={};L.forEach(function(s){s.words.forEach(function(w,j){words[w]=(words[w]||0)+(s.words.length-j)*Math.round(3+R()*4);});});
  return {D:D,L:L,pos:pos,neu:neu,res:res,W:W,words:words,metric:'pos',range:26,per:'6M',allRes:false};}

// Historic: the weekly bars under the two KPI tabs
function band(S){var W=S.W.slice(-S.range),m=S.metric,n=W.length,v=W.map(function(w){return m==='pos'?w.pos:w.n;}),max=m==='pos'?100:nice(Math.max.apply(0,v)/4)*4,h='',k,pm=-1;
  for(k=0;k<=4;k++)h+='<div class=tt-sn-gl style="top:'+(100-k*25)+'%"><span>'+(m==='pos'?k*max/4+'%':k1(k*max/4))+'</span><i></i></div>';
  h+=W.map(function(w,j){return '<span class=tt-sn-bar data-k='+j+' style="left:'+((j+.18)/n*100).toFixed(3)+'%;width:'+(.64/n*100).toFixed(3)+'%;height:'+(v[j]/max*100).toFixed(2)+'%;--i:'+j+'"></span>';}).join('');
  var xl=W.map(function(w,j){var mm=w.a.getMonth();if(mm===pm)return '';pm=mm;return '<span style="left:'+((j+.5)/n*100).toFixed(3)+'%">'+w.a.toLocaleDateString('en-US',{month:'short'})+'</span>';}).join('');
  return '<div class=tt-sn-cb style="--c:'+(m==='pos'?COL[1]:COL[0])+'"><div class=tt-sn-a>'+h+'</div><div class=tt-sn-x>'+xl+'</div><div class=tt-sn-tip role=tooltip></div></div>';}
function hist(S){var W=S.W,last=W.slice(-4),prev=W.slice(-8,-4),a=function(L){return Math.round(L.reduce(function(s,w){return s+w.pos;},0)/L.length);},chg=a(last)-a(prev),tot=W.slice(-S.range).reduce(function(s,w){return s+w.n;},0);
  var tabs=[['pos','Positive / week',a(last)+'%','<span data-up='+(chg>=0)+'>'+(chg>=0?'+':'−')+Math.abs(chg)+' pts</span>',COL[1]],['n','Answers read',k1(tot),'Since '+W[W.length-S.range].a.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),COL[0]]];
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
function mix(S){var tot=S.W.reduce(function(s,w){return s+w.n;},0);
  return panel('Tone Mix',IC.donut,'',donut([['Positive',S.pos,COL[0]],['Neutral',S.neu,COL[1]],['Reserved',S.res,COL[2]]],k1(tot),'Answers'));}
// Tone by assistant: one bar per assistant, count and share above it
var PER=['3M','6M','1Y','All'];
function pattern(S){var R=rng(hash('snp|'+S.D.brand+S.per)),L=S.L.map(function(s){var p=Math.max(30,Math.min(99,s.pos+Math.round((R()-.5)*(S.per==='3M'?8:S.per==='1Y'?6:S.per==='All'?10:0))));return {m:s.m,p:p,n:Math.round(p*(.5+R()*.4))};}),mx=Math.max.apply(0,L.map(function(x){return x.p;}));
  return '<div class=tt-sn-pat><div class=tt-sn-pat__a>'+L.map(function(x,i){var l=((i+.5)/L.length*100).toFixed(2)+'%',h=(x.p/mx*100).toFixed(2)+'%';
    return '<span class=tt-sn-pb style="left:'+l+';height:'+h+';--i:'+i+'" title="'+esc(mName(S.D,x.m))+': '+x.n+' positive answers, '+x.p+'%"><em>'+x.n+' · '+x.p+'%</em></span><span class=tt-sn-px style="left:'+l+'">'+esc(mName(S.D,x.m))+'</span>';}).join('')+'</div></div>';}
function byAi(S){return panel('Tone by assistant',IC.bars,'<div class=tt-sn-seg role=group aria-label=Period>'+PER.map(function(p){return '<button type=button data-sn-p='+p+' aria-pressed='+(S.per===p)+'>'+p+'</button>';}).join('')+'</div>','<div data-sn-pat>'+pattern(S)+'</div>');}
function praise(S){var W=S.words,K=Object.keys(W).sort(function(a,b){return W[b]-W[a];}),top=K.slice(0,5),rest=K.slice(5).reduce(function(s,k){return s+W[k];},0),tot=K.reduce(function(s,k){return s+W[k];},0);
  return panel('Praise Mix',IC.donut,'',donut(top.map(function(k,i){return [k,W[k],COL[i]];}).concat(rest?[['Other words',rest,COL[5]]]:[]),k1(tot),'Mentions'));}
function reserv(S){var L=S.L.slice().sort(function(a,b){return b.res-a.res;}),show=S.allRes?L:L.slice(0,5),hid=L.length-5,tot=S.W.reduce(function(s,w){return s+w.n;},0),n=Math.round(tot*S.res/100);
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
d.addEventListener('pointerover',function(e){var t=e.target.closest&&e.target;if(!t)return;
  var bar=t.closest('.tt-sn-bar'),cb=t.closest('.tt-sn-cb');[].forEach.call(d.querySelectorAll('.tt-sn-cb[data-hov]'),function(x){if(x!==cb||!bar){x.removeAttribute('data-hov');var o=x.querySelector('.tt-sn-bar[data-on]');o&&o.removeAttribute('data-on');}});
  if(bar&&ST){var W=ST.W.slice(-ST.range)[+bar.getAttribute('data-k')],tip=cb.querySelector('.tt-sn-tip'),a=cb.querySelector('.tt-sn-a');var o=cb.querySelector('.tt-sn-bar[data-on]');o&&o.removeAttribute('data-on');bar.setAttribute('data-on','');cb.setAttribute('data-hov','');
    tip.innerHTML='<b>'+wl(W)+'</b><span><i></i>'+(ST.metric==='pos'?'Positive<em>'+W.pos+'%</em>':'Answers read<em>'+W.n+'</em>')+'</span>';
    var r=bar.getBoundingClientRect(),c=cb.getBoundingClientRect(),tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(c.width-tw,r.left-c.left+r.width/2-tw/2))+'px';tip.style.top=Math.max(0,r.top-c.top-tip.offsetHeight-8)+'px';}
  var dn=t.closest('.tt-sn-dn'),li=t.closest('.tt-sn-lg button[data-i],.tt-sn-sl');[].forEach.call(d.querySelectorAll('.tt-sn-dn[data-f]'),function(x){if(x!==dn||!li)pick(x,x.getAttribute('data-pin'));});
  if(dn&&li)pick(dn,li.getAttribute('data-i'));});
// the slice under the pointer, or the one clicked, stands out: the others fade, it grows a little
function pick(dn,i){dn.toggleAttribute('data-f',i!=null);[].forEach.call(dn.querySelectorAll('[data-i]'),function(x){x.toggleAttribute('data-on',i!=null&&x.getAttribute('data-i')===i);});}
d.addEventListener('click',function(e){var li=e.target.closest&&e.target.closest('.tt-sn-lg button[data-i],.tt-sn-sl');
  [].forEach.call(d.querySelectorAll('.tt-sn-dn[data-pin]'),function(x){if(!li||!x.contains(li)){x.removeAttribute('data-pin');pick(x,null);}});if(!li)return;
  var dn=li.closest('.tt-sn-dn'),i=li.getAttribute('data-i');if(dn.getAttribute('data-pin')===i){dn.removeAttribute('data-pin');}else{dn.setAttribute('data-pin',i);pick(dn,i);}});

var loaded=false;function ensure(){if(loaded)return;loaded=true;fetch('/tt-ex-sentiment.css?v=1',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);});}
ensure();
(function hook(){if(window.ttPdMore){ttPdMore.sentiment=sentiment;return;}setTimeout(hook,50);})();
})();
