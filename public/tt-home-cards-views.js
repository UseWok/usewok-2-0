(function(){
// Home cards: what the agents did, what it changed, and who they changed it against, from the workspace's records only.
// No fixed sentence, figure, logo or date anywhere: every card reads the records and redraws when they move.
// Every card fills its 304px square (a main visual that grows, then its figures and its footer); nothing is pinned
// with empty space above it. Data colours come from the card's own palette tokens (--hc-c1 … --hc-c5), never from hex
// written in this file: the palette is the rose / violet / amber direction of the interface.
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function icon(k){return window.ttDfIcons?ttDfIcons.svg(k):'';}
function M(){return window.ttDfModel||{agents:[],names:{},logos:{}};}
function agent(k,D){var A=(D.model&&D.model.agents)||M().agents;return A.filter(function(a){return a.k===k;})[0]||{k:k,n:k};}
function C(i){return 'var(--hc-c'+((i%6)+1)+')';}
function ago(t){var s=Math.max(0,(Date.now()-t)/1000);return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':Math.round(s/86400)+' d ago';}
function until(t){var s=Math.max(0,(t-Date.now())/1000),h=Math.floor(s/3600),m=Math.round((s%3600)/60);return h?h+'h '+(m<10?'0':'')+m+'m':m+' min';}
function when(iso){var t=Date.parse(iso);if(!t)return '';var dd=new Date(t),today=new Date().toDateString()===dd.toDateString();
  return (today?'today':dd.toLocaleDateString('en-US',{month:'short',day:'numeric'}))+' '+dd.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});}
function sod(t){var x=new Date(t);x.setHours(0,0,0,0);return x.getTime();}
function day(t){return new Date(t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});}
function sk(n){var h='<div class=hc-sk>';for(var i=0;i<n;i++)h+='<i style="width:'+(92-i*15)+'%"></i>';return h+'</div>';}
function empty(t){return '<p class=hc-empty>'+esc(t)+'</p>';}
function foot(t){return '<footer class=hc-f>'+t+'</footer>';}

// The hover window of every chart of the cards: the app's dark card (same as the Explorer charts), built from the
// day's own figures. TIP[key][index] = {h: the day, rows: [[colour, label, value]]}.
var TIP={};
function tipHtml(t){return '<h4>'+esc(t.h)+'</h4>'+t.rows.map(function(r){return '<div><i style="background:'+r[0]+'"></i><em>'+esc(r[1])+'</em><b>'+esc(r[2])+'</b></div>';}).join('');}

function distribution(rows,key,labels){
  var counts=new Map();rows.forEach(function(row){var k=row[key];counts.set(k,(counts.get(k)||0)+1);});
  var groups=Array.from(counts,function(pair){return {k:labels[pair[0]]||pair[0],n:pair[1]};});
  return channels({cites:{total:rows.length,channels:groups},distribution:true});
}
function live(D){
  if(!D.model)return sk(4);
  var tasks=D.model.all.filter(function(m){return !m.demo&&!m.expected&&['live','waiting','scheduled'].includes(m.status);});
  return tasks.length?distribution(tasks,'status',{live:'In progress',waiting:'Review',scheduled:'Scheduled'}):empty('');
}
function moves(D){
  if(!D.model)return sk(3);
  var days=Array.from({length:7},function(_,i){var date=new Date();date.setDate(date.getDate()-6+i);return sod(date);});
  var counts=days.map(function(){return 0;});
  D.model.all.forEach(function(m){if(m.demo||m.expected||m.status!=='done'||m.end>Date.now())return;var index=days.indexOf(sod(m.end));if(index>=0)counts[index]++;});
  var peak=Math.max.apply(null,counts);if(!peak)return empty('');
  TIP.moves=days.map(function(t,i){return {h:day(t),rows:[[C(i),'Completed',counts[i]]]};});
  return '<div class=hc-kpi><b class=hc-num>'+counts.reduce(function(a,b){return a+b;},0)+'</b></div><div class="hc-week hc-main"><svg class=hc-svg viewBox="0 0 280 129" preserveAspectRatio="none" role=img aria-label="'+esc(days.map(function(t,i){return day(t)+': '+counts[i];}).join(', '))+'">'+[12,51,90,129].map(function(y){return '<path class=hc-grid d="M0 '+y+'H280"/>';}).join('')+counts.map(function(n,i){var height=n/peak*126;return '<g class=hc-col data-i='+i+' transform="translate('+40*i+' 0)"><rect width=40 height=129 fill=transparent /><rect x=5 y="'+(129-height)+'" width=30 height="'+height+'" rx=4 fill="'+C(i)+'"/></g>';}).join('')+'</svg><div class=hc-week-labels>'+days.map(function(t){return '<span>'+new Date(t).toLocaleDateString('en-US',{weekday:'short'})+'</span>';}).join('')+'</div></div><div hidden class=hc-tip></div>';
}
// Brand ranking from Explorer
function rivals(D){var R=D.ex&&D.ex.ranking,L=(R&&R.brands)||[];
  if(!D.ex)return sk(4);
  if(!L.length)return empty('Brands appear here as soon as AI answers name them.');
  function value(m){var v=typeof m==='number'?m:m&&m.v;return Number.isFinite(v)?v:null;}
  // the landing's "LLM Score" rows: one grey pill per brand, its logo, its name and its visibility, the pill filled
  // in violet up to its share of the leader; your rank on top
  var all=L.map(function(b){return Object.assign({},b,{vis:value(b.vis)});}).sort(function(a,b){return (b.vis==null?-1:b.vis)-(a.vis==null?-1:a.vis);}),
    me=all.findIndex(function(b){return b.own;}),lead=Math.max(1,all[0].vis||0),rows=all.slice(0,5);
  return '<div class=hc-kpi><b class=hc-num>'+(me<0?'\u2013':'#'+(me+1))+'</b><span class=hc-rk2__of>of '+all.length+' brands</span></div>'+
    '<ol class="hc-rk2 hc-main">'+rows.map(function(b,i){
    return '<li style="--i:'+i+';--w:'+(b.vis==null?0:Math.max(3,b.vis/lead*100)).toFixed(1)+'%"'+(b.own?' data-me':'')+' title="'+esc((b.n||b.k)+' · '+(b.vis==null?'not named':Math.round(b.vis)+'% visibility'))+'">'+
      '<img src="'+esc(b.logo||('/api/logo?domain='+encodeURIComponent(b.k)))+'" alt="" loading=lazy decoding=async>'+
      '<span>'+esc(b.n||b.k)+'</span><b class=hc-num>'+(b.vis==null?'\u2013':Math.round(b.vis)+'%')+'</b></li>';}).join('')+'</ol>';}

// 6. what the agents shipped: every content, its state, the latest covers
function shipped(D){if(!D.raw)return sk(3);var docs=D.raw.contents.filter(function(c){return !c.is_demo;});
  return docs.length?distribution(docs,'status',{pending_live:'Pending',published:'Live',scheduled:'Scheduled',in_review:'Review',planned:'Planned'}):empty('');}
function published(D){if(!D.raw)return sk(3);
 var rows=(D.raw.publications||[]).filter(p=>(!p.is_demo||D.raw.preview===true)&&p.status==='live');
 if(!rows.length)return empty('');
 var counts=new Map();rows.forEach(p=>counts.set(p.platform,(counts.get(p.platform)||0)+1));
 var ranked=Array.from(counts).sort((a,b)=>b[1]-a[1]);
 if(ranked.length>4)ranked=[...ranked.slice(0,3),['Other',ranked.slice(3).reduce((total,r)=>total+r[1],0)]];
 TIP.published=ranked.map(([p,n],i)=>({h:window.ttST?.h.platformName(p)||p,rows:[[C(i),'Published',n]]}));
 return '<div class=hc-kpi><b class=hc-num>'+rows.length+'</b></div><ul class="hc-bars hc-main">'+ranked.map(([p,n],i)=>'<li class=hc-col data-i='+i+'><span>'+esc(TIP.published[i].h)+'</span><em>'+n+'</em><i><s style="width:'+100*n/rows.length+'%;background:'+C(i)+'"></s></i></li>').join('')+'</ul><div hidden class=hc-tip></div>';
}
function upcoming(D){if(!D.raw)return sk(3);
 var rows=D.raw.contents.filter(c=>!c.is_demo&&c.status==='scheduled'&&Date.parse(c.scheduled_at)>Date.now()).sort((a,b)=>Date.parse(a.scheduled_at)-Date.parse(b.scheduled_at));
 return rows.length?'<ul class="hc-list hc-main">'+rows.slice(0,3).map((c,i)=>'<li><i class="hc-date" style="color:'+C(i%2)+'">'+new Date(c.scheduled_at).getDate()+'</i><div style="min-width:0"><b>'+esc(c.title)+'</b><small>'+esc(when(c.scheduled_at))+'</small></div></li>').join('')+'</ul>':empty('');
}
// 7. where assistants cite you, one bar per assistant
function engines(D){if(!D.cites||!D.pack||!window.ttDfModel)return sk(4);
 const E=uwCitations.shown(D);if(!E.length)return empty('No AI answer recorded yet.');
 TIP.engines=E.map((e,i)=>({h:M().names[e.k],rows:[[C(i),'Cited prompts',e.own],[C(i),'Tracked prompts',e.of]]}));
 return '<ul class="hc-eng hc-main">'+E.map((e,i)=>{
  const p=e.of?100*e.own/e.of:0,name=M().names[e.k]||e.k;
  return '<li class=hc-col data-i='+i+' aria-label="'+esc(name)+': '+e.own+' of '+e.of+' prompts cited you"><img class="uw-ai-mark" src="'+esc(M().logos[e.k])+'" alt=""><span>'+esc(name)+'</span><em class=hc-num>'+(e.of?e.own+'<small> / '+e.of+'</small>':'–')+'</em><i><s style="width:'+p.toFixed(2)+'%;background:'+C(i)+'"></s></i></li>';
 }).join('')+'</ul><div hidden class=hc-tip></div>';}

// 8. the Technical AEO level, from the daily audit
var LV=['Reachable','Findable','Readable','Operable','Transactable'];
function level(D){if(!D.cites)return sk(3);var a=D.cites.audit;if(!a)return '<p class=hc-big>Auditing…</p><p class=hc-sub>Technical SEO is running its first audit of your site.</p>'+sk(2);
  if(a.status!=='ok')return empty('Your site could not be reached at the last audit.');
  var segs=LV.map(function(n,i){var f=i<a.level?1:i===a.level?a.progress:0;return '<span title="Level '+(i+1)+' · '+n+'"><i style="width:'+(f*100).toFixed(0)+'%"></i></span>';}).join('');
  return '<div class=hc-kpi><b class=hc-num>Level '+a.level+'</b><span class=hc-chip>'+esc(a.level?LV[a.level-1]:'Not reachable')+'</span></div>'+
    '<div class=hc-lad>'+segs+'</div><div class="hc-row hc-lad-l"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>'+
    '<div class="hc-stats hc-main"><span><b class=hc-num>'+a.pass+'<small>/'+a.total+'</small></b><small>checks pass</small></span><span><b class=hc-num>'+a.pages+'</b><small>pages read</small></span>'+(a.health!=null?'<span><b class=hc-num>'+a.health+'</b><small>AI health</small></span>':'')+'</div>'+
    foot('Technical SEO · checked '+when(a.checked_at));}

// 9. the 54 AI crawlers, one square each
function crawlers(D){if(!D.cites)return sk(3);var a=D.cites.audit;if(!a||a.status!=='ok'||!a.bots)return empty('The crawler test runs with the first audit.');
  var O={allowed:0,partial:1,blocked:2},L=a.bots.list.slice().sort(function(x,y){return O[x[1]]-O[y[1]];});
  return '<div class=hc-kpi><b class=hc-num>'+a.bots.allowed+'<small>/'+L.length+'</small></b><span class=hc-chip data-up='+(a.bots.blocked===0)+'>'+(a.bots.blocked?a.bots.blocked+' blocked':'none blocked')+'</span></div>'+
    '<div class="hc-waf hc-main">'+L.map(function(b,i){return '<i data-s='+b[1]+' style="--i:'+i+'" title="'+esc(b[0]+' · '+b[1])+'"></i>';}).join('')+'</div>'+
    '<div class="hc-row hc-leg"><span><i data-s=allowed></i>Allowed '+a.bots.allowed+'</span><span><i data-s=partial></i>Partial '+a.bots.partial+'</span><span><i data-s=blocked></i>Blocked '+a.bots.blocked+'</span></div>';}

// 10. citations by channel
function channels(D){if(!D.cites)return sk(4);var L=D.cites.channels||[],t=D.cites.total||1,acc=0,R=38,CC=2*Math.PI*R;if(!L.length)return empty('No citation recorded yet.');
  const labels={Owned:'Your site',UGC:'Social',Earned:'Press','Third-party':'Other sites','Review sites':'Reviews',Paid:'Ads'};
  TIP[D.distribution?'live':'channels']=L.map((r,i)=>({h:labels[r.k]||r.k,rows:[[C(i),D.distribution?'Missions':'Citations',r.n],[C(i),'Share',Math.round(r.n*100/t)+'%']]}));
  var arcs=L.map(function(r,i){var f=r.n/t,g=L.length>1?Math.min(.012,f*.2):0,s='<circle class=hc-col data-i='+i+' r='+R+' cx=48 cy=48 fill=none stroke="'+C(i)+'" stroke-width=12 stroke-linecap=butt stroke-dasharray="'+Math.max(0,(f-g)*CC).toFixed(2)+' '+CC.toFixed(2)+'" stroke-dashoffset="'+(-acc*CC).toFixed(2)+'" transform="rotate(-90 48 48)" />';acc+=f;return s;}).join('');
  var own=L.filter(function(r){return r.k==='Owned';})[0];
  return '<div class="hc-dn hc-main"><svg viewBox="0 0 96 96" width=108 height=108 aria-hidden=true><circle r='+R+' cx=48 cy=48 fill=none class=hc-ring stroke-width=12 />'+arcs+
    (D.distribution?'<text x=48 y=54 text-anchor=middle class=hc-dv>'+t+'</text>':'<text x=48 y=48 text-anchor=middle class=hc-dv>'+Math.round((own?own.n:0)/t*100)+'%</text><text x=48 y=61 text-anchor=middle class=hc-dl>yours</text>')+'</svg><ul>'+ 
    L.slice(0,6).map(function(r,i){return '<li tabindex=0 class=hc-col data-i='+i+'><i style="background:'+C(i)+'"></i><span>'+esc(labels[r.k]||r.k)+'</span><em class=hc-num>'+(D.distribution?r.n:Math.round(r.n/t*100)+'%')+'</em></li>';}).join('')+'</ul></div>'+
    (D.distribution?'':foot(D.cites.total.toLocaleString('en-US')+' citations · 30 days'))+'<div hidden class=hc-tip></div>';}

// One pointermove for the whole row: the day under the pointer opens the card's dark window, clamped inside the card.
function bind(root){
  if(!root||root.__hcBind)return;root.__hcBind=1;
  function hide(card){var t=card&&card.querySelector('.hc-tip');if(t)t.hidden=true;}
  let current;
  function showTip(e){
    var card=e.target.closest&&e.target.closest('[data-hc]');if(card!==current){hide(current);current=card;}if(!card)return;
    var tip=card.querySelector('.hc-tip');if(!tip)return;
    var col=e.target.closest('.hc-col');
    if(!col){hide(card);return;}
    var k=card.getAttribute('data-hc'),i=+col.getAttribute('data-i'),T=TIP[k]&&TIP[k][i];
    if(!T){hide(card);return;}
    var cr=card.getBoundingClientRect(),r=col.getBoundingClientRect();
    tip.innerHTML=tipHtml(T);tip.hidden=false;
    var w=tip.offsetWidth||150,cx=r.left-cr.left+r.width/2;
    tip.style.left=Math.max(6,Math.min(cr.width-w-6,cx-w/2))+'px';
    const y=(e.clientY||r.top)-cr.top;
    tip.style.top=Math.max(4,Math.min(cr.height-tip.offsetHeight-4,y>cr.height/2?y-tip.offsetHeight-10:y+12))+'px';
  }
  ['pointermove','pointerdown','focusin'].forEach(ev=>root.addEventListener(ev,showTip));
  ['pointerleave','scroll','focusout','pointercancel'].forEach(ev=>root.addEventListener(ev,()=>hide(current)));
}

window.ttHcViews={
  cards:[['moves','Weekly activity','strategy',moves],['rivals','Ranking','authority',rivals],['engines','AI citations','visibility',engines],['live','Mission queue','spark',live],['published','Publications','promoter',published],['channels','Top sources','authority',channels]],
  icon:icon,esc:esc,bind:bind,TIP:TIP};
})();
