(function(){
// Defense: the alerts, behind the button at the bottom left of the team. Read only from the workspace's records:
// contents waiting for your review (when human review is on), and what changed between two scans of the market:
// a citation lost or won, a site AI starts citing, a rival gaining ground, a publication that failed. Each alert uses
// the result widget, with the button that acts on it (approve, preview, open the workflow).
if(window.ttDfAlerts)return;
var d=document,C=window.ttDfCard,H=C.h,esc=H.esc,MD=window.ttDfModel,DAY=864e5;
function S(p){return '<svg xmlns=http://www.w3.org/2000/svg width=18 height=18 viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={bell:S('<path d="M4.25 12.75V8a4.75 4.75 0 0 1 9.5 0v4.75l1.25 1.5H3z"/><path d="M7.25 15.75a1.9 1.9 0 0 0 3.5 0"/>'),x:S('<path d="M4.25 4.25l9.5 9.5M13.75 4.25l-9.5 9.5"/>'),
  go:'<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M4.5 2.5L8 6 4.5 9.5"/></svg>'};
function q(t){t=String(t||'');return '“'+(t.length>80?t.slice(0,78)+'…':t)+'”';}
function tile(img,label){return '<span class=tt-dfk-th data-logo>'+(img?'<img src="'+esc(img)+'" alt="'+esc(label||'')+'" loading=lazy decoding=async>':'')+'</span>';}
function dlogo(x){return '/api/logo?domain='+encodeURIComponent(x);}
function flow(id){return C.btn('data-df-flow="'+esc(id)+'"',C.icons.flow,'Open workflow');}
// ---------- what deserves an alert ----------
function compute(model){var out={},now=Date.now(),R=(model.runs||[]).slice().sort(function(a,b){return a.t0-b.t0;});
  function add(a){if(!out[a.id]||out[a.id].t<a.t)out[a.id]=a;}
  if(model.review)Object.keys(model.contents||{}).forEach(function(id){var c=model.contents[id];if(c.status!=='in_review')return;var t=Date.parse(c.updated_date||c.created_date||'')||now,due=t+(model.reviewHours||48)*36e5;
    add({id:'review:'+id,kind:'review',t:t,label:'Human review',title:c.title,tone:'wait',sub:due>now?'Scheduled on its own in '+Math.max(1,Math.round((due-now)/36e5))+' h if you do nothing':'Scheduled at the next run',lead:C.thumb(c),
      acts:(model.canManage?C.btn('data-df-approve="'+esc(id)+'"',C.icons.check,'Approve'):'')+C.btn('data-df-preview="'+esc(id)+'"',C.icons.eye,'Preview',!!model.canManage)});});
  var seenDom={};
  R.forEach(function(L,i){var P=R[i-1],mid='research:'+L.k,ownL={},askL={},cnt={},byP={};
    L.list.forEach(function(s){askL[s.prompt]=1;if(s.is_own){if(!ownL[s.prompt])ownL[s.prompt]=s;}else if(s.domain){cnt[s.domain]=(cnt[s.domain]||0)+1;(byP[s.prompt]=byP[s.prompt]||{})[s.domain]=1;}});
    if(P&&L.t0>now-14*DAY){var ownP={},cntP={};P.list.forEach(function(s){if(s.is_own)ownP[s.prompt]=1;else if(s.domain)cntP[s.domain]=(cntP[s.domain]||0)+1;});
      Object.keys(ownP).forEach(function(p){if(ownL[p]||!askL[p])return;var rv=Object.keys(byP[p]||{})[0];
        add({id:'lost:'+p,kind:'market',t:L.t0,label:'Citation lost',tone:'bad',title:q(p),sub:rv?rv+' is cited instead':'No answer names you any more',lead:tile(rv?dlogo(rv):'',rv),acts:flow(mid)});});
      Object.keys(ownL).forEach(function(p){if(ownP[p])return;var s=ownL[p],e=MD.eng(s.engine);
        add({id:'won:'+p,kind:'market',t:L.t0,label:'New citation',tone:'ok',title:q(p),sub:(e.label||'An assistant')+' now cites '+(s.domain||'you'),lead:tile(e.img,e.label),acts:flow(mid)});});
      Object.keys(cnt).forEach(function(x){var a=cnt[x],b=cntP[x]||0;
        if(!seenDom[x]&&a>=2)add({id:'new:'+x,kind:'market',t:L.t0,label:'New site cited by AI',title:x,sub:'Cited '+a+' times in one scan, never before',lead:tile(dlogo(x),x),acts:flow(mid)});
        else if(b&&a>=3&&a>=2*b)add({id:'surge:'+x,kind:'market',t:L.t0,label:'Rival gaining ground',tone:'bad',title:x,sub:'Cited '+a+' times, up from '+b,lead:tile(dlogo(x),x),acts:flow(mid)});});}
    Object.keys(cnt).forEach(function(x){seenDom[x]=1;});});
  model.all.forEach(function(m){if(m.status!=='failed'||m.start<now-14*DAY)return;var c=m.content&&model.contents[m.content];
    add({id:'fail:'+m.id,kind:'ops',t:m.end||m.start,label:m.agent==='techseo'?'Canonical missing':'Publishing failed',tone:'bad',title:c?c.title:m.title,sub:m.agent==='techseo'?'Copies can split the citations between them':'Kept in the queue for the next run',lead:c?C.thumb(c):'',acts:flow(m.id)});});
  // what the team shipped: each channel a content went live on, and the first time an assistant cites a content
  var t14=now-14*DAY;
  Object.keys(model.pubsOf||{}).forEach(function(cid){var c=model.contents&&model.contents[cid];(model.pubsOf[cid]||[]).forEach(function(p){if(p.status!=='live')return;var t=Date.parse(p.published_at||'');if(!(t>t14))return;var lg=MD.plat(p.platform,p.url);
    add({id:'pub:'+cid+':'+p.platform,kind:'activity',t:t,label:'Published on '+lg.label,tone:'ok',title:c?c.title:lg.label,sub:p.url?String(p.url).replace(/^https?:\/\/(www\.)?/,''):'Live now',lead:tile(lg.img,lg.label),
      acts:(c?C.btn('data-df-preview="'+esc(cid)+'"',C.icons.eye,'Preview',true):'')});});});
  Object.keys(model.contents||{}).forEach(function(id){var c=model.contents[id],t=Date.parse(c.first_cited_at||'');if(!(t>t14))return;
    add({id:'cited:'+id,kind:'activity',t:t,label:'First AI citation',tone:'ok',title:c.title,sub:c.presence_before!=null&&c.presence_after!=null?'Presence '+Math.round(c.presence_before)+'% → '+Math.round(c.presence_after)+'% on its buyer questions':'An assistant now cites this content',lead:C.thumb(c),acts:C.btn('data-df-preview="'+esc(id)+'"',C.icons.eye,'Preview',true)});});
  return Object.keys(out).map(function(k){return out[k];}).sort(function(a,b){return (b.kind==='review')-(a.kind==='review')||b.t-a.t;}).slice(0,40);}
// ---------- the button and its popover ----------
var btn=null,pop=null,list=[],ws='',filter='all',rev=true;
var F=[['all','All'],['review','Review'],['market','Market'],['activity','Activity']];
function inF(a,f){return f==='all'||(f==='review'?a.kind==='review':f==='activity'?a.kind==='activity':a.kind==='market'||a.kind==='ops');}
function key(){return 'tt-df-seen:'+ws;}
function seen(){try{return JSON.parse(localStorage.getItem(key())||'[]');}catch(e){return [];}}
function unseen(){var s=seen();return list.filter(function(a){return s.indexOf(a.id)<0;}).length;}
function badge(){if(!btn)return;var n=unseen(),b=btn.querySelector('.tt-dfal-n');b.textContent=n>99?'99+':n;b.hidden=!n;btn.setAttribute('aria-label','Alerts'+(n?', '+n+' new':''));
  var r=list.filter(function(a){return a.kind==='review';}).length,sub=btn.querySelector('.tt-dfal-sub'),p=[];if(r)p.push(r+' to review');if(n)p.push(n+' new');
  sub.textContent=p.length?p.join(' · '):list.length?'All read':'All quiet';btn.toggleAttribute('data-has',!!n);}
function mount(b){btn=b;b.removeAttribute('data-testid');b.removeAttribute('aria-haspopup');b.removeAttribute('data-slot');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.classList.add('tt-dfal-b');
  b.innerHTML='<span class=tt-dfal-ic>'+IC.bell+'<span class=tt-dfal-n hidden></span></span><span class="tt-dfal-l tt-dfn-tx">Alerts<small class=tt-dfal-sub></small></span>';
  b.addEventListener('click',function(e){e.stopPropagation();if(pop&&pop.isConnected)close();else show();});badge();}
function body(){var L=list.filter(function(a){return inF(a,filter);}),s=seen(),g='',last='';
  if(!L.length)return '<div class=tt-dfal-empty><span class=tt-dfal-ic>'+IC.bell+'</span><b class="text-body text-foreground">'+(filter==='review'?'Nothing waits for your review':'All quiet')+'</b><span>'+(filter==='review'?'New drafts appear here before they are scheduled.':'The agents keep watching the market and your channels.')+'</span></div>';
  L.forEach(function(a){var dd=a.kind==='review'?'To review':H.day(a.t);if(dd!==last){g+='<h4 class="tt-dfal-h text-caption text-muted-foreground">'+esc(dd)+'</h4>';last=dd;}
    // one quiet line per alert; only what waits for your review keeps its buttons, the rest opens its workflow
    var fm=a.kind==='review'?null:/data-df-flow="([^"]+)"/.exec(a.acts||'');
    g+='<div class=tt-dfal-r'+(a.tone?' data-tone='+a.tone:'')+(s.indexOf(a.id)<0?' data-new':'')+(fm?' data-df-flow="'+fm[1]+'" role=button tabindex=0 style="cursor:pointer"':'')+'><i></i><div><b>'+esc(a.title)+'</b><small>'+esc(a.label+' · '+H.ago(a.t)+(a.sub?' · '+a.sub:''))+'</small>'+
      (a.kind==='review'&&a.acts?'<span class=tt-dfk-acts>'+a.acts+'</span>':'')+'</div></div>';});return g;}
function paint(){if(!pop)return;if(!rev&&filter==='review')filter='all';var n=unseenAt;
  pop.querySelector('.tt-dfal-hd small').textContent=n?n+' new since your last look':list.length?'Nothing new since your last look':'The agents keep watching';
  pop.querySelector('.tt-dfp-seg').innerHTML=F.filter(function(f){return rev||f[0]!=='review';}).map(function(f){var c=list.filter(function(a){return inF(a,f[0]);}).length;
    return '<button type=button data-dfal-f='+f[0]+' aria-pressed='+(f[0]===filter)+'>'+f[1]+(c&&f[0]!=='all'?' <span class=tabular-nums>'+c+'</span>':'')+'</button>';}).join('');
  pop.querySelector('.tt-dfal-list').innerHTML=body();}
var unseenAt=0;
// the provided dark window: opens just above its button, aligned on its left edge, 4px away, and stays on screen
function place(){var r=btn.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,w=Math.min(300,vw-16),left=Math.max(8,Math.min(vw-w-8,r.left));
  pop.style.width=w+'px';pop.style.left=left+'px';pop.style.right='';pop.style.top='';
  if(r.top<240){pop.style.bottom='';pop.style.top=(r.bottom+4)+'px';pop.style.maxHeight=Math.min(360,vh-r.bottom-12)+'px';pop.setAttribute('data-side','bottom');}
  else{pop.style.bottom=(vh-r.top+4)+'px';pop.style.maxHeight=Math.min(360,r.top-12)+'px';pop.setAttribute('data-side','top');}}
function show(){if(!btn)return;if(!pop){pop=d.createElement('div');pop.className='tt-dfal surface-inverted surface-glass';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Alerts');
    pop.innerHTML='<header class=tt-dfal-hd><div class=tt-dfal-tt><b class="text-lead text-foreground">Alerts</b><small class="text-caption text-muted-foreground"></small></div>'+
      '<button type=button class=tt-dfw-ib data-dfal-x aria-label="Close">'+IC.x+'</button><span class="tt-dfp-seg tt-dfal-seg" role=group aria-label="Show"></span></header><div class=tt-dfal-list></div>';
    pop.addEventListener('click',function(e){var b=e.target.closest('[data-dfal-f]');if(b){filter=b.getAttribute('data-dfal-f');paint();return;}if(e.target.closest('[data-dfal-x]')){close();return;}
      if(e.target.closest('[data-df-flow],[data-df-preview]'))setTimeout(close,0);});
    pop.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.remove();},true);}
  unseenAt=unseen();paint();d.body.appendChild(pop);place();btn.setAttribute('aria-expanded','true');
  // what is open is read: the count clears, the new ones keep their dot until the next opening
  try{localStorage.setItem(key(),JSON.stringify(seen().concat(list.map(function(a){return a.id;})).slice(-400)));}catch(e){}setTimeout(badge,0);
  setTimeout(function(){d.addEventListener('pointerdown',outside,true);},0);}
function outside(e){if(pop&&!pop.contains(e.target)&&!btn.contains(e.target))close();}
function close(){if(!pop||!pop.isConnected)return;d.removeEventListener('pointerdown',outside,true);pop.remove();btn.setAttribute('aria-expanded','false');}
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop&&pop.isConnected){e.stopPropagation();close();if(btn)btn.focus();}},true);
addEventListener('resize',function(){if(pop&&pop.isConnected)place();});
function update(model,wsId){ws=wsId||ws;rev=!!model.review;list=compute(model);badge();if(pop&&pop.isConnected)paint();}
window.ttDfAlerts={mount:mount,update:update,close:close,compute:compute};
})();
