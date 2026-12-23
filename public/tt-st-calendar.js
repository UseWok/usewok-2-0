(function(){
// Strategist › Calendar: the month of contents (published, scheduled, waiting for approval or planned),
// the month switcher, a status filter and the Human review policy of the workspace.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa;
var F={mo:0,status:'all',plat:'all'},MAXMO=12;
var FILTERS=[['all','All contents'],['published','Published'],['scheduled','Scheduled'],['in_review','Awaiting approval'],['planned','Planned']];
var DOT={published:'live',scheduled:'scheduled',in_review:'review',planned:'planned'};
function key(t){var x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
function dateOf(c){return c.published_at||c.scheduled_at||null;}
ST.dayKey=key;

function chips(btn,list,evTpl){if(!list.length)return;var old=btn.children[1];if(old)old.remove();
  var box=evTpl.cloneNode(true),kids=qa(':scope>span',box),chip=kids[0].cloneNode(true),more=kids[kids.length-1].cloneNode(true);box.innerHTML='';
  list.slice(0,4).forEach(function(c){var ch=chip.cloneNode(true);ch.setAttribute('data-st-chip',c.id);ch.title=c.title;var can=ST.canonical(c),pl=can?can.platform:c.primary_platform;var sp=qa(':scope>span',ch);if(c.image_url)h.setImg(q('img',ch),c.image_url,'');else h.pending(q('img',ch),'Cover pending');sp[0].textContent=c.title;if(sp[1])sp[1].innerHTML='<span class="tt-st2-sdot" data-s="'+DOT[c.status]+'" title="'+h.esc(ST.STATUS[c.status])+'"></span>';box.appendChild(ch);});
  if(list.length>4){more.textContent='+'+(list.length-4)+' more';more.classList.add('tt-st2-cmore');box.appendChild(more);}btn.appendChild(box);}
// Human review: one button; it opens the dark menu of the account menu (Autopilot, or Review with a 24, 48 or 72 hour window)
var SHIELD='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 1.8l5 2v4c0 3.2-2.2 5.4-5 6.4-2.8-1-5-3.2-5-6.4v-4z"/><path d="M5.8 8.2l1.6 1.6 2.9-3.2"/></svg>';
var CHECK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7"/></svg>';
var CHEV='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>';
var BOLT='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z"/></svg>';
function reviewSwitch(D){var on=D.review!==false,hrs=D.review_hours==null?48:D.review_hours;
  return '<button type="button" aria-haspopup="menu" aria-expanded="false" data-st-review class="tt-st2-rv" aria-label="Human review: '+(on?(hrs?'review within '+hrs+' hours':'review with no time limit'):'autopilot')+'"'+(D.canManage?'':' disabled title="Only workspace owners and admins can change this"')+'>'+
    '<span class="tt-rv-ic" data-k="'+(on?'review':'auto')+'">'+(on?SHIELD:BOLT)+'</span><span class="tt-rv-l">'+(on?'Human review':'Autopilot')+'</span></button>';}
// the switch animates when the mode changes: the glyph turns and pops in, the label slides in
var lastMode=null;
(function(){var s=document.createElement('style');s.textContent=
  '.tt-rv-ic{display:inline-grid;place-items:center;flex:none}.tt-rv-ic svg{width:14px;height:14px}'+
  '.tt-st2-rv[data-swap] .tt-rv-ic{animation:ttRvIc .42s cubic-bezier(.34,1.56,.64,1)}.tt-st2-rv[data-swap] .tt-rv-l{animation:ttRvL .3s cubic-bezier(.22,1,.36,1)}'+
  '@keyframes ttRvIc{0%{transform:rotate(-90deg) scale(.4);opacity:0}100%{transform:none;opacity:1}}@keyframes ttRvL{from{opacity:0;transform:translateY(5px)}}'+
  '.tt-cal-in{animation:ttCalIn .34s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i)*7ms)}@keyframes ttCalIn{from{opacity:0;transform:translateY(6px)}}'+
  '@media (prefers-reduced-motion:reduce){.tt-st2-rv[data-swap] *,.tt-cal-in{animation:none!important}}';document.head.appendChild(s);})();
function markReview(panel,D){var b=panel.querySelector('[data-st-review]');if(!b)return;var mode=D.review!==false?'review':'auto';b.toggleAttribute('data-auto',mode==='auto');
  if(lastMode&&lastMode!==mode)b.setAttribute('data-swap','');lastMode=mode;}
var rvm=null;
function closeReview(){if(!rvm)return;rvm.el.remove();rvm.btn.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',rvm.out,true);removeEventListener('resize',closeReview);removeEventListener('scroll',rvm.sc,true);rvm=null;}
function reviewMenu(btn,D,waiting){if(rvm){closeReview();return;}var on=D.review!==false,hrs=D.review_hours==null?48:D.review_hours,m=document.createElement('div');
  m.className='tt-rvm surface-inverted surface-glass';m.setAttribute('role','menu');m.setAttribute('aria-label','Human review');
  m.innerHTML='<button type="button" role="menuitemradio" aria-checked="'+!on+'" data-rv="auto" class="tt-rvm__i">'+BOLT+'<span>Autopilot</span><i>'+(on?'':CHECK)+'</i></button>'+
    '<button type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-rv="review" class="tt-rvm__i">'+SHIELD+'<span>Review</span><em>'+(on?(hrs?hrs+'h':'Never'):'')+'</em><i>'+CHEV+'</i></button>'+
    '<div class="tt-rvm__sub surface-inverted surface-glass" role="menu" aria-label="Review window" hidden>'+[24,48,72,0].map(function(x){return '<button type="button" role="menuitemradio" aria-checked="'+(on&&hrs===x)+'" data-rv-h="'+x+'" class="tt-rvm__i"><span>'+(x?x+' hours':'Never')+'</span><i>'+(on&&hrs===x?CHECK:'')+'</i></button>';}).join('')+
    '<p class="tt-rvm__n">Contents still waiting after this window are published automatically.</p></div>';
  document.body.appendChild(m);var sub=m.querySelector('.tt-rvm__sub'),rb=m.querySelector('[data-rv=review]');
  // placed under the button, always inside the screen
  var r=btn.getBoundingClientRect(),W=m.offsetWidth,x=Math.max(8,Math.min(r.right-W,innerWidth-W-8)),y=r.bottom+6;if(y+m.offsetHeight>innerHeight-8)y=Math.max(8,r.top-6-m.offsetHeight);
  m.style.left=x+'px';m.style.top=y+'px';
  function openSub(v){sub.hidden=!v;rb.setAttribute('aria-expanded',String(v));if(!v)return;sub.removeAttribute('data-inline');sub.style.left=sub.style.top='';
    var sw=sub.offsetWidth,mr=m.getBoundingClientRect(),ir=rb.getBoundingClientRect();
    // beside the menu when there is room (right, else left); stacked inside the menu on narrow screens
    if(mr.right+4+sw<=innerWidth-8)sub.style.left=(mr.width+4)+'px';else if(mr.left-4-sw>=8)sub.style.left=(-sw-4)+'px';else{sub.setAttribute('data-inline','');return;}
    sub.style.top=Math.max(8-mr.top,Math.min(ir.top-mr.top-5,innerHeight-8-mr.top-sub.offsetHeight))+'px';}
  function pick(body,msg){closeReview();ST.act(body,msg);}
  m.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse')return;var it=e.target.closest('.tt-rvm__i');if(!it)return;if(it===rb)openSub(true);else if(!sub.contains(it))openSub(false);});
  m.addEventListener('click',function(e){var it=e.target.closest('[data-rv],[data-rv-h]');if(!it)return;
    if(it===rb){openSub(sub.hidden);return;}
    if(it.getAttribute('data-rv')==='auto'){if(!on){closeReview();return;}
      pick({action:'review',on:false},'Autopilot: contents are scheduled without review');return;}
    var hv=+it.getAttribute('data-rv-h');if(on&&hv===hrs){closeReview();return;}pick({action:'review',on:true,hours:hv},(hv?'Human review: contents wait up to '+hv+' hours for your approval':'Human review: contents wait for your approval'));});
  m.addEventListener('keydown',function(e){var its=[].slice.call(m.querySelectorAll('.tt-rvm__i')).filter(function(b){return b.offsetParent;}),i=its.indexOf(document.activeElement);
    if(e.key==='Escape'){e.preventDefault();if(!sub.hidden&&sub.contains(document.activeElement)){openSub(false);rb.focus();}else{closeReview();btn.focus();}}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();its[(i+(e.key==='ArrowDown'?1:its.length-1))%its.length].focus();}
    else if(e.key==='ArrowRight'&&document.activeElement===rb){e.preventDefault();openSub(true);sub.querySelector('.tt-rvm__i').focus();}
    else if(e.key==='ArrowLeft'&&sub.contains(document.activeElement)){e.preventDefault();openSub(false);rb.focus();}});
  var st={el:m,btn:btn};st.out=function(e){if(!m.contains(e.target)&&!btn.contains(e.target))closeReview();};st.sc=function(e){if(!m.contains(e.target))closeReview();};rvm=st;
  btn.setAttribute('aria-expanded','true');setTimeout(function(){if(rvm===st)document.addEventListener('pointerdown',st.out,true);});addEventListener('resize',closeReview);addEventListener('scroll',st.sc,true);
  m.querySelector('.tt-rvm__i').focus({preventScroll:true});}

ST.tabs.calendar=function(panel,D){
  var t=h.tpl('p-calendar'),hd=q('header',t),now=new Date(),view=new Date(now.getFullYear(),now.getMonth()+F.mo,1),y=view.getFullYear(),m=view.getMonth();
  var shown=D.contents.filter(function(c){return dateOf(c)&&(F.status==='all'||c.status===F.status)&&(F.plat==='all'||!ST.plat||ST.plat.of(c).indexOf(F.plat)>=0);}),by={};
  shown.forEach(function(c){var k=key(dateOf(c));(by[k]=by[k]||[]).push(c);});
  Object.keys(by).forEach(function(k){by[k].sort(function(a,b){return Date.parse(dateOf(a))-Date.parse(dateOf(b));});});
  var inMonth=shown.filter(function(c){var x=new Date(dateOf(c));return x.getFullYear()===y&&x.getMonth()===m;}).length,waiting=D.contents.filter(function(c){return c.status==='in_review';}).length;
  q('h2',hd).textContent='Content calendar';var cnt=q('h2',hd).nextElementSibling;cnt.textContent=inMonth+(inMonth===1?' item':' items');
  var prev=q('[aria-label="Previous month"]',hd),next=q('[aria-label="Next month"]',hd),today=h.byText(hd,'Back to today')[0],lab=prev.nextElementSibling;
  lab.textContent=view.toLocaleDateString('en-US',{month:'long',year:'numeric'});lab.setAttribute('aria-live','polite');
  prev.disabled=F.mo<=-MAXMO;next.disabled=F.mo>=MAXMO;today.disabled=F.mo===0;prev.setAttribute('data-st-mo','-1');next.setAttribute('data-st-mo','1');today.setAttribute('data-st-mo','0');
  var fb=q('[aria-label="Filter by shop"]',hd);
  if(ST.plat)ST.plat.bind(fb,D.contents.filter(dateOf),F,function(v){F.plat=v.plat;F.status=v.status;ST.repaint();});
  else h.selectOver(fb,FILTERS,F.status,'Filter by status',function(v){F.status=v;ST.repaint();});
  var fbox=(q('.tt-st2-sel',hd)||fb).parentNode;fbox.insertAdjacentHTML('beforeend',reviewSwitch(D));fbox.classList.add('tt-st2-calctl');
  // days: Monday-first weeks covering the whole month
  // the provided month holds every look a day can have: outside the month, with contents, empty, and today
  var cells=qa('button[aria-label$=" events"]',t),grid=cells[0].parentNode,outT=cells[0].cloneNode(true),inT=cells[1].cloneNode(true),todayT=cells[2].cloneNode(true),emptyT=cells[3].cloneNode(true),evTpl=inT.children[1].cloneNode(true);
  cells.forEach(function(b){b.remove();});
  var start=new Date(y,m,1-((new Date(y,m,1).getDay()+6)%7)),last=new Date(y,m+1,0),end=new Date(last);end.setDate(last.getDate()+(7-((last.getDay()+6)%7)-1)%7);
  for(var dd=new Date(start);dd<=end;dd.setDate(dd.getDate()+1)){var k=key(dd),out=dd.getMonth()!==m,isToday=k===key(now),list=out?[]:by[k]||[];
    var b=(out?outT:list.length?inT:isToday?todayT:emptyT).cloneNode(true);
    if(isToday&&list.length)b.replaceChild(todayT.children[0].cloneNode(true),b.children[0]);
    var tm=q('time',b);tm.textContent=dd.getDate();tm.setAttribute('datetime',k);
    b.setAttribute('aria-label',dd.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+', '+list.length+(list.length===1?' content':' contents'));
    if(isToday)b.setAttribute('aria-current','date');chips(b,list,evTpl);b.setAttribute('data-st-day',k);if(!list.length){b.setAttribute('data-st-empty','');b.disabled=true;}else b.disabled=false;grid.appendChild(b);}
  panel.innerHTML='';panel.appendChild(t);markReview(panel,D);
  // the month's days come in with a short staggered rise, only when the month itself changes (not on every repaint)
  var mk=y+'-'+m;if(ST.calMonth!==mk){ST.calMonth=mk;qa('[data-st-day]',grid).forEach(function(b,i){b.classList.add('tt-cal-in');b.style.setProperty('--i',i);});}
  panel.onclick=function(e){var mo=e.target.closest('[data-st-mo]');if(mo&&!mo.disabled){var v=+mo.getAttribute('data-st-mo');F.mo=v===0?0:Math.max(-MAXMO,Math.min(MAXMO,F.mo+v));ST.repaint();return;}
    var rv=e.target.closest('[data-st-review]');if(rv&&!rv.disabled){reviewMenu(rv,D,waiting);return;}
    // anywhere in a day, its contents included, opens that day's panel; a content opens from there
    var dy=e.target.closest('[data-st-day]');if(dy&&!dy.hasAttribute('data-st-empty'))ST.openDay(dy.getAttribute('data-st-day'),F.status);};
};
})();
