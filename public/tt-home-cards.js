(function(){
// Home card row: nine cards built on the row's own card frame, each showing what the agents did and what it changed.
// The Extension card and the old insight cards are removed. Data: Defense model, Strategist records, /api/home-cards.
var d=document,rail=d.querySelector('#tt-view-home [data-testid="workspace home card rail"]');if(!rail||!window.ttHcViews)return;
var V=window.ttHcViews,old=[].slice.call(rail.children).filter(function(s){return s.tagName==='SECTION'&&!s.querySelector('[data-testid="black-friday-home-card"]');});
var tpl=old.filter(function(s){return !s.querySelector('[aria-label="Extension"]');})[0]||old[0];if(!tpl)return;
var D={model:null,raw:null,cites:null,pack:null,ex:null},els={};
function ws(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return w&&w.id;}
function tok(){return Promise.resolve(typeof window.ttToken==='function'?ttToken():null);}
// frames: the row's own card section (size, corners, border, surface), emptied
V.cards.forEach(function(c){var s=tpl.cloneNode(false);s.classList.remove('p-2','pb-0','hover:border-foreground/15','has-[>a:active]:scale-[0.98]','has-[>button:active]:scale-[0.98]');s.setAttribute('data-hc',c[0]);s.setAttribute('aria-label',c[1]);
  s.innerHTML='<div class=hc><header class=hc-h><span class=hc-ic>'+V.icon(c[2])+'</span><span class=hc-t>'+V.esc(c[1])+'</span>'+'</header><div class=hc-b></div></div>';
  els[c[0]]=s.querySelector('.hc-b');rail.appendChild(s);});
old.forEach(function(s){s.remove();});
function snapshot(){return !D.cites?.total&&D.pack?.breakdown?{...D,cites:{...D.cites,...D.pack.breakdown}}:D;}
window.uwCitations.bind(els.engines.previousElementSibling,snapshot,()=>paint('engines'));
function paint(k){var c=V.cards.filter(function(x){return x[0]===k;})[0],el=els[k];if(!c||!el)return;
  // the header mark appears as soon as the agent icons are loaded
  var ic=el.parentNode.querySelector('.hc-ic');if(ic&&!ic.firstChild)ic.innerHTML=V.icon(c[2]);
  var view=snapshot();
  if(k==='engines')el.parentNode.querySelector('.uw-ai-select').disabled=!D.pack?.assistantKeys?.length||!window.ttDfModel;
  var h=c[3](view);el.closest('[data-hc]').hidden=false;
  if(h==='<p class=hc-empty></p>')h='<p class=hc-empty>No activity yet</p>';
  if(el.__h===h)return;el.__h=h;el.innerHTML=h;}
function all(){V.cards.forEach(function(c){paint(c[0]);});}
var auditAsked={};
function load(){var id=ws();if(!id)return setTimeout(load,400);
  tok().then(function(t){if(!t)return setTimeout(load,400);var h={headers:{authorization:'Bearer '+t},cache:'no-store'},j=function(r){return r.ok?r.json():null;};
    fetch('/api/home-cards?ws='+encodeURIComponent(id),h).then(j).then(function(v){if(ws()!==id)return;D.cites=v||{total:0,types:[],channels:[],presence:[],engines:[],audit:null};
      // the brand ranking of Explorer › Competitors, read from the same payload the table reads
      D.ex=D.pack?.explorer||{};all();
      // the daily audit of the site (and the weekly one of the competitors) runs as soon as it is due
      var a=v&&v.audit,due=!a||Date.now()-Date.parse(a.checked_at)>864e5;
      if(v&&due&&!auditAsked[id]){auditAsked[id]=1;fetch('/api/site-audit?ws='+encodeURIComponent(id),h).then(function(){return fetch('/api/site-audit?part=rivals&ws='+encodeURIComponent(id),h);}).then(function(){if(ws()===id)load();}).catch(function(){});}}).catch(function(){});
    fetch('/api/strategist?ws='+encodeURIComponent(id),h).then(j).then(function(v){if(v&&ws()===id){D.raw=v;activity(id);paint('shipped');}}).catch(function(){});});}
rail.setAttribute('aria-label','Workspace activity');
V.bind(rail);all();load();
d.addEventListener('DOMContentLoaded',function(){activity(ws());},{once:true});
function activity(id){if(!D.raw||!window.ttDfModel)return;
 var data=D.raw;
 if((!data.sources.length||data.preview)&&D.pack?.scanSources?.length)data=Object.assign({},data,{sources:D.pack.scanSources});
 D.model=ttDfModel.build(data);all();window.ttHomeActivity={id:id,model:D.model,raw:D.raw};d.dispatchEvent(new CustomEvent('tt-home-activity',{detail:window.ttHomeActivity}));}
d.addEventListener('tt-home-metrics',function(e){if(e.detail.workspace_id!==ws())return;D.pack=e.detail;D.ex=e.detail.explorer;activity(ws());all();});
if(window.ttHomeMetrics&&window.ttHomeMetrics.workspace_id===ws()){D.pack=window.ttHomeMetrics;D.ex=D.pack.explorer;}
setInterval(function(){if(!d.hidden)load();},60000);
var last=ws();setInterval(function(){var id=ws();if(id!==last){last=id;window.ttHomeActivity=null;D={model:null,raw:null,cites:null,pack:null,ex:null};all();if(id)load();}},300);
})();
