(function(){
// Defense: what keeps the page alive.
// 1. Clocks: a countdown to the agent's next run (when it reaches zero the page reads the records again, so the
//    mission starts on screen by itself) and the time a live mission has been running, both ticking every second.
// 2. The live console under a mission at work: its steps as a segmented bar, the current step typed out, a feed of
//    what it touches line by line (each site read, each citation found, each channel signed in to), the sources it
//    has read so far and its counters. Everything comes from the mission's own steps; the console keeps its state
//    across redraws, so nothing restarts when the data refreshes.
if(window.ttDfLive)return;
var d=document,LIVE={},fired={},RM=matchMedia('(prefers-reduced-motion: reduce)');
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function two(n){return (n<10?'0':'')+n;}
function clock(s){s=Math.max(0,Math.floor(s));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+':'+two(m)+':'+two(x):two(m)+':'+two(x);}
function left(ms){var s=Math.ceil(ms/1e3);if(s>=86400)return Math.floor(s/86400)+'d '+Math.floor(s%86400/3600)+'h';return clock(s);}
function cd(t){return '<b class="tt-dfcd tabular-nums" data-df-cd="'+t+'">'+left(t-Date.now())+'</b>';}
function up(t){return '<b class="tt-dfup tabular-nums" data-df-up="'+t+'">'+clock((Date.now()-t)/1e3)+'</b>';}
function tick(){var n=Date.now();
  [].forEach.call(d.querySelectorAll('[data-df-cd]'),function(e){var t=+e.getAttribute('data-df-cd'),r=t-n;
    if(r>0){e.textContent=left(r);return;}e.textContent='now';e.setAttribute('data-due','');
    if(!fired[t]){fired[t]=1;d.dispatchEvent(new CustomEvent('tt-df-due',{detail:t}));}});
  [].forEach.call(d.querySelectorAll('[data-df-up]'),function(e){e.textContent=clock((n-+e.getAttribute('data-df-up'))/1e3);});}
setInterval(tick,1000);

// ---------- the live console ----------
function host(u){return window.ttDfModel.host(u)||'';}
function favi(dm){return '/api/logo?domain='+encodeURIComponent(dm);}
// what one step touches, line by line
function micro(s){var o=[],W=s.web||[],ch=(s.chips||[]).filter(function(c){return c.label&&!c.fav;});
  if(s.k==='search'){W.slice(0,6).forEach(function(w){o.push({t:'Reading '+w.domain+(w.title||''),dom:w.domain});if(w.n)o.push({t:w.n+(w.n===1?' citation':' citations')+' found on '+w.domain,dom:w.domain,cites:w.n});});
    if(!W.length)(s.chips||[]).filter(function(c){return c.fav;}).forEach(function(c){o.push({t:'Reading '+c.label,dom:c.label});});
    if(!o.length)o.push({t:'Querying live sources'});}
  else if(s.k==='observe'){(s.sub||[]).slice(0,4).forEach(function(x){o.push({t:'Reading '+x.t});});if(!o.length)o.push({t:'Reading the workspace records'});}
  else if(s.k==='decide'){o.push({t:'Weighing the options'});if(s.d)o.push({t:s.d});}
  else if(s.k==='connector'){ch.forEach(function(c){o.push({t:'Signing in to '+c.label,img:c.img});o.push({t:'Access verified on '+c.label,img:c.img});});if(!o.length)o.push({t:'Signing in to your channel'});}
  else if(s.k==='publish'){ch.forEach(function(c){o.push({t:'Publishing on '+c.label,img:c.img});});if(s.url)o.push({t:'Live at '+host(s.url),dom:host(s.url)});if(!o.length)o.push({t:'Publishing'});}
  else if(s.k==='error')o.push({t:s.d||'This step stopped',bad:1});
  else if(s.k==='event')o.push({t:'Logged in your workspace'});
  else if(s.k==='proof')o.push({t:'Proof stored'});
  else o.push({t:s.t});
  return o;}
function hms(t){return new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'});}
function push(S,x,st,at){S.lines.push({t:x.t,dom:x.dom,img:x.img,cites:x.cites||0,st:x.bad?'bad':st,at:at||Date.now()});if(S.lines.length>60)S.lines.shift();}
// keeps the console in step with the mission: a new step closes the previous one and starts typing itself
function sync(m){var L=m.steps||[],S=LIVE[m.id],cur=L.length-1;
  if(!S){S=LIVE[m.id]={lines:[],cur:-1,shown:0,typed:0,words:0,m:m};var past=[];
    L.slice(0,cur).forEach(function(s){micro(s).forEach(function(x){past.push(x);});});
    var span=Math.max(1,(Date.now()-m.start)*.8),gap=span/Math.max(1,past.length);past.forEach(function(x,i){push(S,x,'ok',m.start+i*gap);});}
  S.m=m;
  if(cur!==S.cur){if(S.cur>=0&&L[S.cur]){var mm=micro(L[S.cur]);S.lines.forEach(function(l){if(l.st==='run')l.st='ok';});mm.slice(S.shown).forEach(function(x){push(S,x,'ok');});}
    S.cur=cur;S.shown=0;S.typed=RM.matches?1e4:0;if(cur>=0)advance(S);}
  return S;}
function advance(S){var s=(S.m.steps||[])[S.cur];if(!s)return;var mm=micro(s);
  if(S.shown<mm.length){S.lines.forEach(function(l){if(l.st==='run')l.st='ok';});push(S,mm[S.shown],'run');S.shown++;}
  else if(S.m.demo&&s.k==='action')S.words+=14+Math.floor(Math.random()*26);}
function total(m,a){var P=window.ttDfFlow&&ttDfFlow.playbook?ttDfFlow.playbook(a.k).length:0;return Math.max((m.steps||[]).length+(m.demo?0:1),P,m.demo?7:0);}
function feed(S){var L=S.lines.slice(-5),n=Date.now();
  return L.map(function(l){var ic=l.img?'<img src="'+esc(l.img)+'" alt="" loading=lazy>':l.dom?'<img src="'+esc(favi(l.dom))+'" alt="" loading=lazy>':'<i></i>';
    return '<li data-st='+l.st+(n-l.at<700?' class=is-new':'')+'><time class=tabular-nums>'+hms(l.at)+'</time><span class=tt-dfl-ic>'+ic+'</span><span class=tt-dfl-t>'+esc(l.t)+'</span><span class=tt-dfl-s aria-hidden=true></span></li>';}).join('');}
function foot(S){var dom={},cites=0;S.lines.forEach(function(l){if(l.dom)dom[l.dom]=1;cites+=l.cites;});var D=Object.keys(dom),done=Math.max(0,S.cur);
  var ct=[[done,done===1?'step done':'steps done']];if(D.length)ct.push([D.length,D.length===1?'source read':'sources read']);if(cites)ct.push([cites,'citations']);if(S.words)ct.push([S.words.toLocaleString('en-US'),'words']);
  return '<span class=tt-dfl-src>'+D.slice(-6).map(function(x){return '<img src="'+esc(favi(x))+'" alt="" title="'+esc(x)+'" loading=lazy>';}).join('')+'</span>'+
    '<span class=tt-dfl-ct>'+ct.map(function(c){return '<span><b class=tabular-nums>'+c[0]+'</b> '+c[1]+'</span>';}).join('')+'</span>';}
function consoleHtml(m,a){var S=sync(m),N=total(m,a),cur=S.cur,s=(m.steps||[])[cur]||{t:''},txt=s.t||'';
  var bar='';for(var i=0;i<N;i++)bar+='<i'+(i<cur?' data-on':i===cur?' data-run':'')+'></i>';
  return '<div class=tt-dfl data-mid="'+esc(m.id)+'" aria-label="Live work of the '+esc(a.n)+'">'+
    '<div class=tt-dfl-hd><span class=tt-dfl-live><i></i>Live</span><span class=tt-dfl-who>'+esc(a.n)+' at work'+(m.demo?' · demo':'')+'</span><span class=tt-dfl-el>'+up(m.start)+'</span></div>'+
    '<div class=tt-dfl-bar style="--n:'+N+'">'+bar+'</div><p class="tt-dfl-step tabular-nums">Step '+(cur+1)+' of '+N+'</p>'+
    '<p class=tt-dfl-now aria-live=polite><span>'+esc(txt.slice(0,S.typed))+'</span><i class=tt-dfl-caret aria-hidden=true></i></p>'+
    '<ol class=tt-dfl-feed>'+feed(S)+'</ol><div class=tt-dfl-ft>'+foot(S)+'</div></div>';}
// the feed moves on its own, a line at a time
setInterval(function(){if(d.hidden)return;[].forEach.call(d.querySelectorAll('.tt-dfl[data-mid]'),function(el){var S=LIVE[el.getAttribute('data-mid')];if(!S)return;advance(S);
  var f=el.querySelector('.tt-dfl-feed'),ft=el.querySelector('.tt-dfl-ft');if(f)f.innerHTML=feed(S);if(ft)ft.innerHTML=foot(S);});},1600);
// the current step types itself out
setInterval(function(){[].forEach.call(d.querySelectorAll('.tt-dfl[data-mid]'),function(el){var S=LIVE[el.getAttribute('data-mid')];if(!S)return;var s=(S.m.steps||[])[S.cur],t=s?s.t:'';
  if(S.typed>=t.length){el.setAttribute('data-typed','');return;}S.typed+=2;el.removeAttribute('data-typed');var sp=el.querySelector('.tt-dfl-now>span');if(sp)sp.textContent=t.slice(0,S.typed);});},32);
window.ttDfLive={cd:cd,up:up,console:consoleHtml,clock:clock};
})();
