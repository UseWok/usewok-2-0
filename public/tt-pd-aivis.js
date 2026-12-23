(function(){
// Explorer › prompt panel › Overview: "Visibility by assistant". One curve per AI assistant on the same chart, the share
// of its answers to this prompt that name the brand (3-day rolling, last 14 days). Each assistant can be shown or hidden;
// hovering a day lists every assistant's figure. Read only from the stored answers of the prompt: nothing is estimated.
if(window.ttPdAiVis)return;
var d=document,DAY=864e5,N=14,WIN=3,VW=600,VH=180;
var COL={chatgpt:'#10a37f',gemini:'#4285f4',claude:'#d97757',perplexity:'#20b8cd',google:'#ea4335',copilot:'#0078d4',grok:'#71717a'};
var PRE=[['google',/^(google-ai-mode|ai-mode|google-ai)/],['chatgpt',/^(gpt-|o[134]-|chatgpt)/],['gemini',/^gemini-/],['copilot',/^copilot/],['grok',/^grok-/],['perplexity',/^sonar/],['claude',/^claude-/]];
var off={},cur=null,tip=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function kOf(model){var n=String(model||'').split('/').pop();for(var i=0;i<PRE.length;i++)if(PRE[i][1].test(n))return PRE[i][0];return '';}
function sum(a,b){return a+b;}
function fmtDay(t,o){return new Date(t).toLocaleDateString('en-US',Object.assign({month:'short',day:'numeric',timeZone:'UTC'},o||{}));}
// every answer of the prompt: which assistant, when, and whether it named the brand
function points(D,p){var pts=[],obs=p.observations||[];
  if(obs.length)obs.forEach(function(o){var k=kOf(o.model),t=Date.parse(o.created_at||o.observed_at);
    if(k&&!isNaN(t)&&o.status==='ok'&&typeof o.mentions_brand==='boolean')pts.push({k:k,t:t,hit:o.mentions_brand?1:0});});
  else (D.models||[]).forEach(function(m){(((p.res||{})[m.k]||{}).history||[]).forEach(function(h){var t=Date.parse(h.at);
    if(!isNaN(t)&&h.v!=='u'&&h.v!=='f')pts.push({k:m.k,t:t,hit:h.v==='n'?0:1});});});
  return pts;}
function series(D,p){var pts=points(D,p);if(!pts.length)return null;
  var end=new Date(Math.max.apply(null,pts.map(function(x){return x.t;}))),last=Date.UTC(end.getUTCFullYear(),end.getUTCMonth(),end.getUTCDate()),first=last-(N-1)*DAY,cnt={};
  (D.models||[]).forEach(function(m){cnt[m.k]={a:new Array(N).fill(0),h:new Array(N).fill(0)};});
  pts.forEach(function(x){if(x.t<first||!cnt[x.k])return;var i=Math.min(N-1,Math.floor((x.t-first)/DAY));cnt[x.k].a[i]++;cnt[x.k].h[i]+=x.hit;});
  var lines=(D.models||[]).map(function(m){var c=cnt[m.k],v=[];
    for(var i=0;i<N;i++){var a=0,h=0;for(var j=Math.max(0,i-WIN+1);j<=i;j++){a+=c.a[j];h+=c.h[j];}v.push(a?h/a*100:null);}
    var A=c.a.reduce(sum,0),H=c.h.reduce(sum,0);return {k:m.k,n:m.n,c:COL[m.k]||'#a594ff',v:v,avg:A?Math.round(H/A*100):null};}).filter(function(l){return l.avg!=null;});
  return lines.length?{first:first,lines:lines}:null;}
function X(i){return i/(N-1)*VW;}
function Y(v){return 4+(1-v/100)*(VH-8);}
function chip(l){return '<button type=button class=tt-pd-avb data-aiv-k="'+esc(l.k)+'" aria-pressed="'+!off[l.k]+'" style="--c:'+l.c+'" title="'+(off[l.k]?'Show ':'Hide ')+esc(l.n)+'"><i></i><span>'+esc(l.n)+'</span><b>'+l.avg+'%</b></button>';}
function body(S){var g=[0,50,100].map(function(v){var y=Y(v).toFixed(1);return '<line x1=0 x2='+VW+' y1='+y+' y2='+y+'></line>';}).join('');
  var paths=S.lines.filter(function(l){return !off[l.k];}).map(function(l){var dd='',pen=false;l.v.forEach(function(v,i){if(v==null){pen=false;return;}
      // square steps: the change happens halfway between two days, no rounded corner
      dd+=pen?'H'+((X(i-1)+X(i))/2).toFixed(1)+'V'+Y(v).toFixed(1)+'H'+X(i).toFixed(1):'M'+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true;});
    return '<path data-k="'+esc(l.k)+'" d="'+dd+'" style="stroke:'+l.c+'"></path>';}).join('');
  return '<div class=tt-pd-avc role=group aria-label="Assistants shown">'+S.lines.map(chip).join('')+'</div>'+
    '<div class=tt-pd-avp><div class=tt-pd-avy aria-hidden=true><span>100%</span><span>50%</span><span>0%</span></div>'+
    '<div class=tt-pd-avg><svg viewBox="0 0 '+VW+' '+VH+'" preserveAspectRatio=none role=img aria-label="Visibility of the brand on each assistant, per day">'+g+paths+'</svg><i class=tt-pd-avl></i></div></div>'+
    '<div class=tt-pd-avx aria-hidden=true><span>'+fmtDay(S.first)+'</span><span>'+fmtDay(S.first+Math.floor(N/2)*DAY)+'</span><span>'+fmtDay(S.first+(N-1)*DAY)+'</span></div>';}
function card(D,p,cardFn,headFn,icon){var S=series(D,p);cur={S:S};
  return cardFn('',headFn(icon,'Visibility by assistant','answer','<span class=tt-pd-hint>Last '+N+' days</span>')+
    '<div data-aiv>'+(S?body(S):'<div class=tt-pd-av-empty>No answer to this prompt yet</div>')+'</div>');}
function repaint(){var el=d.querySelector('[data-aiv]');if(el&&cur&&cur.S)el.innerHTML=body(cur.S);}
function focus(k){var g=d.querySelector('[data-aiv] .tt-pd-avg');if(!g)return;g.toggleAttribute('data-f',!!k);
  [].forEach.call(g.querySelectorAll('path'),function(pa){pa.toggleAttribute('data-on',pa.getAttribute('data-k')===k);});}
function hideTip(){if(tip)tip.removeAttribute('data-on');var g=d.querySelector('[data-aiv] .tt-pd-avg');if(g)g.removeAttribute('data-h');}
function hover(g,e){if(!cur||!cur.S)return;var r=g.getBoundingClientRect(),i=Math.max(0,Math.min(N-1,Math.round((e.clientX-r.left)/r.width*(N-1))));
  g.setAttribute('data-h','');g.querySelector('.tt-pd-avl').style.left=(i/(N-1)*100)+'%';
  var rows=cur.S.lines.filter(function(l){return !off[l.k]&&l.v[i]!=null;}).sort(function(a,b){return b.v[i]-a.v[i];});
  if(!tip){tip=d.createElement('div');tip.className='tt-cp-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  tip.innerHTML='<p>'+esc(fmtDay(cur.S.first+i*DAY,{weekday:'short'}))+'<span>'+WIN+'-day</span></p>'+(rows.length?rows.map(function(l){return '<div><i style="background:'+l.c+'"></i><span>'+esc(l.n)+'</span><b>'+Math.round(l.v[i])+'%</b></div>';}).join(''):'<div><span>No answer that day</span></div>');
  tip.setAttribute('data-on','');var px=r.left+i/(N-1)*r.width,tw=tip.offsetWidth,th=tip.offsetHeight;
  tip.style.left=Math.max(8,px+14+tw>innerWidth-8?px-14-tw:px+14)+'px';tip.style.top=Math.max(8,Math.min(innerHeight-th-8,e.clientY-th/2))+'px';}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-aiv-k]');if(!b||!cur||!cur.S)return;e.stopPropagation();
  var k=b.getAttribute('data-aiv-k');if(off[k])delete off[k];else off[k]=1;if(cur.S.lines.every(function(l){return off[l.k];}))off={};repaint();},true);
d.addEventListener('pointermove',function(e){var t=e.target;if(!t.closest)return;var g=t.closest('[data-aiv] .tt-pd-avg');if(g){hover(g,e);return;}
  if(tip&&tip.hasAttribute('data-on'))hideTip();var b=t.closest('[data-aiv-k]');focus(b?b.getAttribute('data-aiv-k'):null);});
addEventListener('scroll',hideTip,true);
var st=d.createElement('style');st.textContent=
  '.tt-pd-avc{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 14px}'+
  '.tt-pd-avb{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:999px;background:var(--muted);font-size:12px;font-weight:500;color:var(--foreground);cursor:pointer;transition:opacity .15s,background-color .15s}'+
  '@media (hover:hover){.tt-pd-avb:hover{background:color-mix(in oklch,var(--foreground) 9%,var(--muted))}}'+
  '.tt-pd-avb i{width:8px;height:8px;border-radius:50%;background:var(--c)}'+
  '.tt-pd-avb b{font-weight:600;font-variant-numeric:tabular-nums;color:var(--muted-foreground)}'+
  '.tt-pd-avb[aria-pressed=false]{opacity:.45}.tt-pd-avb[aria-pressed=false] i{background:transparent;box-shadow:inset 0 0 0 1.5px var(--muted-foreground)}'+
  '.tt-pd-avb:focus-visible{outline:2px solid var(--ring);outline-offset:1px}'+
  '.tt-pd-avp{display:flex;gap:8px;height:180px}'+
  '.tt-pd-avy{flex:none;display:flex;flex-direction:column;justify-content:space-between;width:32px;padding:0;font-size:11px;line-height:1;text-align:right;color:var(--muted-foreground);font-variant-numeric:tabular-nums}'+
  '.tt-pd-avg{position:relative;flex:1;min-width:0;cursor:crosshair}'+
  '.tt-pd-avg svg{display:block;width:100%;height:100%;overflow:visible}'+
  '.tt-pd-avg line{stroke:var(--border);stroke-width:1;stroke-dasharray:3 4;vector-effect:non-scaling-stroke}'+
  '.tt-pd-avg path{fill:none;stroke-width:2;stroke-linecap:square;stroke-linejoin:miter;vector-effect:non-scaling-stroke;transition:opacity .15s}'+
  '.tt-pd-avg[data-f] path{opacity:.18}.tt-pd-avg[data-f] path[data-on]{opacity:1}'+
  '.tt-pd-avl{position:absolute;top:0;bottom:0;width:1px;background:color-mix(in oklch,var(--foreground) 35%,transparent);opacity:0;pointer-events:none}'+
  '.tt-pd-avg[data-h] .tt-pd-avl{opacity:1}'+
  '.tt-pd-avx{display:flex;justify-content:space-between;margin:8px 0 0 40px;font-size:11px;color:var(--muted-foreground);font-variant-numeric:tabular-nums}'+
  '.tt-pd-av-empty{padding:32px 0;text-align:center;font-size:13px;color:var(--muted-foreground)}'+
  '@media (prefers-reduced-motion:reduce){.tt-pd-avb,.tt-pd-avg path{transition:none}}';
d.head.appendChild(st);
window.ttPdAiVis={card:card};
})();
