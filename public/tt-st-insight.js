(function(){
// Strategist drawer: the Performance tab (presence and citation curves with the shared dark value card, a donut of
// the engines citing the content) and the "Why this content" tab (the reason it was planned, its prompts, the sites
// AI cited instead and what each AI agent did). Built from the workspace's own records, with the drawer's own pieces.
var ST=window.ttST;if(!ST||ST.insight)return;var h=ST.h,d=document,DAY=864e5,PURPLE='#a594ff';
var COLOR={chatgpt:'#10a37f',perplexity:'#20808d',gemini:'#4285f4',claude:'#d97757',copilot:'#0078d4',grok:'#8b8b93',deepseek:'#4d6bfe',google:'#f4b400'};
var css=d.createElement('style');css.textContent=
  '.tt-si-ch{position:relative;height:150px;margin:6px 0 2px}'+
  '.tt-si-p{margin:0;font-size:13.5px;line-height:1.55;color:var(--foreground);text-wrap:pretty}.tt-si-p+.tt-si-p{margin-top:8px}.tt-si-p b{font-weight:600}'+
  '.tt-si-donut{display:flex;align-items:center;gap:20px;padding:6px 0 2px}'+
  '.tt-si-donut svg{flex:none;width:132px;height:132px;overflow:visible}.tt-si-donut circle[data-k]{cursor:pointer;transition:opacity .15s}'+
  '.tt-si-donut[data-f] circle[data-k]:not([data-on]){opacity:.25}'+
  '.tt-si-donut__c{font:600 22px/1 var(--default-font-family,Inter,system-ui,sans-serif);fill:var(--foreground)}.tt-si-donut__s{font:500 11px/1 var(--default-font-family,Inter,system-ui,sans-serif);fill:var(--muted-foreground)}'+
  '.tt-si-leg{display:flex;flex:1;min-width:0;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none}'+
  '.tt-si-leg li{display:flex;align-items:center;gap:8px;min-width:0;padding:4px 6px;border-radius:8px;font-size:13px;cursor:default}'+
  '.tt-si-leg li[data-on]{background:color-mix(in oklch,var(--foreground) 5%,transparent)}'+
  '.tt-si-leg img{width:16px;height:16px;flex:none;padding:2px;box-sizing:border-box;border-radius:4px;background:#fff;object-fit:contain;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 10%,transparent)}'+
  '.tt-si-leg span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-si-leg b{font-weight:600;font-variant-numeric:tabular-nums}'+
  '.tt-si-leg i{width:8px;height:8px;flex:none;border-radius:2px}'+
  '.tt-si-fav{width:14px;height:14px;border-radius:3px;background:#fff;object-fit:contain}'+
  '@media (max-width:420px){.tt-si-donut{flex-direction:column;align-items:stretch}.tt-si-donut svg{align-self:center}}'+
  // the donut draws itself and its legend fades in each time the tab opens, like the curves
  '.tt-si-donut circle[data-k]{animation:ttSiArc .9s cubic-bezier(.22,1,.36,1) both}.tt-si-leg li{animation:ttSiIn .32s cubic-bezier(.22,1,.36,1) both}'+
  '.tt-si-leg li:nth-child(2){animation-delay:60ms}.tt-si-leg li:nth-child(3){animation-delay:120ms}.tt-si-leg li:nth-child(n+4){animation-delay:180ms}'+
  '@keyframes ttSiArc{from{stroke-dasharray:0 400}}@keyframes ttSiIn{from{opacity:0;transform:translateY(4px)}}'+
  '@media (prefers-reduced-motion:reduce){.tt-si-donut circle[data-k],.tt-si-leg li{animation:none}}';
d.head.appendChild(css);

function el(tag,cls,text){var n=d.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function logoImg(e){var u=h.engineLogo(e);return u?'<img src="'+h.esc(u)+'" alt="" decoding="async">':'';}
function pct(v){return typeof v==='number'&&isFinite(v)?Math.round(v)+'%':'';}
function uniq(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i;});}
function promptsOf(c,D){return uniq((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;}));}
function rivalsOf(c,D){var ps=promptsOf(c,D);return (D.sources||[]).filter(function(s){return !s.is_own&&s.domain&&ps.indexOf(s.prompt)>=0;});}
// a chart mounted once its box is in the page, so it knows its width
function chart(o){var box=el('div','tt-si-ch');requestAnimationFrame(function(){if(box.isConnected)window.ttChart.mount(box,o);else setTimeout(function(){if(box.isConnected)window.ttChart.mount(box,o);},60);});return box;}
function presencePoints(c){var now=Date.now(),pub=Date.parse(c.published_at)||now,ser=(c.presence_series||[]).filter(function(v){return typeof v==='number'&&isFinite(v);}),pts=[];
  if(ser.length>1){pts=ser.map(function(v,i){return [pub+i*7*DAY,v];});var shift=pts[pts.length-1][0]-now;if(shift>0)pts.forEach(function(p){p[0]-=shift;});}
  else if(typeof c.presence_after==='number')pts=[[pub,c.presence_after],[now,c.presence_after]];
  return pts;}

// ---------- donut of the engines citing the content, read by hovering a slice or a legend line ----------
var tip=null;
function showTip(x,y,name,val,color){if(!tip){tip=el('div','tt-ch-tip');tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  tip.innerHTML='<div class="tt-ch-tip__r"><span class="tt-ch-tip__d" style="background:'+color+'"></span><span class="tt-ch-tip__n"></span><span class="tt-ch-tip__v"></span></div>';
  tip.querySelector('.tt-ch-tip__n').textContent=name;tip.querySelector('.tt-ch-tip__v').textContent=val;tip.setAttribute('data-on','');
  var w=tip.offsetWidth,hh=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=Math.max(8,y-hh-12)+'px';}
function hideTip(){if(tip)tip.removeAttribute('data-on');}
function donut(cites){var by={};cites.forEach(function(s){by[s.engine]=(by[s.engine]||0)+1;});
  var keys=Object.keys(by).sort(function(a,b){return by[b]-by[a];}),total=cites.length,R=52,C=2*Math.PI*R,off=0,gap=keys.length>1?2:0;
  var wrap=el('div','tt-si-donut'),svg='<svg viewBox="0 0 132 132" role="img" aria-label="Citations by AI engine"><circle cx="66" cy="66" r="'+R+'" fill="none" stroke="color-mix(in oklch,var(--foreground) 7%,transparent)" stroke-width="14"></circle>';
  keys.forEach(function(k){var len=C*by[k]/total;svg+='<circle data-k="'+h.esc(k)+'" cx="66" cy="66" r="'+R+'" fill="none" stroke="'+(COLOR[k]||PURPLE)+'" stroke-width="14" stroke-dasharray="'+Math.max(0,len-gap)+' '+(C-Math.max(0,len-gap))+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 66 66)"></circle>';off+=len;});
  svg+='<text x="66" y="66" text-anchor="middle" class="tt-si-donut__c">'+total+'</text><text x="66" y="84" text-anchor="middle" class="tt-si-donut__s">'+(total===1?'citation':'citations')+'</text></svg>';
  wrap.innerHTML=svg;var ul=el('ul','tt-si-leg');
  keys.forEach(function(k){var li=el('li');li.setAttribute('data-k',k);li.innerHTML='<i style="background:'+(COLOR[k]||PURPLE)+'"></i>'+logoImg(k)+'<span></span><b></b>';
    li.querySelector('span').textContent=h.engineName(k);li.querySelector('b').textContent=Math.round(by[k]*100/total)+'%';ul.appendChild(li);});
  wrap.appendChild(ul);
  function focus(k,e){wrap.toggleAttribute('data-f',!!k);[].forEach.call(wrap.querySelectorAll('[data-k]'),function(n){n.toggleAttribute('data-on',n.getAttribute('data-k')===k);});
    if(!k){hideTip();return;}var r=(e&&e.target.closest('circle')?{left:e.clientX,top:e.clientY,width:0}:e.target.closest('li').getBoundingClientRect());
    showTip(r.left+r.width/2,r.top,h.engineName(k),by[k]+(by[k]===1?' citation':' citations')+' · '+Math.round(by[k]*100/total)+'%',COLOR[k]||PURPLE);}
  wrap.addEventListener('pointermove',function(e){var n=e.target.closest('[data-k]');focus(n?n.getAttribute('data-k'):null,e);});
  wrap.addEventListener('pointerleave',function(){focus(null);});
  return wrap;}


// ---------- Why this content ----------
function why(c,D,K){var out=[],ps=promptsOf(c,D),cites=D.citesOf[c.id]||[],riv=rivalsOf(c,D);
  var byDom={};riv.forEach(function(s){var x=byDom[s.domain]||(byDom[s.domain]={n:0,eng:[]});x.n++;if(x.eng.indexOf(s.engine)<0)x.eng.push(s.engine);});
  var doms=Object.keys(byDom).sort(function(a,b){return byDom[b].n-byDom[a].n;});
  // the reason, in plain words, from the records
  var a=K.section('Why this content'),box=el('div');box.style.padding='2px 0 4px';
  var p1=el('p','tt-si-p');p1.innerHTML='It was planned to win <b></b> buyer '+(ps.length===1?'question':'questions')+(c.slice?' for <b></b>':'')+'.';
  var bs=p1.querySelectorAll('b');bs[0].textContent=String(ps.length);if(bs[1])bs[1].textContent=c.slice;box.appendChild(p1);
  if(typeof c.presence_before==='number'){var p2=el('p','tt-si-p');p2.innerHTML='Before it, AI answers named your brand in only <b></b> of these prompts'+(doms.length?', and cited <b></b> instead.':'.');
    var b2=p2.querySelectorAll('b');b2[0].textContent=pct(c.presence_before);if(b2[1])b2[1].textContent=doms.slice(0,2).join(' and ');box.appendChild(p2);}
  else if(doms.length){var p3=el('p','tt-si-p');p3.innerHTML='On these prompts, AI answers cite <b></b> instead of your brand.';p3.querySelector('b').textContent=doms.slice(0,2).join(' and ');box.appendChild(p3);}
  if((c.keywords||[]).length){var p4=el('p','tt-si-p');p4.innerHTML='It covers <b></b>, the words these answers are built on.';p4.querySelector('b').textContent=c.keywords.slice(0,4).join(', ');box.appendChild(p4);}
  a.list.appendChild(box);out.push(a.el);
  // prompts and the engines that already cite the content for each
  var b=K.section('Prompts');
  if(ps.length)b.list.appendChild(K.facts(ps.map(function(p){var eng=uniq(cites.filter(function(s){return s.prompt===p;}).map(function(s){return s.engine;}));
    return K.row(K.svg('chat'),p,eng.length?K.logos(eng):'Not cited yet');}),true));
  else b.list.appendChild(K.facts([K.row(K.svg('chat'),'Prompts','')],true));out.push(b.el);
  // who AI cited instead
  var e=K.section('Cited instead');
  if(doms.length)e.list.appendChild(K.facts(doms.slice(0,8).map(function(dm){var x=byDom[dm],v=d.createElement('span');v.style.cssText='display:inline-flex;align-items:center;gap:8px';
    v.appendChild(el('span',null,x.n+(x.n===1?' citation':' citations')));var lg=K.logos(x.eng);if(lg)v.appendChild(lg);
    return K.row('<img class="tt-si-fav" src="'+h.esc(h.favicon(dm))+'" alt="" decoding="async">',dm,v);}),true));
  else e.list.appendChild(K.facts([K.row(K.svg('quote'),'No other site cited for these prompts yet','')],true));out.push(e.el);
  // what each AI agent did
  var engs=uniq((D.sources||[]).filter(function(s){return ps.indexOf(s.prompt)>=0||s.content_id===c.id;}).map(function(s){return s.engine;}));
  var g=K.section('What each AI agent did');
  if(engs.length)g.list.appendChild(K.facts(engs.map(function(en){var mine=cites.filter(function(s){return s.engine===en;}),other=riv.filter(function(s){return s.engine===en;}),v;
    if(mine.length){var first=mine.map(function(s){return s.scanned_at;}).sort()[0];v='Cited it '+mine.length+(mine.length===1?' time':' times')+(first?' · first on '+h.day(first):'');}
    else if(other.length)v='Cited '+uniq(other.map(function(s){return s.domain;})).slice(0,2).join(', ')+' instead';
    else v='No answer scanned yet';
    return K.row(logoImg(en)||K.svg('spark'),h.engineName(en),v);}),true));
  else g.list.appendChild(K.facts([K.row(K.svg('spark'),'No AI answer scanned for these prompts yet','')],true));out.push(g.el);
  return out;}

ST.insight={why:why};
})();
