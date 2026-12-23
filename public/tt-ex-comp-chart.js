(function(){
// Explorer › Competitors › Brand trends: one curve per brand over the last 28 days of answers, on the metric you pick
// (visibility, share of voice, position, mentions), filtered by intent, topic, mention, difficulty and assistant.
// Every figure is computed in the browser from the stored day-by-day counts (ranking.series): no new request, no guess.
if(window.ttExCompChart)return;
function createChart(assistant){
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var CHEV=S('<path d="M6 9l6 6 6-6"/>'),CHECK=S('<path d="M20 6 9 17l-5-5"/>');
// [id, label, colour of its tab]: the tabs are the KPI tabs of the prompt panel's Overview
var METRICS=[['vis','Visibility','#a594ff'],['sov','Share of voice','#0ea5e9'],['pos','Position','#f97316'],['men','Mentions','#10b981']];
var INTENT={disc:'Discovery',comp:'Comparison',prob:'Problem',price:'Pricing',brand:'Brand'},DIFF={easy:'Easy',medium:'Medium',hard:'Hard'};
var WIN=3,H=300,P={l:46,r:20,t:16,b:30};
var st={metric:'vis',f:{i:'',p:'',o:'',d:'',a:''},off:{},pin:null,hover:null};
try{var sv=JSON.parse(localStorage.getItem('tt-cp-chart')||'null');if(sv&&sv.metric)st.metric=sv.metric;}catch(e){}
var host=null,D=null,B=[],SR=null,A=null,W=0,ro=null,tip=null,last=null,LISTS={},menu=null,menuFor=null;
function save(){try{localStorage.setItem('tt-cp-chart',JSON.stringify({metric:st.metric}));}catch(e){}}
function q(s){return host.querySelector(s);}
function names(){var o={};((D&&D.models)||[]).forEach(function(m){o[m.k]=m.n;});return o;}
// a filter is a button opening the app's dark menu, never the browser's own list
function sel(k,label,list){LISTS[k]=list;var cur=list.filter(function(x){return String(x[0])===String(st.f[k]);})[0];
  return '<button type=button class=tt-cp-sel data-cp-f="'+k+'" aria-haspopup=menu aria-expanded="'+(menuFor===k)+'"'+(st.f[k]!==''?' data-on':'')+'><span>'+label+'</span><b>'+esc(cur?cur[1]:'All')+'</b>'+CHEV+'</button>';}
function filters(){var P2=SR.prompts,seenI={},seenA={},N=names();P2.forEach(function(p){seenI[p.i]=1;});SR.rows.forEach(function(r){seenA[r[2]]=1;});
  return sel('i','Intent',Object.keys(INTENT).filter(function(k){return seenI[k];}).map(function(k){return [k,INTENT[k]];}))+
    sel('o','Mention',[['y','Answers naming '+(D.brand||'your brand')],['n','Answers without '+(D.brand||'your brand')]])+
    sel('d','Difficulty',['easy','medium','hard'].map(function(k){return [k,DIFF[k]];}))+
    sel('a','Assistant',Object.keys(seenA).filter(Boolean).map(function(k){return [k,N[k]||k];}))+
    '<button type=button class=tt-cp-reset data-cp-reset'+(active()?'':' hidden')+'>Reset</button>';}
function active(){return Object.keys(st.f).some(function(k){return st.f[k]!=='';});}
function own(){return B.filter(function(b){return b.own;})[0]||B[0];}
function shell(){if(assistant)return '<div class=tt-cp-hd><div><b>Visibility by assistant</b><span data-cp-sum></span></div><button type=button class=uw-model-trigger data-cp-lg aria-haspopup=dialog aria-label="Choose assistants"></button></div><section class=tt-cp-card><div class=tt-cp-plot data-cp-plot></div></section>';var me=own();return '<div class=tt-cp-hd><div><b>Brand trends</b><span data-cp-sum></span></div></div>'+
  '<section class=tt-cp-card aria-label="Brand trends"><div class=tt-cp-kts role=tablist aria-label="Metric">'+METRICS.map(function(m){
    return '<button type=button role=tab class=tt-cp-kt data-cp-m="'+m[0]+'" aria-selected="'+(st.metric===m[0])+'" style="--c:'+m[2]+'"><span class=tt-cp-kt__l><i></i>'+m[1]+'</span>'+
      '<span class=tt-cp-kt__v><b data-cp-kv="'+m[0]+'">\u2014</b><small>'+esc(me?me.n:'')+'</small></span></button>';}).join('')+'</div>'+
  '<div class=tt-cp-fl data-cp-fl>'+filters()+'</div><div class=tt-cp-plot data-cp-plot></div><div class=tt-cp-lg data-cp-lg role=group aria-label="Brands shown"></div></section>';}

// ---------- figures ----------
function compute(){if(assistant){st.metric='vis';var totals=B.map(function(b){return SR.days.map(function(){return [0,0];});}),count=0;SR.rows.forEach(function(r){var b=B.findIndex(function(x){return x.k===r[2];});if(b<0)return;count+=r[4];var cell=totals[b][r[0]];cell[0]+=r[4];if(r[3])cell[1]+=r[4];});A={nd:SR.days.length,total:count,totals:totals,n:SR.days.map((_,i)=>totals.reduce((n,row)=>n+row[i][0],0))};return;}var nd=SR.days.length,nb=(SR.rows[0]&&SR.rows[0][5].length)||((D.ranking&&D.ranking.brands)||[]).length,f=st.f,P2=SR.prompts;
  var n=new Array(nd).fill(0),m=[],s=[];for(var i=0;i<nd;i++){m.push(new Array(nb).fill(0));s.push(new Array(nb).fill(0));}
  SR.rows.forEach(function(r){var p=P2[r[1]]||{};if(f.i&&p.i!==f.i)return;if(f.p!==''&&r[1]!==+f.p)return;if(f.d&&p.d!==f.d)return;if(f.a&&r[2]!==f.a)return;
    if(f.o==='y'&&!r[3])return;if(f.o==='n'&&r[3])return;n[r[0]]+=r[4];for(var b=0;b<nb;b++){m[r[0]][b]+=r[5][b]||0;s[r[0]][b]+=r[6][b]||0;}});
  A={n:n,m:m,s:s,nd:nd,total:n.reduce(function(a,b){return a+b;},0)};}
// one figure from counts summed over a span of days
function fig(i0,i1,b,mt){if(assistant){var sums=A.totals[b].slice(Math.max(0,i0),i1+1).reduce(function(a,x){return [a[0]+x[0],a[1]+x[1]];},[0,0]);return sums[0]?100*sums[1]/sums[0]:null;}mt=mt||st.metric;var n=0,m=0,s=0,all=0;for(var i=Math.max(0,i0);i<=i1;i++){n+=A.n[i];m+=A.m[i][b];s+=A.s[i][b];for(var j=0;j<A.m[i].length;j++)all+=A.m[i][j];}
  if(!n)return null;if(mt==='vis')return m/n*100;if(mt==='sov')return all?m/all*100:null;if(mt==='pos')return m?s/m:null;return m;}
function point(i,b){return st.metric==='men'?fig(i,i,b):fig(i-WIN+1,i,b);}
function show(v,mt){mt=mt||st.metric;if(v==null)return '\u2014';if(mt==='pos')return '#'+(Math.round(v*10)/10);if(mt==='men')return String(Math.round(v));return Math.round(v)+'%';}
// your brand's figure over the period, on each tab
function kpiValues(){var me=own();METRICS.forEach(function(m){var el=q('[data-cp-kv="'+m[0]+'"]');if(el)el.textContent=me&&A.total?show(fig(0,A.nd-1,me.idx,m[0]),m[0]):'\u2014';});}
function better(a,b){return st.metric==='pos'?a-b:b-a;}
function nice(v){if(v<=0)return 10;var p=Math.pow(10,Math.floor(Math.log10(v))),k=v/p;return (k<=1?1:k<=2?2:k<=2.5?2.5:k<=5?5:10)*p;}

// ---------- drawing ----------
function draw(){var el=q('[data-cp-plot]');if(!el)return;kpiValues();W=el.clientWidth||800;var nd=A.nd,iw=W-P.l-P.r,ih=H-P.t-P.b;
  if(!nd||!A.total){var t=nd?'No answers match these filters':'No answers in this period yet',s=nd?'Widen a filter to see the curves.':'Curves appear after the first scans.';
    el.innerHTML=(window.ttExComp&&ttExComp.state?ttExComp.state(t,s):'<div class=tt-cp-empty><b>'+t+'</b><span>'+s+'</span></div>');
    if(active()){var st2=el.firstElementChild;if(st2)st2.insertAdjacentHTML('beforeend','<button type=button class=tt-cp-reset data-cp-reset>Reset filters</button>');}
    var lg=q('[data-cp-lg]');if(lg)lg.innerHTML='';last=null;return;}
  var shown=B.filter(function(b){return !st.off[b.k];}),L=shown.map(function(b){var v=[];for(var i=0;i<nd;i++)v.push(point(i,b.idx));return {b:b,v:v};});
  var mx=0;L.forEach(function(l){l.v.forEach(function(x){if(x!=null&&x>mx)mx=x;});});
  if(assistant)B.forEach(b=>{if(st.off[b.k])for(let i=0;i<nd;i++)mx=Math.max(mx,point(i,b.idx)||0);});
  var pos=st.metric==='pos',top=pos?Math.max(2,Math.ceil(mx)):st.metric==='men'?nice(mx||1):Math.min(100,nice(Math.max(mx,10)));
  function X(i){return P.l+(nd<2?iw/2:i/(nd-1)*iw);}
  function Y(v){return pos?P.t+(v-1)/(top-1)*ih:P.t+(1-v/top)*ih;}
  var g='',ticks=pos?Array.from({length:top},function(_,i){return i+1;}).filter(function(v,i,a){return a.length<=6||i%Math.ceil(a.length/5)===0||v===top;}):[0,.25,.5,.75,1].map(function(k){return top*k;});
  ticks.forEach(function(v){var y=Y(v).toFixed(1);g+='<line class=tt-cp-gl x1='+P.l+' x2='+(W-P.r)+' y1='+y+' y2='+y+'></line><text class=tt-cp-yl x='+(P.l-10)+' y='+y+' dy=4 text-anchor=end>'+(pos?'#'+v:st.metric==='men'?Math.round(v):Math.round(v)+'%')+'</text>';});
  var step=Math.max(1,Math.ceil(nd/(W<560?4:7)));
  SR.days.forEach(function(day,i){if(i%step&&i!==nd-1)return;if(i!==nd-1&&nd-1-i<step*.6)return;var t=new Date(day+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
    g+='<text class=tt-cp-xl x='+X(i).toFixed(1)+' y='+(H-8)+' text-anchor='+(i===0?'start':i===nd-1?'end':'middle')+'>'+t+'</text>';});
  // a day without answers does not break the curve: it joins the days that have one, so every brand stays drawn
  var lines=L.map(function(l){var dd='',pen=false,lastI=-1;l.v.forEach(function(v,i){if(v==null)return;
    const x=X(i),y=Y(v);
    // assistants: square steps (the change happens halfway between two days), no rounded corner anywhere
    if(assistant&&pen)dd+='H'+((X(lastI)+x)/2).toFixed(1)+'V'+y.toFixed(1)+'H'+x.toFixed(1);
    else dd+=(pen?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);pen=true;lastI=i;});
    var ex=lastI>=0?X(lastI):0,ey=lastI>=0?Y(l.v[lastI]):0;
    return '<g data-k="'+esc(l.b.k)+'" style="color:'+l.b.color+'"><path class=tt-cp-ln d="'+dd+'"'+(assistant?' style="stroke-linecap:square;stroke-linejoin:miter"':' stroke-linecap="round" stroke-linejoin="round"')+'></path>'+
      (lastI<0?'':assistant?'<rect class=tt-cp-end x='+(ex-3.5).toFixed(1)+' y='+(ey-3.5).toFixed(1)+' width=7 height=7></rect>':'<circle class=tt-cp-end cx='+ex.toFixed(1)+' cy='+ey.toFixed(1)+' r=3.5></circle>')+'</g>';}).join('');
  el.innerHTML='<svg class=tt-cp-svg width="100%" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role=img aria-label="'+esc(METRICS.filter(function(m){return m[0]===st.metric;})[0][1])+' by brand, per day">'+g+
    '<line class=tt-cp-guide y1='+P.t+' y2='+(H-P.b)+' x1=0 x2=0></line><g class=tt-cp-lines>'+lines+'</g><g class=tt-cp-hd></g><rect class=tt-cp-hit x='+P.l+' y='+P.t+' width='+iw+' height='+ih+'></rect></svg>';
  if(assistant)el.querySelector('svg').setAttribute('aria-label','Visibility by assistant');
  last={X:X,Y:Y,L:L,nd:nd,iw:iw};paintFocus();summary();legend();}
function summary(){var sm=q('[data-cp-sum]');if(!sm)return;var a=SR.days[0],b=SR.days[SR.days.length-1],o={month:'short',day:'numeric',timeZone:'UTC'};
  sm.textContent=A.total.toLocaleString('en-US')+' answers \u00b7 '+(a?new Date(a+'T00:00:00Z').toLocaleDateString('en-US',o)+' \u2013 '+new Date(b+'T00:00:00Z').toLocaleDateString('en-US',o):'')+(st.metric==='men'?' \u00b7 per day':' \u00b7 '+WIN+'-day rolling');}
function mark(b){const url=assistant&&window.ttDfModel?.logos[b.k];return url?'<img class="uw-ai-mark" width="16" height="16" src="'+esc(url)+'" alt="">':'';}
function legend(){var el=q('[data-cp-lg]');if(!el)return;
  if(assistant){const visible=B.filter(b=>!st.off[b.k]);el.innerHTML=visible.slice(0,3).map(mark).join('')+' Models ('+visible.length+') <svg width="14" height="14" viewBox="0 0 16 16"><path d="M4 6l4 4 4-4" stroke="currentColor" fill="none"/></svg>';el.onclick=()=>uwCitations.menu(el,B,visible.map(b=>b.k),B.length,keys=>{st.off=Object.fromEntries(B.filter(b=>!keys.includes(b.k)).map(b=>[b.k,1]));hide();draw();});return;}
  var per=B.map(function(b){return {b:b,v:fig(0,A.nd-1,b.idx)};}),ranked=per.filter(function(x){return x.v!=null;}).slice().sort(function(x,y){return better(x.v,y.v);});
  el.innerHTML=per.map(function(x){var r=ranked.indexOf(x);return '<button type=button class=tt-cp-lb data-cp-b="'+esc(x.b.k)+'" aria-pressed="'+!st.off[x.b.k]+'" title="'+(st.off[x.b.k]?'Show ':'Hide ')+esc(x.b.n)+'">'+
    '<i style="background:'+x.b.color+'"></i>'+mark(x.b)+'<span>'+esc(x.b.n)+'</span><b class=tabular-nums>'+show(x.v)+'</b>'+(!assistant&&r>=0?'<em>'+(r+1)+'</em>':'')+'</button>';}).join('');}
function paintFocus(){var svg=q('.tt-cp-svg');if(!svg)return;var k=st.hover||st.pin;svg.toggleAttribute('data-focus',!!k);
  [].forEach.call(svg.querySelectorAll('.tt-cp-lines>g'),function(g){g.toggleAttribute('data-on',g.getAttribute('data-k')===k);if(g.getAttribute('data-k')===k)g.parentNode.appendChild(g);});}

// ---------- hover: the guide, a dot per brand, the day's values best first ----------
function hide(){if(tip)tip.removeAttribute('data-on');var svg=q&&host&&q('.tt-cp-svg');if(svg){svg.removeAttribute('data-hov');var hd=svg.querySelector('.tt-cp-hd');if(hd)hd.innerHTML='';}}
function hover(e){if(!last)return;var svg=e.currentTarget,r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*(W/r.width),i=Math.round((x-P.l)/(last.iw||1)*(last.nd-1));i=Math.max(0,Math.min(last.nd-1,i));
  var gx=last.X(i),gl=svg.querySelector('.tt-cp-guide');gl.setAttribute('x1',gx);gl.setAttribute('x2',gx);svg.setAttribute('data-hov','');
  var rows=last.L.map(function(l){return {b:l.b,v:l.v[i]};}).filter(function(x){return x.v!=null;}).sort(function(a,b){return better(a.v,b.v);});
  svg.querySelector('.tt-cp-hd').innerHTML=rows.map(function(x){var y=last.Y(x.v);return assistant?'<rect x='+(gx-4).toFixed(1)+' y='+(y-4).toFixed(1)+' width=8 height=8 style="fill:'+x.b.color+'"></rect>':'<circle cx='+gx.toFixed(1)+' cy='+y.toFixed(1)+' r=4 style="fill:'+x.b.color+'"></circle>';}).join('');
  if(!tip){tip=d.createElement('div');tip.className='tt-cp-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  var day=new Date(SR.days[i]+'T00:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  tip.innerHTML='<p>'+esc(day)+'<span>'+A.n[i]+' answers</span></p>'+(rows.length?rows.map(function(x){return '<div'+((st.hover||st.pin)===x.b.k?' data-on':'')+'><i style="background:'+x.b.color+'"></i>'+mark(x.b)+'<span>'+esc(x.b.n)+'</span><b>'+show(x.v)+'</b></div>';}).join(''):'<div><span>No answer that day</span></div>');
  tip.setAttribute('data-on','');var tw=tip.offsetWidth,th=tip.offsetHeight,px=r.left+gx*(r.width/W),left=px+16+tw>innerWidth-8?px-16-tw:px+16;
  tip.style.left=Math.max(8,left)+'px';tip.style.top=Math.max(8,Math.min(innerHeight-th-8,e.clientY-th/2))+'px';}

// ---------- the filter menus ----------
function closeMenu(){if(!menu)return;menu.remove();menu=null;var b=host&&menuFor&&host.querySelector('[data-cp-f="'+menuFor+'"]');menuFor=null;if(b)b.setAttribute('aria-expanded','false');}
function openMenu(btn){var k=btn.getAttribute('data-cp-f');if(menuFor===k){closeMenu();return;}closeMenu();menuFor=k;btn.setAttribute('aria-expanded','true');
  menu=d.createElement('div');menu.className='tt-xm tt-cp-fm';menu.setAttribute('role','menu');
  menu.innerHTML=[['','All']].concat(LISTS[k]||[]).map(function(x){var on=String(st.f[k])===String(x[0]);
    return '<button type=button role=menuitemradio data-mi data-cp-v="'+esc(x[0])+'" aria-checked="'+on+'"><span class=tt-xm__i>'+(on?CHECK:'')+'</span><span class=tt-cp-fmt>'+esc(x[1])+'</span></button>';}).join('');
  d.body.appendChild(menu);var r=btn.getBoundingClientRect();
  menu.style.left=Math.max(8,Math.min(innerWidth-menu.offsetWidth-8,r.left))+'px';menu.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-menu.offsetHeight-8))+'px';
  menu.addEventListener('click',function(e){var b=e.target.closest('[data-cp-v]');if(!b)return;st.f[k]=b.getAttribute('data-cp-v');closeMenu();refresh();});
  requestAnimationFrame(function(){if(!menu)return;menu.setAttribute('data-on','');var f=menu.querySelector('[aria-checked=true]');if(f)f.focus({preventScroll:true});});}
d.addEventListener('pointerdown',function(e){if(menu&&!menu.contains(e.target)&&!(e.target.closest&&e.target.closest('[data-cp-f]')))closeMenu();},true);
d.addEventListener('keydown',function(e){if(menu&&e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMenu();}},true);
addEventListener('resize',function(){closeMenu();});

function bind(){
  host.addEventListener('click',function(e){var f=e.target.closest('[data-cp-f]');if(f){openMenu(f);return;}
    var b=e.target.closest('[data-cp-m]');if(b){st.metric=b.getAttribute('data-cp-m');save();
      [].forEach.call(host.querySelectorAll('[data-cp-m]'),function(x){x.setAttribute('aria-selected',String(x===b));});draw();return;}
    if(e.target.closest('[data-cp-reset]')){st.f={i:'',p:'',o:'',d:'',a:''};refresh();return;}
    var l=e.target.closest('[data-cp-b]');if(l){var k=l.getAttribute('data-cp-b');if(st.off[k])delete st.off[k];else st.off[k]=1;
      if(B.every(function(x){return st.off[x.k];}))st.off={};st.hover=null;hide();draw();if(assistant)q('[data-cp-b="'+k+'"]').focus({preventScroll:true});}});
  host.addEventListener('pointermove',function(e){var svg=e.target.closest&&e.target.closest('.tt-cp-svg');if(svg){hover({currentTarget:svg,clientX:e.clientX,clientY:e.clientY});return;}
    hide();var l=e.target.closest&&e.target.closest('[data-cp-b]');focus(l&&l.getAttribute('aria-pressed')==='true'?l.getAttribute('data-cp-b'):null);});
  host.addEventListener('pointerleave',function(){hide();focus(null);});}
addEventListener('scroll',function(e){hide();if(menu&&!menu.contains(e.target))closeMenu();},true);
function refresh(){q('[data-cp-fl]').innerHTML=filters();compute();draw();}
function mount(h,data,brands,o){closeMenu();host=h;D=data||{};B=brands||[];SR=(D.ranking&&D.ranking.series)||{days:[],prompts:[],rows:[]};
  // opened from a prompt: its curves only
  st.f.p=o&&o.p!=null?String(o.p):'';
  if(st.f.p!==''&&!SR.prompts[+st.f.p])st.f.p='';if(st.pin&&!B.some(function(b){return b.k===st.pin;}))st.pin=null;
  st.hover=null;if(assistant&&B.every(b=>st.off[b.k]))st.off={};host.innerHTML=shell();bind();compute();draw();
  if(ro)ro.disconnect();if(window.ResizeObserver){ro=new ResizeObserver(function(){var el=q('[data-cp-plot]');if(el&&Math.abs(el.clientWidth-W)>2)draw();});ro.observe(host);}}
function focus(k){if(!host||st.hover===k)return;st.hover=k;paintFocus();}
function pin(k){st.pin=st.pin===k?null:k;if(st.pin&&st.off[k])delete st.off[k];if(host)draw();return st.pin===k;}
return {mount:mount,focus:focus,pin:pin,pinned:function(){return st.pin;},hide:function(){hide();closeMenu();}};}
window.ttExCompChart=createChart(false);window.ttAssistantChart=createChart(true);
})();
