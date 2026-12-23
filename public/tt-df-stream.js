(function(){
// Defense: the work of one agent, in the centre, written like an answer of UseWok AI (same "Worked for" disclosure,
// same steps rail). Each mission is one answer of the agent: its title, then its reasoning (folded: the plan while it
// works, what it thought, what it read and used), then what it delivered. Nothing here is a message of yours.
// The conversation ends with a briefing the agent writes on its own each time you open it, from the records.
// A refresh never redraws what did not change: a new step is added, a task of the plan is ticked, in place.
if(window.ttDfStream)return;
var d=document,I=window.ttDfIcons,C=window.ttDfCard,H=C.h,esc=H.esc,hm=H.hm,day=H.day;
function S(p){return '<svg xmlns=http://www.w3.org/2000/svg width=18 height=18 viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var KI={observe:S('<path d="M1.75 9S4.5 3.75 9 3.75 16.25 9 16.25 9 13.5 14.25 9 14.25 1.75 9 1.75 9z"/><circle cx="9" cy="9" r="2.25"/>'),
  // a web search is shown by Google's own four-colour "G", not a magnifier. Solid fills, no gradient ids: a gradient
  // referenced by id disappears as soon as its first copy sits in a hidden part of the page, which erased the mark.
  search:'<svg xmlns=http://www.w3.org/2000/svg width=18 height=18 viewBox="0 0 48 48" class=tt-dfs-g aria-hidden=true>'+
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'+
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'+
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'+
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
  decide:S('<path d="M9 16.25V10.5M9 10.5L4 5.5M9 10.5l5-5M4 5.5V2.75M4 5.5H1.25M14 5.5V2.75M14 5.5h2.75"/>'),
  action:S('<path d="M10.25 1.75L3.5 10h5l-.75 6.25L14.5 8h-5z"/>'),
  connector:S('<path d="M6.25 1.75v3M11.75 1.75v3M4.25 4.75h9.5v3a4.75 4.75 0 0 1-9.5 0zM9 12.5v3.75"/>'),
  publish:S('<path d="M16.25 1.75L8.5 9.5M16.25 1.75l-5 14.5-2.75-6.75L1.75 6.75z"/>'),
  event:S('<rect x="2.25" y="3.25" width="13.5" height="12.5" rx="2.5"/><path d="M5.75 1.75v3M12.25 1.75v3M2.25 7.25h13.5"/>'),
  error:S('<path d="M7.6 2.6L1.5 13.2A1.6 1.6 0 0 0 2.9 15.6h12.2a1.6 1.6 0 0 0 1.4-2.4L10.4 2.6a1.6 1.6 0 0 0-2.8 0zM9 6.75v3.5M9 12.75v.25"/>'),
  proof:S('<path d="M15.25 4.75L7 13 2.75 8.75"/>'),
  shift:S('<circle cx="9" cy="9" r="7.25"/><path d="M9 5v4l2.75 1.75"/>'),
  flag:S('<path d="M3.75 16.25V2.75M3.75 3.5h9.5l-2 3.25 2 3.25h-9.5"/>'),
  trend:S('<path d="M1.75 13.25l4.5-4.5 3 3 6.5-6.5M11.25 5.25h4.5v4.5"/>'),
  // the agent's own thinking: a light bulb, never used for anything else
  think:S('<path d="M6.75 13.25h4.5M7.5 16.25h3M9 1.75a5 5 0 0 0-3 9c.6.45 1 1.1 1.1 1.85l.05.4h3.7l.05-.4c.1-.75.5-1.4 1.1-1.85a5 5 0 0 0-3-9z"/>'),
  flow:C.icons.flow,
  link:S('<path d="M7.5 10.5a3 3 0 0 0 4.25 0l2.5-2.5a3 3 0 0 0-4.25-4.25l-.75.75M10.5 7.5a3 3 0 0 0-4.25 0l-2.5 2.5a3 3 0 0 0 4.25 4.25l.75-.75"/>'),
  down:S('<path d="M9 2.75v8.5M5.25 7.75L9 11.5l3.75-3.75M2.75 15.25h12.5"/>'),
  open:S('<path d="M10.75 2.75h4.5v4.5M15.25 2.75L8.5 9.5M13.25 10.5v3.25a1.5 1.5 0 0 1-1.5 1.5H4.25a1.5 1.5 0 0 1-1.5-1.5V6.25a1.5 1.5 0 0 1 1.5-1.5H7.5"/>'),
  chev:S('<path d="M5 7l4 4 4-4"/>'),copy:S('<rect x="6.25" y="6.25" width="9" height="9" rx="2"/><path d="M11.75 6.25v-1.5a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h1.5"/>')};
var TICK='<svg viewBox="0 0 12 12" width=10 height=10 fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M2.75 6.25l2.25 2.25 4.25-4.75"/></svg>';
function chip(c){return '<span class=tt-dfc-chip>'+(c.img?'<img src="'+esc(c.img)+'" alt="" loading=lazy decoding=async>':'')+'<span>'+esc(c.label)+'</span></span>';}
function chips(L){return (L||[]).map(chip).join('');}
var el=null,log=null,sc=null,A=null,open={},sopen={},popen={},pinned=true,briefFrom={},ctx={},ids='';
function q(s,r){return (r||el).querySelector(s);}
function mount(host){el=d.createElement('div');el.className='tt-dfs';
  el.innerHTML='<div class="tt-dfs-sc"><div class=tt-dfs-col><div class="tt-ai__log tt-dfs-log" aria-live=polite></div></div></div>';
  log=q('.tt-dfs-log');sc=q('.tt-dfs-sc');
  sc.addEventListener('scroll',function(){pinned=sc.scrollHeight-sc.scrollTop-sc.clientHeight<90;},{passive:true});
  el.addEventListener('click',function(e){var b;
    var sk=e.target.closest('[data-sk]');if(sk){if(sk.disabled)return;var k=sk.getAttribute('data-sk'),w=sk.parentNode,o=!w.hasAttribute('data-open');w.toggleAttribute('data-open',o);sk.setAttribute('aria-expanded',o);sopen[k]=o;return;}
    b=e.target.closest('.tt-ai-disc');if(b&&!b.disabled){var a=b.parentNode,id=a.getAttribute('data-mid'),on2=!a.hasAttribute('data-open');a.toggleAttribute('data-open',on2);b.setAttribute('aria-expanded',on2);open[id]=on2;return;}
    if((b=e.target.closest('[data-df-page]'))){e.preventDefault();try{localStorage.setItem('tt-ex-tab',b.getAttribute('data-df-page'));}catch(x){}
      var nv=d.querySelector('a[href*="view=explorer"]:not([data-df-page])');if(nv)nv.click();else location.href=b.getAttribute('href');return;}
    if((b=e.target.closest('[data-df-copy]'))){var m=find(b.getAttribute('data-df-copy'));if(m&&navigator.clipboard)navigator.clipboard.writeText(text(m)).then(function(){if(window.ttToast)ttToast('Copied');});}});
  el.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.remove();},true);
  host.appendChild(el);return el;}
function find(id){return A&&A.missions.filter(function(m){return m.id===id;})[0];}
function text(m){return m.title+'\n'+(m.steps||[]).map(function(s){return '- '+s.t+(s.d?' ('+s.d+')':'');}).join('\n')+(m.deliverable?'\nDelivered: '+m.deliverable:'');}
function dur(m){var s=Math.max(1,Math.round(((m.end||m.start)-m.start)/1e3));return s<60?s+'s':s<3600?Math.floor(s/60)+'m'+(s%60?' '+(s%60)+'s':''):Math.floor(s/3600)+'h '+Math.round(s%3600/60)+'m';}
// the AI assistants a scan questions are its subject, not its tools: they are never shown as "used"
function isEng(c){var N=window.ttDfModel.names;return Object.keys(N).some(function(k){return N[k]===c.label;});}
function used(m){var o=[],k={};(m.steps||[]).forEach(function(s){(s.chips||[]).forEach(function(c){if(c.fav||!c.img||k[c.img]||isEng(c))return;k[c.img]=1;o.push(c);});});return o;}
function liveText(m){return 'Working · '+dur(Object.assign({},m,{end:Date.now()}));}
// the disclosure says only how long the agent worked (no clock time, no status word), its chevron right after
function label(m){
  if(m.status==='live')return '<i class=tt-dfs-live aria-hidden=true></i><span class=tt-ai-shim data-dur>'+liveText(m)+'</span>';
  return 'Duration '+dur(m);}
// ---------- each step of the reasoning opens on its own chevron ----------
// a logo shown only to say where something is (c.x: a platform, a trend source) is not a connected tool
function conns(s){return (s.chips||[]).filter(function(c){return c.label&&!c.fav&&!c.x&&!isEng(c);});}
function webOf(s){if((s.web||[]).length)return s.web;if(s.k!=='search')return [];
  return (s.chips||[]).filter(function(c){return c.fav;}).map(function(c){return {domain:c.label};});}
function hasMore(s){return !!(s.d||s.url||s.page||(s.sub||[]).length||webOf(s).length||conns(s).length);}
function favi(dm){return '/api/logo?domain='+encodeURIComponent(dm);}
// laid out like the web results of ChatGPT and Claude: one header line, then one row per page (favicon, title, site)
function web(s){var W=webOf(s);if(!W.length)return '';var tot=W.reduce(function(n,w){return n+(w.n||0);},0);
  return '<div class=tt-dfs-web><div class=tt-dfs-wh><span class=tt-dfs-wi>'+KI.search+'</span><b>Searched the web</b><span>'+W.length+(W.length===1?' result':' results')+(tot?' · '+tot+(tot===1?' citation':' citations'):'')+'</span>'+
    '<span class=tt-dfs-wst>'+W.slice(0,4).map(function(w){return '<img src="'+esc(favi(w.domain))+'" alt="" loading=lazy>';}).join('')+'</span></div><ul class=tt-dfs-wl>'+
    W.map(function(w,i){var tag=w.url?'a href="'+esc(w.url)+'" target=_blank rel=noopener':'div';return '<li><'+tag+' class=tt-dfs-wc style="--i:'+i+'"><span class=tt-dfs-wfav><img src="'+esc(favi(w.domain))+'" alt="" loading=lazy></span><span class=tt-dfs-wt><b>'+esc(w.title||w.domain)+'</b><small>'+esc(w.domain)+'</small></span>'+(w.n?'<em class=tabular-nums>'+w.n+'</em>':'')+'</'+(w.url?'a':'div')+'></li>';}).join('')+'</ul></div>';}
function tools(s){var L=conns(s);if(!L.length)return '';
  return '<div class=tt-dfs-cn>'+L.map(function(c){return '<span>'+(c.img?'<img src="'+esc(c.img)+'" alt="" loading=lazy>':'')+'<b>'+esc(c.label)+'</b><small>Connected</small><i class=tt-dfs-dot aria-hidden=true></i></span>';}).join('')+'</div>';}
function subs(s){var L=s.sub||[];if(!L.length)return '';
  return '<ul class=tt-dfs-it>'+L.map(function(x,i){var lg=(x.chips||[]).filter(function(c){return c.img;});return '<li>'+(lg.length?'<span class=tt-dfs-it-lg>'+lg.slice(0,3).map(function(c){return '<img src="'+esc(c.img)+'" alt="" title="'+esc(c.label)+'" loading=lazy>';}).join('')+'</span>':'<span class=tt-dfs-it-n>'+(i+1)+'</span>')+
    '<span><b>'+esc(x.t)+'</b>'+(x.d?'<small>'+esc(x.d)+'</small>':'')+'</span></li>';}).join('')+'</ul>';}
function link(u){var h=window.ttDfModel.host(u)||u,p=u.replace(/^https?:\/\/[^/]+/,'')||'/';
  return '<a class=tt-dfs-lk href="'+esc(u)+'" target=_blank rel=noopener><img src="'+esc(favi(h))+'" alt="" loading=lazy><span><b>'+esc(h)+'</b><small>'+esc(p)+'</small></span>'+KI.open+'</a>';}
// a page of the workspace the agent read, opened where it is
var PAGE={prompts:'Overview',rivals:'Competitors',sentiment:'Sentiment',verbatim:'Verbatim',traits:'Strengths',markets:'Markets'};
function pageLink(tab){return '<a class=tt-dfs-lk href="?view=explorer" data-df-page="'+esc(tab)+'"><span class=tt-dfs-pg>'+((window.ttExTabIcon&&ttExTabIcon(tab))||(window.ttMI&&ttMI(tab))||KI.observe)+'</span><span><b>Explorer</b><small>'+esc(PAGE[tab]||tab)+'</small></span>'+KI.open+'</a>';}
function detail(s){return (s.d?'<p class=tt-dfs-sd>'+esc(s.d)+'</p>':'')+tools(s)+web(s)+subs(s)+(s.page?pageLink(s.page):'')+(s.url?link(s.url):'');}
// what the agent thought, said in full with its own icon (not folded behind a chevron)
function think(s,fresh){return '<div class="tt-dfs-s tt-dfs-think'+(fresh?' tt-ai-item':'')+'"><span class=tt-dfs-th-ic title="Reasoning">'+KI.think+'</span><p>'+esc(s.t)+'</p></div>';}
function step(s,live,fresh,key){if(s.k==='think')return think(s,fresh);
  var lg=(s.chips||[]).filter(function(c){return c.img&&!isEng(c);}),more=hasMore(s),on=!!sopen[key];
  return '<div class="tt-dfs-s'+(s.k==='error'?' is-err':'')+(fresh?' tt-ai-item':'')+'"'+(on?' data-open':'')+'><button type=button class="tt-ai-step tt-dfs-step" data-k='+s.k+' data-sk="'+esc(key)+'" aria-expanded='+on+(more?'':' disabled')+'>'+(KI[s.k]||KI.observe)+
    '<span class="tt-dfs-stt'+(live?' tt-ai-shim':'')+'">'+esc(s.t)+'</span>'+(lg.length?C.logos(lg,6):'')+(more?'<span class=tt-dfs-cv>'+KI.chev+'</span>':'')+'</button>'+
    (more?'<div class=tt-dfs-sx><div><div class=tt-dfs-sxi>'+detail(s)+'</div></div></div>':'')+'</div>';}
// a mission is its title, the work (the steps, added one by one while it runs), then the agent's own short answer
function turn(m,fresh){var id=m.id,live=m.status==='live',isOpen=open[id]!=null?open[id]:live,L=m.steps||[],sum=C.summary(m);
  var st=L.map(function(s,i){return step(s,live&&i===L.length-1,false,id+':'+i);}).join('');
  return '<div class="tt-dfs-turn'+(fresh?' tt-ai-in':'')+'" data-mid="'+esc(id)+'" data-sig="'+esc(sig(m))+'"><p class=tt-dfs-mt><b>'+esc(m.title)+'</b></p>'+
    '<div class=tt-ai-a data-mid="'+esc(id)+'"'+(live?' data-live':'')+(isOpen?' data-open':'')+(live?'':' data-done')+'><button type=button class="tt-ai-disc tt-dfs-wf" aria-expanded='+isOpen+(L.length?'':' disabled')+'><span class=tt-ai-disc__l>'+label(m)+'</span>'+(L.length?KI.chev:'')+'</button>'+
    '<div class=tt-ai-act><div><div class=tt-ai-act__st>'+st+'</div></div></div>'+(sum?'<p class=tt-dfs-sum>'+esc(sum)+'</p>':'')+(m.content||m.status==='failed'||m.status==='waiting'?C.mission(ctx.model,m):'')+
    (live?'':'<div class=tt-ai-tools><button type=button class=tt-ai__ib data-df-copy="'+esc(id)+'" aria-label="Copy the mission" title="Copy">'+KI.copy+'</button><button type=button class=tt-ai__ib data-df-flow="'+esc(id)+'" aria-label="Open the workflow" title="Open workflow">'+KI.flow+'</button></div>')+'</div></div>';}
function sig(m){var c=m.content&&ctx.model&&ctx.model.contents[m.content];return [m.status,(m.steps||[]).length,m.end||0,c?c.status:''].join('|');}
// in place: the clock of a live mission, its new steps, the tasks of its plan
function patch(node,m){var a=node.querySelector('.tt-ai-a'),n=(m.steps||[]).length,box=node.querySelector('.tt-ai-act__st'),had=box.children.length;
  if(m.status!=='live'||!a.hasAttribute('data-live')||n<had)return false;
  if(n>had){[].forEach.call(box.querySelectorAll('.tt-ai-shim'),function(x){x.classList.remove('tt-ai-shim');});
    var tmp=d.createElement('div');tmp.innerHTML=m.steps.slice(had).map(function(s,i){return step(s,had+i===n-1,true,m.id+':'+(had+i));}).join('');while(tmp.firstChild)box.appendChild(tmp.firstChild);
    a.querySelector('.tt-ai-disc__l').innerHTML=label(m);var db=a.querySelector('.tt-ai-disc');db.disabled=false;if(!db.querySelector(':scope>svg'))db.insertAdjacentHTML('beforeend',KI.chev);}
  else{var du=a.querySelector('[data-dur]');if(du)du.textContent=liveText(m);}
  node.setAttribute('data-sig',sig(m));return true;}
// ---------- the briefing, written by the agent each time you open it ----------
function wsKey(){try{var w=window.ttWS&&ttWS.cur&&ttWS.cur();return w?w.id:'';}catch(e){return '';}}
function bkey(a){return 'tt-df-brief:'+wsKey()+':'+a.k;}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function briefing(a){var now=Date.now(),since=briefFrom[a.k]||now-864e5,first=!briefFrom[a.k+':seen'];
  var R=a.missions.filter(function(m){return m.status!=='scheduled'&&(m.end||m.start)>since;}),dn=R.filter(function(m){return m.status==='done';}),
    wt=a.missions.filter(function(m){return m.status==='waiting';}),fl=R.filter(function(m){return m.status==='failed';}),lv=a.missions.filter(function(m){return m.status==='live';})[0],nx=a.next;
  var parts=[];
  if(dn.length)parts.push(plural(dn.length,'mission')+' done');if(wt.length)parts.push(wt.length+' waiting for your approval');if(fl.length)parts.push(fl.length+' stopped on an error');
  var lead=parts.length?'Since '+(first?'yesterday':'your last visit')+': '+parts.join(', ')+'.':'';
  var items='';
  if(lv)items+='<div class=tt-dfs-bi><span class=tt-dfs-bi-ic data-live>'+KI.action+'</span><div><b>Working now</b><small>'+esc(lv.title)+'</small></div>'+C.btn('data-df-flow="'+esc(lv.id)+'"',KI.flow,'Follow',true)+'</div>';
  wt.slice(0,2).forEach(function(m){items+=C.mission(ctx.model,m);});
  fl.slice(0,2).forEach(function(m){items+='<div class=tt-dfs-bi><span class=tt-dfs-bi-ic data-bad>'+KI.error+'</span><div><b>'+esc(m.title)+'</b><small>Stopped at '+hm(m.end||m.start)+' · kept in the queue</small></div>'+C.btn('data-df-flow="'+esc(m.id)+'"',KI.flow,'Open workflow',true)+'</div>';});
  if(dn[0])items+='<div class=tt-dfs-bi><span class=tt-dfs-bi-ic data-ok>'+KI.proof+'</span><div><b>Latest delivery</b><small>'+esc(dn[0].deliverable||dn[0].title)+' · '+hm(dn[0].end||dn[0].start)+'</small></div>'+C.btn('data-df-flow="'+esc(dn[0].id)+'"',KI.flow,'Open workflow',true)+'</div>';
  // what people search right now and what rises in your AI answers: read from Google Trends and your stored answers, never guessed
  var TR=ctx.model&&ctx.model.trends;if(TR&&(a.k==='research'||a.k==='strategy'||a.k==='writer')){var top=((TR.search&&TR.search.items)||[]).filter(function(x){return x.relevant;})[0],tp=TR.ai&&TR.ai.topics&&TR.ai.topics[0];
    if(top)items+='<div class=tt-dfs-bi><span class=tt-dfs-bi-ic data-g>'+KI.search+'</span><div><b>Trending on Google: '+esc(top.title)+'</b><small class=tabular-nums>'+(top.traffic?esc(top.traffic)+' searches · ':'')+esc(String(top.geo).toUpperCase())+(top.matches&&top.matches.length?' · shares \u201c'+esc(top.matches[0])+'\u201d with your topics':'')+'</small></div></div>';
    if(tp)items+='<div class=tt-dfs-bi><span class=tt-dfs-bi-ic>'+KI.trend+'</span><div><b>Rising in AI answers: \u201c'+esc(tp.t)+'\u201d</b><small class=tabular-nums>'+tp.now+' answers this week · '+tp.before+' the week before</small></div></div>';}
  if(nx)items+='<div class=tt-dfs-bi><span class=tt-dfs-bi-ic>'+KI.shift+'</span><div><b>'+esc(nx.title)+'</b><small class=tabular-nums>'+(nx.expected?'Expected ':'')+(day(nx.start)==='Today'?'today':day(nx.start))+' · '+hm(nx.start)+'</small></div>'+C.btn('data-df-flow="'+esc(nx.id)+'"',KI.flow,'Workflow',true)+'</div>';
  if(!lead&&!items)return '';
  return '<div class=tt-dfs-brief><div class=tt-dfs-bh><span class=tt-dfs-bm data-dfa-host>'+I.svg(a.k)+'</span><b>'+esc(a.n)+'</b></div>'+
    (lead?'<p class=tt-dfs-lead>'+esc(lead)+'</p>':'')+(items?'<div class=tt-dfs-bl>'+items+'</div>':'')+'</div>';}
function empty(a){return '<div class=tt-dfs-empty><span class=tt-dfs-mk>'+I.svg(a.k)+'</span><p class="text-lead text-foreground">No mission yet</p><p class="text-body text-muted-foreground">Its first mission starts with the records it works on: '+esc(a.role.toLowerCase())+'.</p></div>';}
// shows an agent's missions: the last ones, oldest first, the one running now at the bottom, then the briefing
function show(a,model){var same=A&&A.k===a.k;A=a;ctx.model=model;
  if(!same){pinned=true;if(!briefFrom[a.k+':ld']){briefFrom[a.k+':ld']=1;var v=0;try{v=+localStorage.getItem(bkey(a))||0;}catch(e){}briefFrom[a.k]=v;briefFrom[a.k+':seen']=!!v;
    try{localStorage.setItem(bkey(a),String(Date.now()));}catch(e){}}}
  var L=a.missions.filter(function(m){return m.status!=='scheduled'&&(m.steps||[]).length;}).slice(0,8).reverse(),key=a.k+'|'+L.map(function(m){return m.id;}).join(',');
  if(!same||key!==ids||!log.children.length){var fresh=same&&ids?ids.split('|')[1]:'';ids=key;
    log.innerHTML=(L.length?L.map(function(m){return turn(m,!!fresh&&fresh.split(',').indexOf(m.id)<0);}).join(''):empty(a))+'<div data-brief>'+briefing(a)+'</div>';}
  else{L.forEach(function(m){var node=log.querySelector('.tt-dfs-turn[data-mid="'+CSS.escape(m.id)+'"]');if(!node)return;
      if(node.getAttribute('data-sig')===sig(m)&&m.status!=='live')return;
      if(!patch(node,m)){var tmp=d.createElement('div');tmp.innerHTML=turn(m);node.replaceWith(tmp.firstChild);}});
    var br=log.querySelector('[data-brief]'),bh=briefing(a);if(br&&br.__h!==bh){br.innerHTML=bh;}if(br)br.__h=bh;}
  if(!same||pinned)requestAnimationFrame(function(){sc.scrollTop=sc.scrollHeight;});}
function stop(){}
window.ttDfStream={mount:mount,show:show,stop:stop,current:function(){return A?{a:A}:null;},icons:KI,chip:chip,chips:chips};
})();
