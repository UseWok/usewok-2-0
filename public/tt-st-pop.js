(function(){
// Strategist header popovers, cloned from the provided Brandtracker popovers (public/tt-parts/st-pop.html):
// Sort by, Date range, metric settings (the EU/UK button), Columns / Display, recent searches and the toolbar tooltips.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,S=ST.S,d=document,TPL={},KEY='tt-st2-view';
var COLS=[['keywords','Keywords & slice','hash'],['visuals','Visuals','image'],['platforms','Platforms','share'],['prompts','Prompts','chat'],['presence','Prompt presence','trend'],['status','Status','check'],['activity','Latest activity','zap']];
var ALL=['content'].concat(COLS.map(function(c){return c[0];}));
var MEDIA=[['sm','S','40px'],['md','M','56px'],['lg','L','72px']];
var V=ST.view={order:COLS.map(function(c){return c[0];}),hidden:[],curve:true,media:'md',metric:'presence',win:7,recent:[]};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'{}');Object.keys(V).forEach(function(k){if(sv[k]!=null&&typeof sv[k]===typeof V[k])V[k]=sv[k];});}catch(e){}
V.order=V.order.filter(function(k,i,a){return col(k)&&a.indexOf(k)===i;});COLS.forEach(function(c){if(V.order.indexOf(c[0])<0)V.order.push(c[0]);});
V.hidden=V.hidden.filter(col);V.win=Math.min(90,Math.max(1,+V.win||7));
function col(k){return COLS.filter(function(c){return c[0]===k;})[0];}
function save(){try{localStorage.setItem(KEY,JSON.stringify(V));}catch(e){}}
ST.saveView=save;
function root(){return q('.tt-st2');}
function media(){var r=root();if(r)r.setAttribute('data-media',V.media);}

// ---------- the table follows the Columns settings: order, hidden columns, the curve ----------
ST.applyCols=function(table){qa('tr',table).forEach(function(tr){var cells=qa(':scope>th,:scope>td',tr);if(cells.length<ALL.length)return;var by={};
  // cells keep the column key they got the first time, so the order can be applied again at any moment
  var keyed=cells.every(function(c){return c.hasAttribute('data-k');});
  ALL.forEach(function(k,i){if(keyed)by[k]=cells.filter(function(c){return c.getAttribute('data-k')===k;})[0]||cells[i];else{by[k]=cells[i];cells[i].setAttribute('data-k',k);}});V.order.forEach(function(k){tr.appendChild(by[k]);});
  ALL.forEach(function(k){by[k].style.display=V.hidden.indexOf(k)>=0?'none':'';});
  var c=q('[data-metric-curve]',by.presence);if(c&&!V.curve)c.style.display='none';});media();};

// ---------- one open popover at a time, anchored under its trigger like the source ----------
var cur=null;
// phones and iPads held upright: a window opened with {sheet:true} rises from the bottom edge, like the notifications
var SHEETQ=matchMedia('(max-width:767px),(max-width:1100px) and (orientation:portrait) and (pointer:coarse)');
(function(){var s=d.createElement('style');s.textContent=
'.tt-st2-pop.tt-st2-sheet{top:auto!important;bottom:0;left:0!important;right:0;max-width:none!important;transform:none!important}'+
'.tt-st2-pop.tt-st2-sheet>[role=dialog]{width:100%!important;height:auto!important;max-height:min(88dvh,var(--available-height,88dvh))!important;border-radius:20px 20px 0 0!important;border-bottom:0!important;padding-bottom:env(safe-area-inset-bottom)!important;'+
  'overflow-y:auto!important;overscroll-behavior:contain;animation:ttStSheetUp .3s cubic-bezier(.22,1,.36,1) both!important;transform-origin:bottom}'+
'.tt-st2-pop.tt-st2-sheet>[role=dialog]::before{content:"";display:block;flex:none;align-self:center;width:36px;height:4px;margin:8px auto 2px;border-radius:2px;background:color-mix(in oklab,currentColor 28%,transparent);touch-action:none}'+
'.tt-st2-pop.tt-st2-sheet>[role=dialog]>div{width:100%!important;max-width:none!important;height:auto!important;max-height:none!important}'+
'.tt-st2-pop.tt-st2-sheet[data-out]>[role=dialog]{animation:ttStSheetDown .22s cubic-bezier(.4,0,1,1) forwards!important}'+
'.tt-st2-sbd{position:fixed;inset:0;z-index:2147482999;background:rgb(0 0 0/.32);animation:ttStSbdIn .25s ease both}.tt-st2-sbd[data-out]{animation:ttStSbdOut .22s ease forwards}'+
'@keyframes ttStSheetUp{from{translate:0 100%}}@keyframes ttStSheetDown{to{translate:0 100%}}@keyframes ttStSbdIn{from{opacity:0}}@keyframes ttStSbdOut{to{opacity:0}}'+
'@media (prefers-reduced-motion:reduce){.tt-st2-pop.tt-st2-sheet>[role=dialog],.tt-st2-sbd{animation-duration:.01s!important}}';d.head.appendChild(s);})();
function place(){if(!cur)return;var r=cur.anchor.getBoundingClientRect(),b=cur.box.firstElementChild,vw=innerWidth,vh=innerHeight;
  if(!b)return;
  if(cur.sheet){b.style.setProperty('--available-height',Math.round(vh*.88)+'px');cur.box.style.transform='';return;}
  b.style.setProperty('--anchor-width',r.width+'px');var w=b.offsetWidth,ht=b.offsetHeight;
  if(!w||!ht){w=w||320;ht=ht||240;}
  var x=cur.align==='end'?r.right-w:r.left;x=Math.max(8,Math.min(x,vw-w-8));var y=r.bottom+4;if(y+ht>vh-8&&r.top-4-ht>8)y=r.top-4-ht;
  b.style.setProperty('--available-height',Math.max(160,vh-y-8)+'px');cur.box.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';}
function close(){if(!cur)return;var c=cur;cur=null;c.anchor.setAttribute('aria-expanded','false');c.anchor.removeAttribute('data-popup-open');
  // the sheet slides back down before it goes
  if(c.sheet){c.box.setAttribute('data-out','');c.box.style.pointerEvents='none';if(c.bd)c.bd.setAttribute('data-out','');setTimeout(function(){c.box.remove();if(c.bd)c.bd.remove();},220);}
  else c.box.remove();
  if(!q('.tt-st2-pop:not([data-out])'))d.documentElement.removeAttribute('data-floating-surface-open');if(c.onClose)c.onClose();}
// a sheet can be pulled down by its top edge to close it
function dragSheet(box){var b=box.firstElementChild,y0=null,dy=0;
  b.addEventListener('pointerdown',function(e){var r=b.getBoundingClientRect();if(e.clientY-r.top>28||b.scrollTop>0)return;y0=e.clientY;dy=0;b.style.transition='none';try{b.setPointerCapture(e.pointerId);}catch(x){}});
  b.addEventListener('pointermove',function(e){if(y0==null)return;dy=Math.max(0,e.clientY-y0);b.style.translate='0 '+dy+'px';});
  function end(){if(y0==null)return;y0=null;if(dy>80){close();return;}b.style.transition='translate .2s cubic-bezier(.22,1,.36,1)';b.style.translate='';}
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);}
// every window of the Strategist is dark, whatever the page theme
function open(anchor,node,align,onClose,opt){if(cur&&cur.anchor===anchor){close();return;}close();hideTip();
  var sheet=!!(opt&&opt.sheet&&SHEETQ.matches),bd=null;
  if(sheet){bd=d.createElement('div');bd.className='tt-st2-sbd';d.body.appendChild(bd);}
  var box=d.createElement('div');box.className='tt-st2-pop dark'+(sheet?' tt-st2-sheet':'');box.style.cssText='position:fixed;top:0;left:0;z-index:2147483000;max-width:calc(100vw - 16px)';box.appendChild(node);d.body.appendChild(box);
  d.documentElement.setAttribute('data-floating-surface-open','');
  cur={anchor:anchor,box:box,align:align,onClose:onClose,sheet:sheet,bd:bd};if(sheet)dragSheet(box);anchor.setAttribute('aria-expanded','true');anchor.setAttribute('data-popup-open','');
  try{place();}catch(e){cur.box.style.transform='translate(8px,'+Math.round(anchor.getBoundingClientRect().bottom+4)+'px)';}
  var f=q('[aria-pressed=true],[aria-selected=true],[aria-checked=true],button',node);if(f&&f.focus)f.focus({preventScroll:true});}
function swap(node){if(!cur)return;cur.box.replaceChild(node,cur.box.firstElementChild);place();}
d.addEventListener('pointerdown',function(e){if(cur&&!cur.box.contains(e.target)&&!cur.anchor.contains(e.target))close();},true);
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var a=cur.anchor;close();a.focus();}});
addEventListener('resize',place);addEventListener('scroll',function(){place();hideTip();},true);
function tpl(k){return TPL[k]?TPL[k].cloneNode(true):null;}
function refresh(head){ST.headPaint(head,S.data);ST.repaint();}
// segmented control of the source: one item checked
function seg(items,idx){items.forEach(function(it,i){var on=i===idx;it.setAttribute('aria-checked',on?'true':'false');it.tabIndex=on?0:-1;it.toggleAttribute('data-checked',on);it.toggleAttribute('data-unchecked',!on);it.toggleAttribute('data-composite-item-active',on);
  var inp=it.nextElementSibling;if(inp&&inp.tagName==='INPUT')inp.checked=on;});}

// ---------- Sort by ----------
function sortPop(btn,head){var n=tpl('pop-sort');if(!n)return;var hd=n.children[0],list=n.children[1],on=list.children[0].cloneNode(true),off=list.children[1].cloneNode(true),dir=q('button',hd);
  // the arrow always turns a quick half-circle to the left
  var rot=S.desc?0:-180,first=true;
  function paintDir(){var t=S.desc?'Descending':'Ascending';h.text(dir,t);dir.setAttribute('aria-label',t);dir.tabIndex=0;var s=q('svg',dir);
    if(s){s.style.transition=first?'none':'transform .28s cubic-bezier(.22,1,.36,1)';s.style.transform='rotate('+rot+'deg)';}first=false;}
  list.innerHTML='';ST.SORTS.forEach(function(o){var b=(o[0]===S.sort?on:off).cloneNode(true);b.removeAttribute('data-base-ui-tooltip-trigger');b.removeAttribute('data-slot');b.tabIndex=0;b.setAttribute('data-sort',o[0]);
    q(':scope>span>span:last-child',b).textContent=o[1];h.icon(q(':scope>span>span',b),o[2]);list.appendChild(b);});
  paintDir();
  dir.addEventListener('click',function(){S.desc=!S.desc;rot-=180;paintDir();refresh(head);});
  list.addEventListener('click',function(e){var b=e.target.closest('[data-sort]');if(!b)return;var v=b.getAttribute('data-sort');if(v===S.sort)S.desc=!S.desc;else{S.sort=v;S.desc=v!=='title';}close();refresh(head);btn.focus();});
  open(btn,n,'start');}

// ---------- Date range ----------
function periodPop(btn,head){var n=tpl('pop-period');if(!n)return;var list=q('[role=listbox]',n),on=list.children[1].cloneNode(true),off=list.children[0].cloneNode(true);list.innerHTML='';
  ST.PERIODS.forEach(function(o){var b=(o[0]===S.period?on:off).cloneNode(true);q('span',b).textContent=o[1];b.setAttribute('data-period',o[0]);list.appendChild(b);});
  list.addEventListener('click',function(e){var b=e.target.closest('[data-period]');if(!b)return;S.period=b.getAttribute('data-period');close();refresh(head);btn.focus();});
  open(btn,n,'end');}

// ---------- metric settings (the EU/UK button of the source): what the presence column measures, and the citation window ----------
function metricPop(btn){var n=tpl('pop-eu');if(!n)return;var items=qa('[role=radio]',n),fs=q('fieldset',n),inp=q('input[inputmode]',fs),lab=q('label',fs);
  q('[role=radiogroup]',n).setAttribute('aria-label','Presence column');
  [['Presence','trend'],['Citations','quote']].forEach(function(o,i){h.text(items[i],o[0]);h.icon(items[i],o[1]);});
  function paint(){seg(items,V.metric==='citations'?1:0);q('[data-testid="eu uk settings panel"]',n).setAttribute('data-metric',V.metric);}
  fs.disabled=false;lab.textContent='Citation window';inp.setAttribute('aria-label','Citation window in days');inp.value=V.win;inp.style.width=String(V.win).length+'ch';
  var cur$=inp.previousElementSibling;if(cur$&&cur$.textContent.trim()==='$')cur$.remove();var unit=d.createElement('span');unit.setAttribute('aria-hidden','true');unit.textContent='d';inp.after(unit);
  function setWin(v){v=Math.min(90,Math.max(1,parseInt(v,10)||V.win));V.win=v;inp.value=v;inp.style.width=String(v).length+'ch';save();ST.repaint();}
  items.forEach(function(it,i){it.addEventListener('click',function(){V.metric=i?'citations':'presence';paint();save();ST.repaint();});
    it.addEventListener('keydown',function(e){if(/^Arrow/.test(e.key)){e.preventDefault();V.metric=V.metric==='citations'?'presence':'citations';paint();save();ST.repaint();items[V.metric==='citations'?1:0].focus();}});});
  inp.addEventListener('change',function(){setWin(inp.value);});inp.addEventListener('keydown',function(e){if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();setWin(V.win+(e.key==='ArrowUp'?1:-1));}if(e.key==='Enter')setWin(inp.value);});
  qa('[data-testid*="step up"],[data-testid*="step down"]',fs).forEach(function(b){b.addEventListener('click',function(){setWin(V.win+(/up/.test(b.getAttribute('data-testid'))?1:-1));});});
  paint();open(btn,n,'end');}

// ---------- Columns / Display ----------
function settingsNode(tab){var n=tpl(tab==='cols'?'pop-cols':'pop-disp');if(!n)return null;
  qa('[role=tab]',n).forEach(function(t,i){t.addEventListener('click',function(){var k=i?'disp':'cols';if(k!==tab)swap(settingsNode(k));});});
  if(tab==='cols')buildCols(n);else buildDisp(n);return n;}
function buildCols(n){var ul=q('ul',n),lis=qa('li',ul),three=lis.filter(function(l){return qa('button',l).length===3;})[0],
  vis=lis.filter(function(l){return qa('button',l).length===2&&q('[aria-pressed=true]',l);})[0],hid=lis.filter(function(l){return qa('button',l).length===2&&q('[aria-pressed=false]',l);})[0];
  var show=qa('button',n).filter(function(b){return b.textContent.trim()==='Show all';})[0];
  function li(k){var c=col(k),off=V.hidden.indexOf(k)>=0,l=(off?hid:k==='presence'?three:vis).cloneNode(true),bs=qa('button',l),eye=bs[bs.length-1];
    l.setAttribute('data-reorder-key',k);l.style.userSelect='none';bs[0].setAttribute('aria-label','Move '+c[1]);bs[0].setAttribute('data-move',k);bs[0].style.cursor='grab';bs[0].style.touchAction='none';
    var name=c[1];if(k==='presence'&&V.metric==='citations')name='AI citations';q('span.truncate',l).textContent=name;h.icon(q(':scope>span',l),c[2]);
    eye.setAttribute('data-col',k);eye.setAttribute('aria-label',(off?'Show ':'Hide ')+name);
    if(bs.length===3){var cv=bs[1];cv.setAttribute('data-curve','');cv.setAttribute('aria-pressed',V.curve?'true':'false');cv.setAttribute('aria-label',(V.curve?'Hide ':'Show ')+name+' curve');cv.style.opacity=V.curve?'':'.4';}
    return l;}
  function paint(){ul.innerHTML='';V.order.forEach(function(k){ul.appendChild(li(k));});if(show)show.disabled=!V.hidden.length&&V.curve;}
  function changed(){save();paint();ST.repaint();}
  if(show)show.addEventListener('click',function(){V.hidden=[];V.curve=true;changed();});
  ul.addEventListener('click',function(e){var cv=e.target.closest('[data-curve]');if(cv){V.curve=!V.curve;changed();return;}
    var b=e.target.closest('[data-col]');if(!b)return;var k=b.getAttribute('data-col'),i=V.hidden.indexOf(k);if(i>=0)V.hidden.splice(i,1);else V.hidden.push(k);changed();
    var again=q('[data-col="'+k+'"]',ul);if(again)again.focus();});
  // reorder by dragging a row (up and down only), or with the arrow keys on its handle. Only the list moves while
  // the row is held; on release the table's columns slide into their new places, as if dragged by hand.
  var g=null,EASE='transform .18s cubic-bezier(.22,1,.36,1)';
  function slide(){qa('#tt-view-strategist table').forEach(function(t){var trs=qa('tr',t),before=trs.map(function(tr){var o={};qa(':scope>[data-k]',tr).forEach(function(c){o[c.getAttribute('data-k')]=c.getBoundingClientRect().left;});return o;});
    ST.applyCols(t);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    trs.forEach(function(tr,i){qa(':scope>[data-k]',tr).forEach(function(c){var b=before[i][c.getAttribute('data-k')],r=c.getBoundingClientRect();if(b==null||!r.width)return;var dx=b-r.left;
      if(Math.abs(dx)>.5&&c.animate)c.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.22,1,.36,1)'});});});});}
  ul.addEventListener('pointerdown',function(e){var l=e.target.closest('li[data-reorder-key]');if(!l||e.button>0)return;
    var b=e.target.closest('button');if(b&&!b.hasAttribute('data-move'))return;if(e.pointerType!=='mouse'&&!b)return;
    var rows=qa('li[data-reorder-key]',ul);if(rows.length<2)return;var tops=rows.map(function(r){return r.getBoundingClientRect().top;});
    g={l:l,rows:rows,from:rows.indexOf(l),to:rows.indexOf(l),y0:e.clientY,pitch:tops[1]-tops[0],min:tops[0]-tops[rows.indexOf(l)],max:tops[rows.length-1]-tops[rows.indexOf(l)],start:V.order.slice(),on:false,id:e.pointerId};});
  ul.addEventListener('pointermove',function(e){if(!g||e.pointerId!==g.id)return;var dy=e.clientY-g.y0;
    if(!g.on){if(Math.abs(dy)<4)return;g.on=true;try{ul.setPointerCapture(g.id);}catch(x){}
      g.l.style.position='relative';g.l.style.zIndex='2';g.l.style.transition='none';g.l.style.cursor='grabbing';g.l.setAttribute('data-dragging','');
      g.rows.forEach(function(r){if(r!==g.l)r.style.transition=EASE;});}
    e.preventDefault();dy=Math.max(g.min,Math.min(g.max,dy));g.l.style.transform='translateY('+dy+'px)';
    var to=Math.max(0,Math.min(g.rows.length-1,g.from+Math.round(dy/g.pitch)));if(to===g.to)return;g.to=to;
    g.rows.forEach(function(r,i){if(r===g.l)return;var s=0;if(g.from<to&&i>g.from&&i<=to)s=-g.pitch;else if(g.from>to&&i<g.from&&i>=to)s=g.pitch;r.style.transform=s?'translateY('+s+'px)':'';});
  });
  function drop(e){if(!g||(e&&e.pointerId!==g.id))return;var x=g;g=null;if(!x.on)return;
    // the row glides into its slot, then the list is redrawn in the new order
    x.l.style.transition=EASE;x.l.style.transform='translateY('+(x.to-x.from)*x.pitch+'px)';
    if(x.to!==x.from){var o=x.start.slice(),k=o.splice(x.from,1)[0];o.splice(x.to,0,k);V.order=o;slide();}
    var sw=function(ev){ev.preventDefault();ev.stopPropagation();};ul.addEventListener('click',sw,{capture:true,once:true});setTimeout(function(){ul.removeEventListener('click',sw,true);},300);
    setTimeout(function(){save();paint();var m=q('[data-move="'+x.l.getAttribute('data-reorder-key')+'"]',ul);if(m&&d.documentElement.getAttribute('data-modality')==='keyboard')m.focus();},180);}
  ul.addEventListener('pointerup',drop);ul.addEventListener('pointercancel',drop);
  ul.addEventListener('keydown',function(e){var b=e.target.closest('[data-move]');if(!b||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();var k=b.getAttribute('data-move'),i=V.order.indexOf(k),j=i+(e.key==='ArrowUp'?-1:1);
    if(j<0||j>=V.order.length)return;V.order.splice(i,1);V.order.splice(j,0,k);changed();q('[data-move="'+k+'"]',ul).focus();});
  paint();}
function buildDisp(n){var items=qa('[role=radio]',n),px=q('.tabular-nums',n),idx=function(){return Math.max(0,MEDIA.map(function(m){return m[0];}).indexOf(V.media));};
  function paint(){seg(items,idx());px.textContent=MEDIA[idx()][2];}
  items.forEach(function(it,i){it.addEventListener('click',function(){V.media=MEDIA[i][0];paint();media();save();});
    it.addEventListener('keydown',function(e){if(!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();var j=(idx()+(e.key==='ArrowRight'?1:MEDIA.length-1))%MEDIA.length;V.media=MEDIA[j][0];paint();media();save();items[j].focus();});});
  paint();}

// ---------- search: recent searches when empty, suggestions that narrow down as you type, and the clear (X) button ----------
var SVG=function(p){return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';};
var SI={recent:SVG('<circle cx="8" cy="8" r="5.75"/><path d="M8 5v3l2 1.5"/>'),content:SVG('<path d="M4.5 1.75h4.75l2.5 2.5v9a1 1 0 0 1-1 1h-6.25a1 1 0 0 1-1-1v-10.5a1 1 0 0 1 1-1z"/><path d="M6 8h4M6 10.75h4"/>'),
  keyword:SVG('<path d="M6 2.5l-1.5 11M11.5 2.5l-1.5 11M2.75 6h11M2.25 10h11"/>'),prompt:SVG('<path d="M2.75 3.75a1 1 0 0 1 1-1h8.5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-5l-3 2.5v-2.5h-.5a1 1 0 0 1-1-1z"/>')};
var KIND={recent:'Recent',content:'Content',keyword:'Keyword',prompt:'Prompt'};
function searchInit(head){var inp=q('[data-testid="tracker shop search"]',head);if(!inp)return;var field=inp.parentNode,host=field.parentNode,box=null,act=-1,items=[];
  if(getComputedStyle(host).position==='static')host.style.position='relative';if(getComputedStyle(field).position==='static')field.style.position='relative';
  inp.setAttribute('role','combobox');inp.setAttribute('aria-autocomplete','list');inp.setAttribute('aria-expanded','false');inp.setAttribute('aria-controls','tt-st2-sugg');
  var x=d.createElement('button');x.type='button';x.className='tt-st2-clear';x.hidden=true;x.setAttribute('aria-label','Clear search');x.setAttribute('data-st-tip','Clear search');
  x.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.75 4.75l6.5 6.5M11.25 4.75l-6.5 6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';field.appendChild(x);
  function paintX(){x.hidden=!inp.value;inp.style.paddingRight=inp.value?'34px':'';}
  x.addEventListener('pointerdown',function(e){e.preventDefault();});
  x.addEventListener('click',function(){hideTip();inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.focus();});
  function cands(t){var D=S.data,out=[],seen={};if(!D)return out;
    function add(s,kind,c){s=String(s||'').trim();var k=s.toLowerCase();if(!s||seen[k]||!(' '+k.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).replace(/[^a-z0-9]+/g,' ').includes(' '+t.normalize('NFD').replace(/[\u0300-\u036f]/g,'')))return;seen[k]=1;out.push([s,kind,c?plat(c):'',c&&c.image_url||'']);}
    // a content (and a prompt of a content) shows the logo of the platform it is published on
    function plat(c){var p=ST.canonical(c);return (p&&p.platform)||c.primary_platform||'';}
    V.recent.forEach(function(r){add(r,'recent');});D.contents.forEach(function(c){add(c.title,'content',c);});
    D.contents.forEach(function(c){(c.keywords||[]).concat(c.slice?[c.slice]:[]).forEach(function(k){add(k,'keyword',c);});});
    (D.prompts||[]).forEach(function(p){add(p.prompt,'prompt',D.byId[p.content_id]);});
    // closest matches first: those starting with the typed text, then the shortest
    return out.sort(function(a,b){var x=a[0].toLowerCase().indexOf(t)===0?0:1,y=b[0].toLowerCase().indexOf(t)===0?0:1;return x-y||a[0].length-b[0].length;}).slice(0,7);}
  function hl(s,t){var i=s.toLowerCase().indexOf(t);if(!t||i<0)return h.esc(s);return h.esc(s.slice(0,i))+'<mark>'+h.esc(s.slice(i,i+t.length))+'</mark>'+h.esc(s.slice(i+t.length));}
  function hide(){if(box){box.remove();box=null;}act=-1;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');}
  function show(){var t=inp.value.trim().toLowerCase();
    items=t?cands(t):V.recent.map(function(r){return [r,'recent'];});
    // A first letter can show real suggestions, never a premature empty-state message.
    if(t&&Array.from(t).length===1&&!items.length){hide();return;}
    if(!box){box=d.createElement('div');box.id='tt-st2-sugg';box.className='tt-st2-sugg';box.setAttribute('role','listbox');box.setAttribute('aria-label','Search suggestions');
      box.addEventListener('pointerdown',function(e){e.preventDefault();});
      box.addEventListener('click',function(e){var rx=e.target.closest('[data-rx]');
        if(rx){var r=items[+rx.getAttribute('data-rx')];if(r){V.recent=V.recent.filter(function(x){return x!==r[0];});save();show();}return;}
        var b=e.target.closest('[data-sugg]');if(b)pick(+b.getAttribute('data-sugg'));});d.body.appendChild(box);}
    // the list lives in the body, fixed under the field: no parent can clip or hide it
    var fr=field.getBoundingClientRect();box.style.cssText='position:fixed;left:'+fr.left+'px;top:'+(fr.bottom+6)+'px;width:'+fr.width+'px;right:auto;z-index:2147483000';
    act=-1;inp.removeAttribute('aria-activedescendant');
    box.setAttribute('data-v2','');
    // empty field: the recent searches as one compact row of chips, each removable on its own
    if(!t&&items.length){box.setAttribute('data-recent','');
      box.innerHTML='<p class="tt-st2-sugg__h">Recent searches</p><div class="tt-st2-rchips">'+items.map(function(it,i){
        return '<span role="option" tabindex="-1" id="tt-st2-sugg-'+i+'" aria-selected="false" class="tt-st2-rchip" data-sugg="'+i+'"><span class="tt-st2-rchip__t">'+h.esc(it[0])+'</span><button type="button" class="tt-st2-rchip__x" tabindex="-1" aria-label="Remove '+h.esc(it[0])+' from recent searches" data-rx="'+i+'"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5l6 6M11 5l-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg></button></span>';}).join('')+'</div>';
      inp.setAttribute('aria-expanded','true');return;}
    box.removeAttribute('data-recent');
    box.innerHTML='<p class="tt-st2-sugg__h">'+(t?'Suggestions':'Recent searches')+'</p>'+(items.length?items.map(function(it,i){
      // each row shows the item's own visual: its cover, else the logo of its platform, else an icon
      var lg=it[2]&&h.platformLogo(it[2]),vis=it[3]?'<img src="'+h.esc(it[3])+'" alt="" loading="lazy" decoding="async" data-cover>':lg?'<img src="'+h.esc(lg)+'" alt="" loading="eager" decoding="async">':SI[it[1]];
      var sub=KIND[it[1]]+(it[2]?' · '+h.esc(h.platformName(it[2])):'');
      return '<button type="button" role="option" tabindex="-1" id="tt-st2-sugg-'+i+'" aria-selected="false" class="tt-st2-sugg__o" data-sugg="'+i+'"><span class="tt-st2-sugg__v"'+(it[3]?' data-cover':lg?' data-logo':'')+'>'+vis+'</span><span class="tt-st2-sugg__tx"><span class="tt-st2-sugg__t">'+hl(it[0],t)+'</span><span class="tt-st2-sugg__s">'+sub+'</span></span></button>';}).join(''):
      '<p class="tt-st2-sugg__e">'+(t?'No match for “'+h.esc(inp.value.trim())+'”. Keep typing or try another word.':'Your recent searches will appear here.')+'</p>');
    inp.setAttribute('aria-expanded','true');}
  function pick(i){var it=items[i];if(!it)return;inp.value=it[0];inp.dispatchEvent(new Event('input',{bubbles:true}));remember();hide();}
  function mark(){if(!box)return;qa('[data-sugg]',box).forEach(function(b,i){var on=i===act;b.setAttribute('aria-selected',on?'true':'false');if(on){b.scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant',b.id);}});}
  function remember(){var t=inp.value.trim();if(t.length<2)return;V.recent=[t].concat(V.recent.filter(function(x){return x.toLowerCase()!==t.toLowerCase();})).slice(0,6);save();}
  inp.addEventListener('focus',show);inp.addEventListener('blur',function(){remember();hide();});
  inp.addEventListener('input',function(e){paintX();if(!e.isComposing&&d.activeElement===inp)show();});
  inp.addEventListener('compositionend',function(){if(d.activeElement===inp)show();});
  inp.addEventListener('keydown',function(e){var n=items.length;
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&box&&n){e.preventDefault();act=e.key==='ArrowDown'?(act+1)%n:(act<=0?n-1:act-1);mark();return;}
    if(e.key==='Enter'){if(box&&act>=0){e.preventDefault();pick(act);}else{remember();hide();}}
    if(e.key==='Escape'){if(box)hide();else if(inp.value){inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));}}});
  paintX();}

// ---------- tooltips of the toolbar buttons, as in the source ----------
var tip=null,tipT=0;
function hideTip(){clearTimeout(tipT);if(tip){tip.remove();tip=null;}}
function showTip(el){hideTip();tipT=setTimeout(function(){var t=el.getAttribute('data-st-tip');if(!t||!el.isConnected||el.getAttribute('aria-expanded')==='true')return;
  tip=d.createElement('div');tip.className='tt-st2-tip';tip.setAttribute('role','tooltip');tip.textContent=t;d.body.appendChild(tip);
  // "Submit an idea" opens below its button; any tip that would leave the screen flips to the other side
  var r=el.getBoundingClientRect(),w=tip.offsetWidth,th=tip.offsetHeight,vw=d.documentElement.clientWidth,x=Math.max(8,Math.min(r.left+r.width/2-w/2,vw-w-8));
  var below=el.getAttribute('data-testid')==='page idea button',up=r.top-th-10,dn=r.bottom+10;
  if(below&&dn+th>innerHeight-8)below=false;else if(!below&&up<8)below=true;
  tip.toggleAttribute('data-below',below);tip.style.left=Math.round(x)+'px';tip.style.top=Math.round(below?dn:Math.max(8,up))+'px';
  tip.style.setProperty('--tip-x',Math.round(r.left+r.width/2-x)+'px');requestAnimationFrame(function(){if(tip)tip.setAttribute('data-open','');});},350);}

// keyboard focus rings only for keyboard users, like the source (html[data-modality])
d.addEventListener('keydown',function(e){if(e.key==='Tab')d.documentElement.setAttribute('data-modality','keyboard');},true);
d.addEventListener('pointerdown',function(){d.documentElement.setAttribute('data-modality','pointer');},true);

ST.popInit=function(head){
  var eu=q('[data-testid="eu uk settings trigger"]',head),set=q('[data-testid="library settings trigger"]',head),views=qa('[data-slot=view-switcher] [role=tab]',head),idea=q('[data-testid="page idea button"]',head);
  if(eu){eu.setAttribute('aria-label','Presence settings');eu.setAttribute('data-st-tip','Presence settings');}
  if(set){set.setAttribute('aria-label','Table settings');set.setAttribute('data-st-tip','Table settings');}
  if(views[0])views[0].setAttribute('data-st-tip','List');if(views[1])views[1].setAttribute('data-st-tip','Cards');/* "Submit an idea" uses the page-wide tip, the same on every page */
  head.addEventListener('pointerover',function(e){var t=e.target.closest('[data-st-tip]');if(t&&!t.contains(e.relatedTarget))showTip(t);});
  head.addEventListener('pointerout',function(e){var t=e.target.closest('[data-st-tip]');if(t&&!t.contains(e.relatedTarget))hideTip();});
  head.addEventListener('focusin',function(e){var t=e.target.closest('[data-st-tip]');if(t&&d.documentElement.getAttribute('data-modality')==='keyboard')showTip(t);});
  head.addEventListener('focusout',hideTip);
  head.addEventListener('click',function(e){hideTip();
    var b=e.target.closest('[data-testid="tracker home sort"]');if(b){e.preventDefault();ready('pop-sort',function(){sortPop(b,head);});return;}
    b=e.target.closest('[data-testid="tracker period select"]');if(b){e.preventDefault();ready('pop-period',function(){periodPop(b,head);});return;}
    b=e.target.closest('[data-testid="eu uk settings trigger"]');if(b){e.preventDefault();ready('pop-eu',function(){metricPop(b);});return;}
    b=e.target.closest('[data-testid="library settings trigger"]');if(b){e.preventDefault();ready('pop-cols',function(){var n=settingsNode('cols');if(n)open(b,n,'end');});}});
  searchInit(head);media();};

// the windows' markup and their missing rules load once; a click that comes too early waits for them instead of doing nothing
var loading=null;
function loadTpl(){if(loading)return loading;
  loading=Promise.all([fetch('/tt-parts/st-pop.html?v=3').then(function(r){return r.ok?r.text():'';}),fetch('/tt-st-pop.css?v=2').then(function(r){return r.ok?r.text():'';})]).then(function(res){
    var box=d.createElement('div');box.innerHTML=res[0];qa('template[data-st]',box).forEach(function(t){var w=d.createElement('div');w.innerHTML=t.innerHTML;TPL[t.getAttribute('data-st')]=w.firstElementChild;});
    var s=d.getElementById('tt-st2-pop-css');if(!s){s=d.createElement('style');s.id='tt-st2-pop-css';d.head.appendChild(s);}s.textContent=res[1];
    return TPL;}).catch(function(){loading=null;return TPL;});
  return loading;}
ST.pop={open:open,close:close,place:place,tpl:tpl,ready:function(n,r){ready(n,r);}};
function ready(name,run){if(TPL[name]){run();return;}loadTpl().then(function(){if(TPL[name])run();else if(window.console)console.warn('[Strategist] menu markup unavailable: '+name);});}
loadTpl();
})();
