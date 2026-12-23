(function(){
// Defense: the panel of the agent in the centre. Four tabs: Missions (its day, the schedule, the previous missions:
// a row opens the mission's workflow on the canvas), Workflow (its day on a 24h line and its procedure, step by step),
// Customize (what the team asks this agent to remember, its tone and its language, saved on the workspace) and
// Proofs (the pages and citations it left).
if(window.ttDfPanel)return;
var d=document,I=window.ttDfIcons,KI=window.ttDfStream.icons,K=window.ttDfModel.kinds;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg viewBox="0 0 18 18" width=16 height=16 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={list:S('<path d="M6.25 4.75h9M6.25 9h9M6.25 13.25h9M2.75 4.75h.5M2.75 9h.5M2.75 13.25h.5"/>'),done:S('<circle cx="9" cy="9" r="7.25"/><path d="M5.75 9.25l2.25 2.25 4.25-4.5"/>'),
  clock:S('<circle cx="9" cy="9" r="7.25"/><path d="M9 5v4l2.75 1.75"/>'),seal:S('<path d="M15.25 4.75L7 13 2.75 8.75"/>'),
  open:S('<path d="M10.75 2.75h4.5v4.5M15.25 2.75L8.5 9.5M13.25 10.5v3.25a1.5 1.5 0 0 1-1.5 1.5H4.25a1.5 1.5 0 0 1-1.5-1.5V6.25a1.5 1.5 0 0 1 1.5-1.5H7.5"/>'),
  go:'<svg viewBox="0 0 12 12" width=12 height=12 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M4.5 2.5L8 6 4.5 9.5"/></svg>'};
var ST={done:['Done','ok'],live:['Live','live'],scheduled:['Scheduled','sched'],waiting:['Awaiting you','wait'],failed:['Error','bad']};
var TONES=[['neutral','Neutral'],['expert','Expert'],['friendly','Friendly'],['bold','Bold']];
// the agent's language uses the interface's own Language picker (Settings › Appearance): same button, same window, same flags
var GLOBE='<span data-slot=flag aria-hidden=true class="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground"><svg viewBox="0 0 16 16" width=16 height=16 fill=none stroke=currentColor stroke-width=1.25><circle cx=8 cy=8 r=6.25 /><path d="M1.75 8h12.5M8 1.75c1.75 1.9 2.6 4 2.6 6.25S9.75 12.35 8 14.25C6.25 12.35 5.4 10.25 5.4 8S6.25 3.65 8 1.75z"/></svg></span>';
function langs(){var P=window.ttLangPick,N=P?P.names:{en:'English',fr:'Français',es:'Español',pt:'Português',de:'Deutsch',nl:'Nederlands',it:'Italiano',zh:'中文'};
  return [['auto','Same as the content',GLOBE]].concat(Object.keys(N).map(function(k){return [k,N[k],P?P.flag(k):''];}));}
function langVal(code){var L=langs().filter(function(l){return l[0]===code;})[0]||langs()[0];return '<span class="flex items-center gap-1.5">'+L[2]+'<span>'+esc(L[1])+'</span></span>';}
var CHEV='<svg viewBox="0 0 12 12" width=12 height=12 fill=currentColor aria-hidden=true class="size-3 shrink-0 text-muted-foreground"><path d="M6 8.5a.75.75 0 0 1-.53-.22L2.47 5.28a.75.75 0 0 1 1.06-1.06L6 6.69l2.47-2.47a.75.75 0 1 1 1.06 1.06l-3 3A.75.75 0 0 1 6 8.5z"/></svg>';
function langBtn(code,dis){var src=d.querySelector('#tt-portal-settings-appearance [data-slot=select-trigger][aria-label="Language"]'),b;
  if(src){b=src.cloneNode(true);b.removeAttribute('id');}else{b=mk('<button type=button data-slot=select-trigger class="flex items-center justify-between gap-1.5 rounded-lg border border-transparent bg-background py-2 pr-2 pl-2.5 text-body whitespace-nowrap shadow-control outline-none select-none disabled:cursor-not-allowed disabled:opacity-50"><span data-slot=select-value></span>'+CHEV+'</button>');}
  b.setAttribute('data-df-set','lang');b.setAttribute('data-v',code);b.setAttribute('aria-label','Language of the agent');b.setAttribute('aria-expanded','false');b.classList.add('tt-dfcu-lang');
  if(dis)b.setAttribute('disabled','');else b.removeAttribute('disabled');var v=b.querySelector('[data-slot=select-value]');if(v)v.innerHTML=langVal(code);
  var nx=b.nextElementSibling;if(nx&&nx.tagName==='INPUT')nx.remove();return b.outerHTML;}
var MAXM=250;
function hm(t){return t?new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'—';}
function dd(t){var x=new Date(t),n=new Date();return x.toDateString()===n.toDateString()?'Today':x.toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function sod(){var x=new Date();x.setHours(0,0,0,0);return x.getTime();}
var T=null,box=null,M=null,A=null,tab='missions',scope='agent',ctx=null,more=0,saveT=null,range=14;
function mk(h){var w=d.createElement('div');w.innerHTML=h;return w.firstElementChild;}
function ws(){return window.ttWS&&ttWS.cur&&ttWS.cur();}
function mount(aside,tpl,c){T=tpl;box=aside;ctx=c;
  var tl=box.querySelector('[role=tablist]'),tb=tl.querySelectorAll('[role=tab]'),on=tb[0].cloneNode(true),off=tb[1].cloneNode(true);tl.innerHTML='';tl.setAttribute('aria-label','Agent sections');
  [['missions','Missions'],['workflow','Workflow'],['customize','Customize'],['proofs','Proofs']].forEach(function(t,i){var b=(i?off:on).cloneNode(true);b.removeAttribute('data-testid');b.setAttribute('data-df-tab',t[0]);
    var l=b.querySelector('span:not([data-slot])');if(l)l.textContent=t[1];tl.appendChild(b);});
  box.addEventListener('click',onClick);box.addEventListener('input',onInput);box.addEventListener('change',onInput);
  box.addEventListener('focusout',function(e){if(saveT&&e.target.getAttribute&&e.target.getAttribute('data-df-set')==='memory'){clearTimeout(saveT);saveT=null;save();}});
  box.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.style.visibility='hidden';},true);}
function setTab(k){tab=k;[].forEach.call(box.querySelectorAll('[data-df-tab]'),function(b){var a=b.getAttribute('data-df-tab')===k;b.setAttribute('aria-selected',a?'true':'false');b.tabIndex=a?0:-1;
  if(a){b.setAttribute('data-active','');b.setAttribute('data-composite-item-active','');}else{b.removeAttribute('data-active');b.removeAttribute('data-composite-item-active');}});paint();}
// ---------- the source's pieces ----------
function section(title,status,first){var s=mk(T.sec);if(!first)s.classList.add('mt-3');s.querySelector('h3').textContent=title;var sl=s.querySelector('[data-testid="drawer status line"]');
  if(status==null)sl.remove();else{sl.removeAttribute('data-testid');sl.innerHTML=status;}var card=s.querySelector('[data-panel-card]');card.innerHTML='';return {el:s,card:card,line:sl};}
function statusLine(live,text,sub){return (live!=null?'<span aria-hidden=true class="size-1.25 flex-none rounded-full'+(live?' live-dot bg-status-dot tt-dfp-live':' tt-dfp-off')+'"></span>':'')+'<span class="flex-none text-foreground">'+esc(text)+'</span>'+(sub?'<span class="min-w-0 truncate">· '+esc(sub)+'</span>':'');}
function metrics(rows){var s=mk(T.sec),dl=s.querySelector('dl'),row=dl.firstElementChild;dl.removeAttribute('data-testid');dl.innerHTML='';
  rows.forEach(function(r){var x=row.cloneNode(true),ic=x.querySelector('[aria-hidden]'),lb=x.querySelector('[title]'),v=x.querySelector('dd');ic.innerHTML=r[0];lb.textContent=r[1];lb.title=r[1];v.innerHTML=r[2];dl.appendChild(x);});
  return dl.parentNode;}
function pill(m){var s=ST[m.status]||ST.done;return '<span class=tt-dfp-st data-s='+s[1]+'><i></i>'+s[0]+(m.expected?' · exp.':'')+'</span>';}
function agentOf(k){return M.agents.filter(function(a){return a.k===k;})[0];}
function empty(t){return '<p class=tt-dfp-empty>'+esc(t)+'</p>';}
// a mission row: it opens the mission's workflow
function rows(list,cols){return list.map(function(m){var a=agentOf(m.agent);
  return '<tr data-mid="'+esc(m.id)+'" tabindex=0 role=button aria-label="Open the workflow: '+esc(m.title)+'"><td><span class=tt-dfp-ag><span class=tt-dfp-at>'+I.svg(a.k)+'</span><span><b>'+esc(a.n)+'</b><small title="'+esc(m.title)+'">'+esc(m.title)+'</small></span></span></td>'+
    '<td>'+(cols==='prev'?dd(m.start)+'<small>'+hm(m.start)+'</small>':(dd(m.start)==='Today'?'':dd(m.start)+' ')+hm(m.sched))+'</td><td>'+pill(m)+'</td><td><span class=tt-dft-go>'+IC.go+'</span></td></tr>';}).join('');}
function table(list,cols,emptyText){return '<div class=tt-dft-w><table class=tt-dft><thead><tr><th>Mission</th><th>'+(cols==='prev'?'Date':'Planned')+'</th><th>Status</th><th><span class=sr-only>Open</span></th></tr></thead><tbody>'+
  (list.length?rows(list,cols):'<tr><td colspan=4>'+empty(emptyText)+'</td></tr>')+'</tbody></table></div>';}
// the status of the agent, with its clock: how long it has been at work, or the countdown to its next run
function now(a){var L=window.ttDfLive;
  if(a.live){var lm=a.missions.filter(function(m){return m.status==='live';})[0];return statusLine(true,'Working now')+(lm&&L?'<span class=tt-dfcd-w>for '+L.up(lm.start)+'</span>':'');}
  if(a.next)return statusLine(false,'Back at '+hm(a.next.start),dd(a.next.start)==='Today'?'':dd(a.next.start))+(L?'<span class=tt-dfcd-w>in '+L.cd(a.next.start)+'</span>':'');
  return statusLine(false,'Off shift');}
// ---------- tabs ----------
function missions(B){var a=A,L=scope==='team'?M.all:a.missions,t0=sod(),today=a.missions.filter(function(m){return m.start>=t0&&m.start<t0+864e5;});
  var s1=section('Now',now(a),true);
  s1.card.appendChild(metrics([[IC.list,'Missions today',String(today.length)],[IC.done,'Done today',String(today.filter(function(m){return m.status==='done';}).length)],
    [IC.clock,'Next run',a.next?hm(a.next.start)+(dd(a.next.start)!=='Today'?' <small class=tt-dfp-sm>'+dd(a.next.start)+'</small>':'')+(window.ttDfLive?' <small class=tt-dfp-sm>· in '+ttDfLive.cd(a.next.start)+'</small>':''):'—']]));B.appendChild(s1.el);
  // the landing chart, from the records: citations naming you, the actions behind them, what went live
  var co={agent:scope==='team'?null:a.k,days:range},sx=window.ttDfChart.stats(M,co);
  var s0=section('Defense','<span class=tt-dfp-seg role=group aria-label="Period"><button type=button data-df-range=7 aria-pressed='+(range===7)+'>7 d</button><button type=button data-df-range=14 aria-pressed='+(range===14)+'>14 d</button></span>');
  s0.card.innerHTML='<div class=tt-dfx-hd><span><b class=tabular-nums>'+sx.done+'</b> actions</span>'+(sx.failed?'<span><b class=tabular-nums>'+sx.failed+'</b> failed</span>':'')+(sx.wait?'<span><b class=tabular-nums>'+sx.wait+'</b> awaiting you</span>':'')+'<span><b class=tabular-nums>'+sx.pubs+'</b> published</span><span class=tt-dfx-sc>'+(scope==='team'?'Team':'This agent')+'</span></div><div data-df-chart></div>';
  B.appendChild(s0.el);window.ttDfChart.draw(s0.card.querySelector('[data-df-chart]'),M,co);
  var up=L.filter(function(m){return m.status==='scheduled'||m.status==='live'||m.start>=t0;}).sort(function(x,y){return x.start-y.start;});
  var s2=section('Schedule','<span class=tt-dfp-seg role=group aria-label="Scope"><button type=button data-df-scope=agent aria-pressed='+(scope==='agent')+'>This agent</button><button type=button data-df-scope=team aria-pressed='+(scope==='team')+'>Team</button></span>');
  s2.card.innerHTML=table(up,'up','Nothing planned yet: a new record brings the next mission.');B.appendChild(s2.el);
  var prev=L.filter(function(m){return m.status!=='scheduled'&&m.start<t0;}),n=10+more;
  var s3=section('Previous missions',statusLine(null,String(prev.length),prev.length===1?'mission':'missions'));s3.card.innerHTML=table(prev.slice(0,n),'prev','No previous mission yet.')+(prev.length>n?'<button type=button class=tt-dfp-more data-df-more>Show more</button>':'');B.appendChild(s3.el);}
function workflow(B){var a=A,t0=sod(),L=a.missions.filter(function(m){return m.start<t0+864e5&&(m.end||m.start)>=t0;}),t=Date.now();
  var s1=section('Today',now(a),true);
  var bl=L.map(function(m){var x=Math.max(0,(m.start-t0)/864e5*100),w=Math.max(1.2,((m.end||m.start)-m.start)/864e5*100);return '<button type=button class=tt-dfw-b data-s='+m.status+' data-df-open="'+esc(m.id)+'" data-df-tip="'+esc(m.id)+'" style="left:'+x.toFixed(2)+'%;width:'+Math.min(w,100-x).toFixed(2)+'%" aria-label="'+esc(hm(m.start)+' – '+hm(m.end||m.start)+' · '+m.title)+'"></button>';}).join('');
  s1.card.innerHTML='<div class=tt-dfd><div class=tt-dfw-tr>'+bl+'<i class=tt-dfw-now style="left:'+((t-t0)/864e5*100).toFixed(2)+'%"><b>'+hm(t)+'</b></i></div><div class=tt-dfw-ax><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div></div>';B.appendChild(s1.el);
  // the publishing week: this week only, one platform logo per content
  if(window.ttDfCal){var cal=ttDfCal.html(M),sc=section('Publishing',statusLine(null,String(cal.count))+'<span class="min-w-0 truncate">'+(cal.count===1?'content':'contents')+' this week</span>');sc.card.innerHTML=cal.html;B.appendChild(sc.el);}
  // its procedure: each step, with how often it ran over the last 7 days
  var wk=t-7*864e5,by={};a.missions.forEach(function(m){if(m.start>=wk)(m.steps||[]).forEach(function(s){by[s.k]=(by[s.k]||0)+1;});});
  var P=window.ttDfFlow.playbook(a.k),ref=a.missions.filter(function(m){return m.status==='live';})[0]||a.last||a.next;
  // the agent's reasoning, written live in a small scrollable box (the live mission, else the last one)
  var rm=a.missions.filter(function(m){return m.status==='live';})[0]||a.last;
  var s2=section(rm&&rm.status==='live'?'Live mission':'Last mission',null);
  s2.card.innerHTML='';if(window.ttDfReason)ttDfReason.mount(s2.card,rm,KI);
  if(ref)s2.card.insertAdjacentHTML('beforeend','<button type=button class=tt-dfp-more data-df-open="'+esc(ref.id)+'">Open '+(ref.status==='scheduled'?'the next':ref.status==='live'?'the live':'the last')+' mission\u2019s workflow</button>');B.appendChild(s2.el);}
function noteKey(w,k){const uid=window.ttSession?.()?.user?.id;return uid&&w?.id&&w.role!=='member'&&!new URLSearchParams(location.search).has('demo')?'uw:team:'+uid+':'+w.id+':'+k:null;}
function setting(){var w=ws(),s=w?.agent_settings?.[A.k]||{},key=noteKey(w,A.k);try{const copy=key&&JSON.parse(localStorage.getItem(key));if(copy)return {...copy,local:true};}catch{}return {memory:s.memory||'',tone:s.tone||'neutral',lang:s.lang||'auto'};}
function customize(B){var w=ws(),v=setting(),can=!!w&&w.role!=='member',dis=can?'':' disabled';
  var s1=section('Memory & instructions','<span data-df-saved>'+(v.local?'Saved locally':'')+'</span>',true);
  if(window.ttAI&&window.ttDialog3&&!new URLSearchParams(location.search).has('demo')){
    var ask=mk('<button type="button" class="tt-dfp-more">Ask the '+esc(A.n)+'</button>');
    ask.onclick=function(){var agent=A.k,name=A.n,workspace=w?.id;
      ttDialog3({title:'Ask the '+name,text:'A question uses your AI allowance. Web search shares the question with Bright Data and ChatGPT. Do not include private information.',fields:[{name:'question',label:'Question',placeholder:'What should we prioritize?'},{name:'web',label:'Research',value:'off',options:[{label:'Workspace only',value:'off'},{label:'Web search',value:'on'}]}],cta:'Ask',onConfirm:function(values){if(!workspace||ws()?.id!==workspace)throw Error('Workspace changed. Reopen this agent.');window.ttAI.ask(values.question,{fresh:true,agent:agent,web:values.web==='on'});}});
    };B.appendChild(ask);
  }
  s1.card.innerHTML='<div class=tt-dfcu><label class=sr-only for=tt-dfcu-m>Instructions for the '+esc(A.n)+'</label><textarea id=tt-dfcu-m data-df-set=memory maxlength='+MAXM+' rows=4 spellcheck=true placeholder="E.g. Never compare prices. Always mention our free plan."'+dis+'>'+esc(v.memory)+'</textarea>'+
    '<p class=tt-dfcu-h><span>Applied after sync.</span><span class=tabular-nums data-df-count>'+v.memory.length+'/'+MAXM+'</span></p></div>';B.appendChild(s1.el);
  if(noteKey(w,A.k)){const retry=mk('<button type="button" class="tt-dfp-more">Save & sync</button>');retry.onclick=()=>{clearTimeout(saveT);saveT=null;save();};B.appendChild(retry);}
  var s2=section('Voice',null);
  s2.card.innerHTML='<div class=tt-dfcu-r><span><b>Tone</b><small>How it writes and reports</small></span><span class="tt-dfp-seg tt-dfcu-seg" role=radiogroup aria-label="Tone">'+TONES.map(function(t){return '<button type=button role=radio data-df-set=tone data-v='+t[0]+' aria-checked='+(v.tone===t[0])+dis+'>'+t[1]+'</button>';}).join('')+'</span></div>'+
    '<div class="tt-dfcu-r border-t border-border"><span><b>Language</b><small>What it writes in</small></span>'+langBtn(v.lang,!can)+'</div>';B.appendChild(s2.el);
  if(!can)B.appendChild(mk('<p class=tt-dfp-empty>Only the owner and the admins of this workspace can change how an agent works.</p>'));}
function saved(text,bad){var el=box.querySelector('[data-df-saved]');if(!el)return;el.textContent=text;el.toggleAttribute('data-bad',!!bad);}
async function save(){const w=ws(),k=A?.k,key=noteKey(w,k),m=box.querySelector('[data-df-set=memory]'),t=box.querySelector('[data-df-set=tone][aria-checked=true]'),l=box.querySelector('[data-df-set=lang]');if(!key||!m||!t||!l)return;
 const fields={memory:m.value.slice(0,MAXM),tone:t.dataset.v,lang:l.dataset.v||'auto'},copy=JSON.stringify(fields);let local=false;
 try{localStorage.setItem(key,copy);local=true;}catch{}
 const active=()=>A?.k===k&&ws()?.id===w.id&&m.isConnected&&m.value===fields.memory;
 saved(local?'Saved locally · Syncing…':'Saving…');
 try{const r=await window.ttWorkspaceApi('PATCH',{id:w.id,agent_setting:{agent:k,...fields}});if(!r?.workspace?.agent_settings?.[k])throw Error();if(local&&localStorage.getItem(key)!==copy)return;if(local)localStorage.removeItem(key);if(!active())return;w.agent_settings=r.workspace.agent_settings;ttWS.save?.();saved('Saved');}catch{if(active())saved(local?'Saved locally · Not synced':'Not saved',!local);}}
function onInput(e){var el=e.target,k=el.getAttribute&&el.getAttribute('data-df-set');if(!k)return;
  if(k==='memory'){if(e.type==='input'){const key=noteKey(ws(),A?.k);if(key)try{localStorage.setItem(key,JSON.stringify({...setting(),memory:el.value.slice(0,MAXM)}));saved('Saved locally');}catch{saved('Local save failed',true);}}var c=box.querySelector('[data-df-count]');if(c)c.textContent=el.value.length+'/'+MAXM;if(e.type==='input'){clearTimeout(saveT);saveT=setTimeout(function(){saveT=null;save();},700);}return;}
}
// proofs: a skeleton at once, then the first 30 arrive together once their logos are ready; Show more adds 30
var PSTEP=30,pmore=0,ptok=0,plast='';
function proofRow(x,i){var h=x.p.label||'';return '<div class="tt-dfpr'+(i?' border-t border-border':'')+'"><img src="/api/logo?domain='+encodeURIComponent(h)+'" alt=""><div class=tt-dfpr-t><span class="block truncate font-semibold text-foreground text-body">'+esc(h)+'</span>'+
  '<span class="flex min-w-0 items-center gap-1.5 text-muted-foreground text-caption"><span class=shrink-0>'+esc(x.p.sub||'')+'</span><span>·</span><span class="min-w-0 truncate">'+esc(x.m.title)+'</span></span></div>'+
  (x.p.url?'<a class=tt-dfpr-o href="'+esc(x.p.url)+'" target=_blank rel=noopener aria-label="Open '+esc(h)+'">'+IC.open+'</a>':'')+'</div>';}
function proofSkel(n){var o='';for(var i=0;i<n;i++)o+='<div class="tt-dfpr tt-dfpr-sk'+(i?' border-t border-border':'')+'" aria-hidden=true><span class=tt-sk style="width:24px;height:24px;border-radius:6px"></span><div class=tt-dfpr-t><span class=tt-sk style="width:'+(38+i*7%30)+'%;height:.75rem"></span><span class=tt-sk style="width:'+(60+i*11%30)+'%;height:.625rem"></span></div></div>';return o;}
function proofs(B){var L=[];A.missions.forEach(function(m){(m.proofs||[]).forEach(function(p){L.push({p:p,m:m});});});
  var s=section('Proofs',statusLine(null,String(L.length),L.length===1?'proof':'proofs'),true),n=PSTEP+pmore,my=++ptok;B.appendChild(s.el);
  if(!L.length){s.card.innerHTML=empty('Pages and citations it leaves appear here.');return;}
  var out=L.slice(0,n).map(proofRow).join('')+(L.length>n?'<button type=button class=tt-dfp-more data-df-pmore>Show more · '+(L.length-n)+' left</button>':'');
  // already shown once (a data refresh, Show more): drawn at once, no skeleton flash
  if(plast===out){s.card.innerHTML=out;return;}plast=out;
  s.card.setAttribute('aria-busy','true');s.card.innerHTML=proofSkel(Math.min(6,L.length));
  var buf=d.createElement('div');buf.innerHTML=out;
  var imgs=[].slice.call(buf.querySelectorAll('img'));
  Promise.race([Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):null;})),new Promise(function(r){setTimeout(r,1500);})]).then(function(){
    if(my!==ptok||!s.card.isConnected)return;s.card.innerHTML='';while(buf.firstChild)s.card.appendChild(buf.firstChild);s.card.removeAttribute('aria-busy');});}
function paint(){if(!box||!A)return;var B=box.querySelector('[role=tabpanel]');
  // a refresh of the data never wipes what is being typed
  if(tab==='customize'&&B.contains(d.activeElement)&&B.getAttribute('data-ag')===A.k)return;
  B.innerHTML='';B.setAttribute('data-ag',A.k);({missions:missions,workflow:workflow,customize:customize,proofs:proofs})[tab](B);B.classList.remove('tt-dfp-in');void B.offsetWidth;B.classList.add('tt-dfp-in');}
function render(model,agent){var same=A&&A.k===agent.k;M=model;A=agent;if(!same){more=0;pmore=0;clearTimeout(saveT);}
  var hd=box.querySelector('header'),av=hd.querySelector('[data-slot=avatar]'),nm=hd.querySelector('button'),st=hd.querySelectorAll('.tabular-nums>span');
  av.setAttribute('data-dfa-host','');av.classList.add('tt-dfp-av');av.innerHTML=I.svg(agent.k);
  // the avatar opens the agent's profile
  av.setAttribute('data-df-profile','');av.setAttribute('role','button');av.setAttribute('tabindex','0');av.setAttribute('aria-label','Open the '+agent.n+' profile');av.title=agent.n+' · profile';
  if(nm){var h=d.createElement('h2');h.className='truncate text-title text-foreground';nm.replaceWith(h);nm=h;}else nm=hd.querySelector('h2');nm.textContent=agent.n;
  var done=agent.missions.filter(function(m){return m.status==='done';}).length,pf=agent.missions.reduce(function(n,m){return n+(m.proofs||[]).length;},0);
  if(st[0])st[0].innerHTML=IC.done.replace('width=16 height=16','width=14 height=14')+done+' done';if(st[1])st[1].innerHTML=IC.seal.replace('width=16 height=16','width=14 height=14')+pf+' proofs';
  // the reference header shows the name and its figures only: no role sentence beside them
  var role=hd.querySelector('.tt-dfp-role');if(role)role.remove();
  setTab(tab);}
function find(id){return M.all.filter(function(m){return m.id===id;})[0];}
function onClick(e){var b;
  if((b=e.target.closest('[data-df-tab]'))){setTab(b.getAttribute('data-df-tab'));return;}
  if((b=e.target.closest('[data-df-scope]'))){scope=b.getAttribute('data-df-scope');paint();return;}
  if((b=e.target.closest('[data-df-more]'))){more+=10;paint();return;}
  if((b=e.target.closest('[data-df-pmore]'))){pmore+=PSTEP;paint();return;}
  if((b=e.target.closest('[data-df-range]'))){range=+b.getAttribute('data-df-range');paint();return;}
  if(e.target.closest('[data-df-preview],[data-df-flow],[data-df-approve]'))return;
  if((b=e.target.closest('[data-df-set=lang]'))){e.preventDefault();e.stopPropagation();if(b.disabled||!window.ttLangPick)return;
    ttLangPick.pick(b,langs(),b.getAttribute('data-v'),function(c){b.setAttribute('data-v',c);var v=b.querySelector('[data-slot=select-value]');if(v)v.innerHTML=langVal(c);clearTimeout(saveT);save();});return;}
  if((b=e.target.closest('[data-df-set=tone]'))){if(b.disabled)return;[].forEach.call(b.parentNode.children,function(x){x.setAttribute('aria-checked',x===b?'true':'false');});clearTimeout(saveT);save();return;}
  if((b=e.target.closest('[data-df-open]'))){var m=find(b.getAttribute('data-df-open'));if(m&&ctx.onOpen)ctx.onOpen(m);return;}
  if(e.target.closest('a'))return;
  if((b=e.target.closest('tr[data-mid]'))){var m2=find(b.getAttribute('data-mid'));if(m2&&ctx.onOpen)ctx.onOpen(m2);}}
d.addEventListener('keydown',function(e){if((e.key!=='Enter'&&e.key!==' ')||!box||!e.target.matches||!e.target.matches('tr[data-mid]')||!box.contains(e.target))return;e.preventDefault();e.target.click();});
window.ttDfPanel={mount:mount,render:render,tab:setTab};
})();
