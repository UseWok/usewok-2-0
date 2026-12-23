(function(){
// Strategist › Activity: the provided windows of the Activity filters, cloned from the reference
// (public/tt-parts/st-pop.html: act-type, act-tracker, act-range). Type is a Select; Contents is a checkbox list
// applied when the window closes; the date range picker has presets, two months and Apply.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,d=document,DAY=864e5;
function P(){return ST.pop;}
function sod(t){var x=new Date(t);x.setHours(0,0,0,0);return x.getTime();}
function addD(t,n){var x=new Date(t);x.setDate(x.getDate()+n);return sod(x);}
function fmt(t,y){return new Date(t).toLocaleDateString('en-US',y===false?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'});}
// the text of a trigger, keeping its icons in place
function label(btn,t){var v=q('[data-slot=select-value]',btn);if(v){v.textContent=t;return;}
  var tn=[].slice.call(btn.childNodes).filter(function(n){return n.nodeType===3&&n.textContent.trim();});
  if(tn.length){tn[0].textContent=t;tn.slice(1).forEach(function(n){n.remove();});}else btn.appendChild(d.createTextNode(t));}

// ---------- Type: the provided Select ----------
function typePop(btn,opts,cur,pick){P().ready('act-type',function(){var n=P().tpl('act-type'),list=q('[role=listbox]',n),its=qa('[role=option]',list),on=its[0].cloneNode(true),off=its[1].cloneNode(true);
  list.innerHTML='';list.removeAttribute('id');list.setAttribute('aria-label',btn.getAttribute('aria-label')||'');
  opts.forEach(function(o){var it=(o[0]===cur?on:off).cloneNode(true);q('div',it).textContent=o[1];it.setAttribute('data-v',o[0]);list.appendChild(it);});
  var all=qa('[role=option]',list),hi=-1;
  function mark(i){hi=i;all.forEach(function(x,j){x.toggleAttribute('data-highlighted',j===i);});if(all[i])all[i].focus({preventScroll:false});}
  list.addEventListener('pointermove',function(e){var o=e.target.closest('[role=option]');if(o&&all.indexOf(o)!==hi)mark(all.indexOf(o));});
  list.addEventListener('pointerleave',function(){hi=-1;all.forEach(function(x){x.removeAttribute('data-highlighted');});});
  list.addEventListener('click',function(e){var o=e.target.closest('[role=option]');if(!o)return;P().close();pick(o.getAttribute('data-v'));});
  n.addEventListener('keydown',function(e){var s=all.map(function(x){return x.getAttribute('aria-selected');}).indexOf('true');
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();mark(hi<0?Math.max(0,s):(hi+(e.key==='ArrowDown'?1:all.length-1))%all.length);}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(all[hi])all[hi].click();}});
  P().open(btn,n,'start');mark(Math.max(0,all.map(function(x){return x.getAttribute('aria-selected');}).indexOf('true')));});}

// ---------- Contents: checkbox list, applied when the window closes ----------
function trackerPop(btn,D,sel,apply){P().ready('act-tracker',function(){var n=P().tpl('act-tracker'),grid=q('.grid',n),labs=qa(':scope>label',grid);
  var allT=labs[0].cloneNode(true),onT=labs.filter(function(l){return q('[role=checkbox][aria-checked=true]',l);})[0].cloneNode(true),offT=labs.filter(function(l,i){return i&&q('[role=checkbox][aria-checked=false]',l);})[0].cloneNode(true);
  var chkOn=q('[role=checkbox]',onT),chkOff=q('[role=checkbox]',offT),cur=sel.slice(),ids=D.contents.map(function(c){return c.id;});
  function setChk(l,on){var c=q('[role=checkbox]',l);c.replaceWith((on?chkOn:chkOff).cloneNode(true));var i=q('input',l);if(i)i.checked=on;
    l.classList.toggle('bg-muted',on);l.classList.toggle('text-foreground',on);}
  function row(c){var l=offT.cloneNode(true),img=q('img',l);l.setAttribute('data-c',c?c.id:'');
    if(c){var sp=q(':scope>span:last-child',l);sp.textContent=c.title;sp.title=c.title;l.title=c.title;
      if(c.image_url)h.setImg(img,c.image_url,'');else h.pending(img,'');}
    return l;}
  function paint(){grid.innerHTML='';var a=allT.cloneNode(true);a.setAttribute('data-c','');[].slice.call(a.childNodes).forEach(function(x){if(x.nodeType===3)x.remove();});a.appendChild(d.createTextNode('All contents'));setChk(a,!cur.length);grid.appendChild(a);
    D.contents.forEach(function(c){var l=row(c);setChk(l,cur.indexOf(c.id)>=0);grid.appendChild(l);});}
  grid.addEventListener('click',function(e){var l=e.target.closest('label[data-c]');if(!l)return;e.preventDefault();var id=l.getAttribute('data-c');
    if(!id)cur=[];else{var i=cur.indexOf(id);if(i>=0)cur.splice(i,1);else cur.push(id);if(cur.length===ids.length)cur=[];}
    var y=grid.scrollTop;paint();grid.scrollTop=y;var f=q('label[data-c="'+id+'"] [role=checkbox]',grid);if(f)f.focus({preventScroll:true});});
  grid.addEventListener('keydown',function(e){if((e.key===' '||e.key==='Enter')&&e.target.closest('[role=checkbox]')){e.preventDefault();e.target.closest('label').click();}});
  paint();P().open(btn,n,'start',function(){if(cur.join()!==sel.join())apply(cur);});n.focus({preventScroll:true});});}

// ---------- Date range: presets, two months, Start / End fields, Save preset, Clear, Apply ----------
var PKEY='tt-st2-act-presets';
function saved(){try{return JSON.parse(localStorage.getItem(PKEY)||'[]').filter(function(p){return p&&p.from&&p.to;});}catch(e){return [];}}
function quarterOf(t){var x=new Date(t);return Math.floor(x.getMonth()/3);}
function presets(){var t=sod(Date.now()),x=new Date(t),y=x.getFullYear(),m=x.getMonth(),dow=(x.getDay()+6)%7,qs=new Date(y,quarterOf(t)*3,1).getTime();
  return {main:[['today','Today',t,t],['yesterday','Yesterday',addD(t,-1),addD(t,-1)],['last7','Last 7 days',addD(t,-6),t],['last14','Last 14 days',addD(t,-13),t],['last30','Last 30 days',addD(t,-29),t],['last90','Last 90 days',addD(t,-89),t],['last365','Last 12 months',sod(new Date(y-1,m,x.getDate()+1)),t]],
    calendar:[['wtd','Week to date',addD(t,-dow),t],['lw','Last week',addD(t,-dow-7),addD(t,-dow-1)],['mtd','Month to date',new Date(y,m,1).getTime(),t],['lm','Last month',new Date(y,m-1,1).getTime(),new Date(y,m,0).getTime()],
      ['qtd','Quarter to date',qs,t],['lq','Last quarter',new Date(y,quarterOf(t)*3-3,1).getTime(),addD(qs,-1)],['ytd','Year to date',new Date(y,0,1).getTime(),t],['ly','Last year',new Date(y-1,0,1).getTime(),new Date(y-1,11,31).getTime()]],
    quarter:[0,1,2,3,4,5,6,7].map(function(i){var qi=quarterOf(t)-i,yy=y+Math.floor(qi/4),qq=((qi%4)+4)%4,a=new Date(yy,qq*3,1).getTime(),b=new Date(yy,qq*3+3,0).getTime();return ['q'+yy+qq,'Q'+(qq+1)+' '+yy,a,Math.min(b,t)];}),
    seasonal:[['bf','Black Friday',function(yy){var n=new Date(yy,10,1),th=1+((4-n.getDay()+7)%7)+21;return [new Date(yy,10,th).getTime(),new Date(yy,10,th+4).getTime()];}],
      ['xmas','Christmas season',function(yy){return [new Date(yy,11,1).getTime(),new Date(yy,11,25).getTime()];}],
      ['ny','New Year',function(yy){return [new Date(yy-1,11,26).getTime(),new Date(yy,0,7).getTime()];}],
      ['val','Valentine’s Day',function(yy){return [new Date(yy,1,1).getTime(),new Date(yy,1,14).getTime()];}],
      ['summer','Summer',function(yy){return [new Date(yy,5,21).getTime(),new Date(yy,8,22).getTime()];}],
      ['bts','Back to school',function(yy){return [new Date(yy,7,15).getTime(),new Date(yy,8,15).getTime()];}]].map(function(s){var r=s[2](y);if(r[0]>t)r=s[2](y-1);return [s[0],s[1],r[0],Math.min(r[1],t)];})};}
ST.actRange=function(key){var all=presets(),list=all.main.concat(all.calendar,all.quarter,all.seasonal),p=list.filter(function(x){return x[0]===key;})[0];return p?{key:p[0],label:p[1],from:p[2],to:p[3]}:null;};
ST.actRangeLabel=function(r){if(!r||!r.from)return 'All time';if(r.label)return r.label;return r.from===r.to?fmt(r.from):fmt(r.from,false)+' → '+fmt(r.to,false);};

function rangePop(btn,R,apply){P().ready('act-range',function(){var n=P().tpl('act-range'),panes=qa('.absolute.inset-0',n),main=panes[0],sub=panes[1];
  var itemT=qa(':scope>button',main)[0].cloneNode(true),sepT=q(':scope>div',main).cloneNode(true),subBtnT=qa(':scope>button',main).filter(function(b){return q('span.truncate',b);})[0].cloneNode(true),backT=q(':scope>button',sub).cloneNode(true);
  var A={from:R&&R.from||null,to:R&&R.to||null,key:R&&R.key||null},today=sod(Date.now()),P$=presets();
  var view=new Date(A.to||today);view=new Date(view.getFullYear(),view.getMonth(),1);
  // the two months on screen are consecutive; the right one never goes past the current month
  var cals=qa('[data-slot=calendar]',n),inS=q('input[aria-label=Start]',n),inE=q('input[aria-label=End]',n),foot=q('.border-t.border-border.px-3',n),cnt=q('span.tabular-nums',foot),fb=qa('button',foot),saveB=fb[0],clearB=fb[1],applyB=fb[2];
  var grid0=q('[role=grid]',cals[0]),rowT=qa('[role=row]',grid0)[1].cloneNode(false),hdr=qa('[role=row]',grid0)[0].cloneNode(true);
  var emptyT=q('[role=gridcell][aria-hidden=true]',grid0).cloneNode(true),edgeC=q('[role=gridcell][aria-selected=true]',n),dayT=null,dot=q('[aria-current=date] span',n);
  qa('[role=gridcell]',n).some(function(c){var b=q('button',c);if(b&&!b.disabled&&!c.hasAttribute('aria-selected')&&!b.hasAttribute('aria-current')){dayT=c.cloneNode(true);return true;}});
  var edgeCls=edgeC?q('button',edgeC).className:'';dot=dot?dot.cloneNode(true):null;
  function item(k,lab,on){var b=itemT.cloneNode(true);b.textContent=lab;b.setAttribute('data-p',k);if(on){b.classList.remove('text-muted-foreground');b.classList.add('bg-filter-panel-row-on','text-foreground');b.setAttribute('aria-pressed','true');}else b.setAttribute('aria-pressed','false');return b;}
  function paintMain(){main.innerHTML='';P$.main.forEach(function(p){main.appendChild(item(p[0],p[1],A.key===p[0]));});
    saved().forEach(function(p,i){main.appendChild(item('s'+i,p.label,A.key==='s'+i));});main.appendChild(sepT.cloneNode(true));
    [['calendar','Calendar'],['quarter','Quarter'],['seasonal','Seasonal events']].forEach(function(s){var b=subBtnT.cloneNode(true);q('span.truncate',b).textContent=s[1];b.setAttribute('data-sub',s[0]);main.appendChild(b);});}
  function showSub(k){var off=!k;main.style.transform=off?'translateX(0)':'translateX(-100%)';sub.style.transform=off?'translateX(100%)':'translateX(0)';
    main.toggleAttribute('inert',!off);main.setAttribute('aria-hidden',off?'false':'true');sub.toggleAttribute('inert',off);sub.setAttribute('aria-hidden',off?'true':'false');
    if(!k)return;sub.innerHTML='';var b=backT.cloneNode(true);q('span.truncate',b).textContent={calendar:'Calendar',quarter:'Quarter',seasonal:'Seasonal events'}[k];b.setAttribute('data-back','');sub.appendChild(b);sub.appendChild(sepT.cloneNode(true));
    P$[k].forEach(function(p){sub.appendChild(item(p[0],p[1],A.key===p[0]));});}
  [main,sub].forEach(function(p){p.classList.remove('-translate-x-full','translate-x-0','translate-x-full');});
  function day(t){var c=dayT.cloneNode(true),b=q('button',c),dt=new Date(t);b.textContent=dt.getDate();b.setAttribute('data-day',t);b.removeAttribute('aria-current');
    b.setAttribute('aria-label',dt.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}));b.disabled=t>today;
    var to=A.to||A.from,edge=t===A.from||t===to,mid=A.from&&to&&t>A.from&&t<to;
    if(edge){c.setAttribute('aria-selected','true');b.className=edgeCls;}else if(mid){c.classList.add('tt-act-mid');}
    if(A.from&&to&&to>A.from){if(t===A.from)c.classList.add('tt-act-s');if(t===to)c.classList.add('tt-act-e');}
    if(t===today){b.setAttribute('aria-current','date');if(dot)b.appendChild(dot.cloneNode(true));}return c;}
  function month(cal,m){var g=q('[role=grid]',cal),y=m.getFullYear(),mo=m.getMonth(),first=new Date(y,mo,1),len=new Date(y,mo+1,0).getDate(),lead=(first.getDay()+6)%7,cells=[];
    for(var i=0;i<lead;i++)cells.push(emptyT.cloneNode(true));for(var dd=1;dd<=len;dd++)cells.push(day(new Date(y,mo,dd).getTime()));while(cells.length%7||cells.length<42)cells.push(emptyT.cloneNode(true));
    g.innerHTML='';g.appendChild(hdr.cloneNode(true));for(var r=0;r<cells.length;r+=7){var row=rowT.cloneNode(false);cells.slice(r,r+7).forEach(function(c){row.appendChild(c);});g.appendChild(row);}
    var name=m.toLocaleDateString('en-US',{month:'long',year:'numeric'}),tb=q('[data-calendar-title]',cal);q('span',tb).textContent=name;tb.setAttribute('aria-label','Back to '+new Date(today).toLocaleDateString('en-US',{month:'long',year:'numeric'}));
    var nx=q('[aria-label="Next month"]',cal);nx.disabled=new Date(y,mo+1,1).getTime()>today;}
  function paint(){var left=new Date(view.getFullYear(),view.getMonth()-1,1);month(cals[0],left);month(cals[1],view);
    q('[aria-label="Next month"]',cals[0]).disabled=new Date(view.getFullYear(),view.getMonth()+1,1).getTime()>today;
    inS.value=A.from?fmt(A.from):'';inE.value=A.to?fmt(A.to):'';inS.placeholder=inE.placeholder=fmt(today);
    var to=A.to||A.from,nd=A.from?Math.round((to-A.from)/DAY)+1:0;cnt.textContent=nd?nd+(nd===1?' day selected':' days selected'):'No dates selected';
    saveB.disabled=!A.from;paintMain();}
  function go(dir){view=new Date(view.getFullYear(),view.getMonth()+dir,1);if(view.getTime()>today)view=new Date(new Date(today).getFullYear(),new Date(today).getMonth(),1);paint();}
  function setPreset(k){var p=P$.main.concat(P$.calendar,P$.quarter,P$.seasonal).filter(function(x){return x[0]===k;})[0],s=/^s\d+$/.test(k)?saved()[+k.slice(1)]:null;
    if(p){A={from:p[2],to:p[3],key:k};}else if(s){A={from:s.from,to:Math.min(s.to,today),key:k};}else return;view=new Date(new Date(A.to).getFullYear(),new Date(A.to).getMonth(),1);paint();}
  n.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-p')){setPreset(b.getAttribute('data-p'));if(!sub.hasAttribute('inert'))showSub(sub.getAttribute('data-k'));return;}
    if(b.hasAttribute('data-sub')){sub.setAttribute('data-k',b.getAttribute('data-sub'));showSub(b.getAttribute('data-sub'));var f=q('[data-back]',sub);if(f)f.focus();return;}
    if(b.hasAttribute('data-back')){showSub(null);return;}
    if(b.hasAttribute('data-day')){var t=+b.getAttribute('data-day');if(!A.from||A.to){A={from:t,to:null,key:null};}else if(t<A.from){A={from:t,to:A.from,key:null};}else A={from:A.from,to:t,key:null};paint();var f2=q('[data-day="'+t+'"]',n);if(f2)f2.focus();return;}
    var lab=b.getAttribute('aria-label')||'';if(lab==='Previous month'){go(-1);return;}if(lab==='Next month'){go(1);return;}
    if(b.hasAttribute('data-calendar-title')){view=new Date(new Date(today).getFullYear(),new Date(today).getMonth(),1);paint();return;}
    if(b===saveB){var list=saved(),to=A.to||A.from;list.unshift({label:A.from===to?fmt(A.from):fmt(A.from,false)+' → '+fmt(to,false),from:A.from,to:to});try{localStorage.setItem(PKEY,JSON.stringify(list.slice(0,5)));}catch(x){}A.key='s0';paint();h.toast('Preset saved');return;}
    if(b===clearB){A={from:null,to:null,key:null};paint();return;}
    if(b===applyB){var r=A.from?{from:A.from,to:A.to||A.from,key:A.key}:{from:null,to:null,key:'all'};var pp=A.key&&(P$.main.concat(P$.calendar,P$.quarter,P$.seasonal).filter(function(x){return x[0]===A.key;})[0]);
      if(pp)r.label=pp[1];else if(A.key&&/^s\d+$/.test(A.key))r.label=(saved()[+A.key.slice(1)]||{}).label;P().close();apply(r);}});
  // typed dates: any readable date, never in the future
  [inS,inE].forEach(function(inp,i){function take(){var v=Date.parse(inp.value);if(!inp.value.trim()||!isFinite(v)){paint();return;}v=Math.min(sod(v),today);
      if(i===0){A={from:v,to:A.to&&A.to>=v?A.to:null,key:null};}else{A={from:A.from&&A.from<=v?A.from:v,to:v,key:null};}view=new Date(new Date(A.to||A.from).getFullYear(),new Date(A.to||A.from).getMonth(),1);paint();}
    inp.addEventListener('change',take);inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();take();}});});
  showSub(null);paint();P().open(btn,n,'start',null,{sheet:true});n.focus({preventScroll:true});});}

ST.actPop={type:typePop,tracker:trackerPop,range:rangePop,label:label};
})();
