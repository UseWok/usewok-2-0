(function(){
// Strategy, sources and recommendations for the Focus tab. The Mail layout owns the historical chart.
// Every figure comes from the workspace's own records; a panel without data is not drawn.
var ST=window.ttST;if(!ST)return;
var h=ST.h,esc=h.esc,d=document;
function SV(p){return '<svg viewBox="0 0 18 18" width=14 height=14 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={hist:SV('<path d="M2.75 15.25h12.5"/><path d="M5 12.25v-3.5M9 12.25v-7.5M13 12.25v-5"/>'),donut:SV('<circle cx="9" cy="9" r="6.25"/><circle cx="9" cy="9" r="2.75"/><path d="M9 2.75v3.5"/>'),
  bars:SV('<path d="M3.75 15.25v-5M7.25 15.25V4.75M10.75 15.25v-7M14.25 15.25V7.5"/>'),list:SV('<path d="M3 4.75h12M3 9h8.5M3 13.25h5"/>'),
  target:SV('<circle cx="9" cy="9" r="6.25"/><circle cx="9" cy="9" r="3"/><circle cx="9" cy="9" r=".5"/>'),flag:SV('<path d="M3.75 15.75V3M3.75 3.25h9l-1.75 3 1.75 3h-9"/>'),
  ok:SV('<path d="M4 9.5l3 3 7-7.5"/>'),dot:SV('<circle cx="9" cy="9" r="2.5"/>')};
var COL=['var(--sn-1)','var(--sn-2)','var(--sn-3)','var(--sn-4)','var(--sn-5)','var(--sn-o)'];
function k1(v){return v>=1e3?(Math.round(v/100)/10+'K').replace('.0K','K'):String(v);}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function panel(t,ic,right,body,cls){return '<section class="tt-sn-p'+(cls?' '+cls:'')+'"><div class=tt-sn-ph><span class=tt-sn-pt>'+ic+'<h2>'+esc(t)+'</h2></span>'+(right||'')+'</div>'+body+'</section>';}

// ---------- the facts of one content ----------
function facts(c,D){var prompts=Array.from(new Set((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;}).filter(Boolean)));
  var cites=D.citesOf[c.id]||[],won=new Set(cites.map(function(s){return s.prompt;}));
  var engines=Array.from(new Set((D.sources||[]).map(function(s){return s.engine;}).filter(Boolean)));
  var byEngine={};cites.forEach(function(s){if(s.engine)byEngine[s.engine]=(byEngine[s.engine]||0)+1;});
  var values=(c.presence_series||[]).filter(Number.isFinite),now=Number.isFinite(c.presence_after)?c.presence_after:values[values.length-1];
  var own=new Map();(D.sources||[]).forEach(function(s){if(!s.is_own&&s.domain&&prompts.indexOf(s.prompt)>=0)own.set(s.domain,(own.get(s.domain)||0)+1);});
  return {prompts:prompts,cites:cites,covered:prompts.filter(function(p){return won.has(p);}),gap:prompts.filter(function(p){return !won.has(p);}),engines:engines,byEngine:byEngine,
    values:values,now:now,before:c.presence_before,owners:Array.from(own).sort(function(a,b){return b[1]-a[1]||a[0].localeCompare(b[0]);})};}

// ---------- Strategy: why this content exists, line by line from its records ----------
function strategy(c,D,F,kind){var rows=[],kw=c.keywords||[],pubs=D.pubsOf[c.id]||[],own=F.owners;
  if(own.length)rows.push([IC.flag,'Gap','On these questions, assistants cite '+own.slice(0,3).map(function(r){return r[0];}).join(', ')+(own.length>3?' and '+(own.length-3)+' more':'')+'. This '+kind+' gives them a direct, first-hand answer to cite instead.']);
  if(c.slice)rows.push([IC.target,'Audience',c.slice]);
  if(kw.length)rows.push([IC.list,'Editorial angle',kw.join(' · ')]);
  if(pubs.length)rows.push([IC.bars,'Distribution',pubs.map(function(p){return h.platformName(p.platform)+(p.canonical?' (canonical)':'');}).join(' · ')]);
  if(Number.isFinite(F.before))rows.push([IC.hist,'Starting point',Math.round(F.before)+'% presence on tracked prompts before publication'+(Number.isFinite(F.now)?', '+Math.round(F.now)+'% now':'')+'.']);
  if(!rows.length&&!F.prompts.length)return '';
  var goal=F.prompts.length?'Become the source AI assistants cite on '+plural(F.prompts.length,'buyer question')+(c.slice?' asked by '+c.slice:'')+'.':'';
  return panel('Why this '+kind+' was made',IC.target,F.prompts.length?'<span class=tt-fx-pill>'+F.covered.length+'/'+F.prompts.length+' won</span>':'',
    (goal?'<p class=tt-fx-goal>'+esc(goal)+'</p>':'')+'<dl class=tt-fx-why>'+rows.map(function(r,i){return '<div style="--i:'+i+'"><dt>'+r[0]+'<span>'+esc(r[1])+'</span></dt><dd>'+esc(r[2])+'</dd></div>';}).join('')+'</dl>');}

// ---------- donut (Sentiment's Tone Mix) ----------
function pol(r,a){return [70+r*Math.cos(a),70+r*Math.sin(a)];}
function f2(p){return p[0].toFixed(2)+','+p[1].toFixed(2);}
function sector(a0,a1,R,r,c){var da=a1-a0;c=Math.max(.01,Math.min(c,(R-r)/2,da*r/2*.9));var to=Math.asin(c/(R-c)),ti=Math.asin(c/(r+c)),ro=Math.sqrt((R-c)*(R-c)-c*c),ri=Math.sqrt((r+c)*(r+c)-c*c);
  return 'M'+f2(pol(ro,a0))+'A'+c+','+c+' 0 0 1 '+f2(pol(R,a0+to))+'A'+R+','+R+' 0 '+(da-2*to>Math.PI?1:0)+' 1 '+f2(pol(R,a1-to))+'A'+c+','+c+' 0 0 1 '+f2(pol(ro,a1))+
    'L'+f2(pol(ri,a1))+'A'+c+','+c+' 0 0 1 '+f2(pol(r,a1-ti))+'A'+r+','+r+' 0 '+(da-2*ti>Math.PI?1:0)+' 0 '+f2(pol(r,a0+ti))+'A'+c+','+c+' 0 0 1 '+f2(pol(ri,a0))+'Z';}
function donut(items,center,label){var tot=items.reduce(function(s,x){return s+x[1];},0)||1,a=0,pad=items.length>1?.028:0,g='';
  if(items.length===1)g='<circle cx=70 cy=70 r=56 fill=none stroke="'+items[0][2]+'" stroke-width=18 class=tt-sn-sl data-i=0></circle>';
  else items.forEach(function(x,i){var da=x[1]/tot*Math.PI*2;if(da>pad*2.2)g+='<path class=tt-sn-sl data-i='+i+' fill="'+x[2]+'" d="'+sector(a+pad,a+da-pad,65,47,4)+'"></path>';a+=da;});
  return '<div class=tt-sn-dn><div class=tt-sn-dn__c><svg viewBox="0 0 140 140" aria-hidden=true>'+g+'</svg><span><b>'+center+'</b><small>'+label+'</small></span></div>'+
    '<ul class=tt-sn-lg>'+items.map(function(x,i){return '<li><button type=button data-i='+i+'><i style="background:'+x[2]+'"></i>'+(x[3]?'<img class=tt-fx-lg src="'+esc(x[3])+'" alt="">':'')+'<span>'+esc(x[0])+'</span><em>'+Math.round(x[1]/tot*100)+'%</em></button></li>';}).join('')+'</ul></div>';}
function byEngine(F){var K=Object.keys(F.byEngine).sort(function(a,b){return F.byEngine[b]-F.byEngine[a];});if(!K.length)return '';
  var top=K.slice(0,5),rest=K.slice(5).reduce(function(s,k){return s+F.byEngine[k];},0);
  return panel('Citations by assistant',IC.donut,'',donut(top.map(function(k,i){return [h.engineName(k),F.byEngine[k],COL[i],h.engineLogo(k)];}).concat(rest?[['Other assistants',rest,COL[5]]]:[]),k1(F.cites.length),'Citations'));}

// ---------- coverage per assistant (Sentiment's Tone by assistant) ----------
function coverage(F){if(!F.prompts.length||!F.cites.length)return '';
  var L=F.engines.map(function(e){var won=new Set(F.cites.filter(function(s){return s.engine===e;}).map(function(s){return s.prompt;}));return {e:e,p:Math.round(won.size/F.prompts.length*100),n:won.size};})
    .filter(function(x){return h.engineLogo(x.e);}).sort(function(a,b){return b.p-a.p;}).slice(0,8);
  if(!L.length||!L[0].p)return '';
  return panel('Questions won by assistant',IC.bars,'<span class=tt-sn-pt style="font-weight:400;opacity:.7">Share of '+plural(F.prompts.length,'question')+'</span>','<div class=tt-sn-pat><div class=tt-sn-pat__a>'+L.map(function(x,i){var l=((i+.5)/L.length*100).toFixed(2)+'%';
    return '<span class=tt-sn-pb'+(i===0?' data-top':'')+' style="left:'+l+';height:'+Math.max(2,x.p)+'%;--i:'+i+'" title="'+esc(h.engineName(x.e))+': cites this content on '+x.n+' of '+F.prompts.length+' questions"><em>'+x.p+'%</em></span>'+
      '<span class=tt-sn-px style="left:'+l+'" title="'+esc(h.engineName(x.e))+'"><img src="'+esc(h.engineLogo(x.e))+'" alt="'+esc(h.engineName(x.e))+'"></span>';}).join('')+'</div></div>');}

// ---------- rankings (Strengths' Trait ranking) ----------
function rank(rows){var mx=Math.max.apply(0,rows.map(function(r){return r.v;}).concat([1]));
  return '<div class="tt-sg-rk tt-fx-rk">'+rows.map(function(r,i){return '<div class=tt-sg-rk__r style="--i:'+i+'" title="'+esc(r.t||r.l)+'"><span class=tt-sg-rk__f style="width:'+Math.max(r.v?4:0,r.v/mx*100).toFixed(1)+'%"'+(r.hi?' data-hi':'')+'></span>'+
    '<span class=tt-sg-rk__n>'+r.ic+'<span>'+esc(r.l)+'</span></span><span class=tt-sg-rk__v>'+esc(r.s)+'</span></div>';}).join('')+'</div>';}
function rivals(F){if(!F.owners.length)return '';
  return panel('Who owns these questions today',IC.flag,'<span class=tt-sn-pt style="font-weight:400;opacity:.7">'+plural(F.owners.length,'site')+'</span>',
    rank(F.owners.slice(0,7).map(function(r){return {l:r[0],v:r[1],s:plural(r[1],'citation'),ic:'<img class=tt-fx-fav src="'+esc(h.favicon(r[0]))+'" alt="" data-ini="'+esc(r[0].charAt(0).toUpperCase())+'">'};})));}
function questions(F){if(!F.prompts.length)return '';var n={};F.cites.forEach(function(s){n[s.prompt]=(n[s.prompt]||0)+1;});
  var L=F.prompts.slice().sort(function(a,b){return (n[b]||0)-(n[a]||0);}).slice(0,8);
  return panel('Buyer questions targeted',IC.list,'<span class=tt-sn-pt style="font-weight:400;opacity:.7">'+F.covered.length+' of '+F.prompts.length+' cited</span>',
    rank(L.map(function(p){var v=n[p]||0;return {l:p,t:p,v:v,hi:v>0,s:v?plural(v,'citation'):'Open',ic:'<i class=tt-fx-q data-on='+(v>0)+'>'+(v?IC.ok:IC.dot)+'</i>'};})));}

function next(F,D,kind){if(!F.prompts.length)return '';var src=F.owners[0]&&F.owners[0][0],t;
  var ex=src&&(D.sources||[]).find(function(s){return !s.is_own&&s.domain===src&&F.gap.indexOf(s.prompt)>=0;});
  if(ex)t='Compare the passage answering “'+ex.prompt+'” on '+src+' with this '+kind+', then add the direct answer or first-hand evidence it lacks.';
  else if(F.gap.length)t='Check “'+F.gap[0]+'” after the next scan: this '+kind+' is not cited on it yet.';
  else t='Every targeted question cites this '+kind+'. Recheck after the next scan to confirm it holds.';
  return panel('Next move',IC.target,'','<p class=tt-fx-next>'+esc(t)+'</p>');}

function view(c,D){var F=facts(c,D),kind=c.kind==='post'?'post':'article',w=d.createElement('div');
  w.className='tt-sn tt-fx2';
  var r2=byEngine(F)+coverage(F),r3=rivals(F)+questions(F);
  w.innerHTML=strategy(c,D,F,kind)+(r2?'<div class=tt-sn-r2>'+r2+'</div>':'')+(r3?'<div class=tt-sn-r2>'+r3+'</div>':'')+next(F,D,kind);
  return w.children.length?[w]:[];}

// ---------- interactions ----------
d.addEventListener('error',function(e){var im=e.target;if(!im||!im.classList||!im.classList.contains('tt-fx-fav'))return;var s=d.createElement('span');s.className='tt-fx-ini';s.textContent=im.getAttribute('data-ini')||'?';im.replaceWith(s);},true);

// the only chart outside Focus: where this content sits among all the workspace's contents
function node(html){var w=d.createElement('div');w.className='tt-fx';w.innerHTML=html;return w;}
function extra(tab,c,D){var Z=ST.viz;if(!Z||tab!=='more')return [];
  var pts=D.contents.map(function(x){var y=Number.isFinite(x.presence_after)?x.presence_after:((x.presence_series||[]).filter(Number.isFinite).pop());
    return {x:(D.citesOf[x.id]||[]).length,y:Number.isFinite(y)?y:0,label:x.title,id:x.id,me:x.id===c.id};});
  if(pts.length<2)return [];
  return [node(Z.card({k:'Workspace',t:'Where this content sits',note:'<span class="tt-fx-leg" data-p><i></i>This content</span>',body:Z.scatter(pts,{label:'Citations and presence of every content'}),foot:'<span class="tt-vz-hint">Citations across, presence up. Click a dot to open that content.</span>'}))];}
ST.focus={view:view,extra:extra};
})();
