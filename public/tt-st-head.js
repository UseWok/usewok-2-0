(function(){
// Strategist header controls of the provided component, each with a real job:
// folders (All contents, one per audience slice, plus saved folders), Sort by, date range, List / Cards.
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,S=ST.S;
var saved={};try{saved=JSON.parse(localStorage.getItem('tt-st2-head')||'{}')||{};}catch(e){}
S.folder=S.folder||saved.folder||'all';if(!S.sort&&saved.sort)S.sort=saved.sort;if(S.desc===undefined&&typeof saved.desc==='boolean')S.desc=saved.desc;
// the chosen folder and sort stay the same when the visitor leaves and comes back
// List / Cards: how the Strategy view shows its contents, remembered like the folder and the sort
S.display=S.display||(saved.display==='cards'?'cards':'list');
function keep(){try{localStorage.setItem('tt-st2-head',JSON.stringify({folder:S.folder,sort:S.sort,desc:S.desc,display:S.display}));}catch(e){}}S.sort=S.sort||'date';S.desc=S.desc!==false;S.period=S.period||'all';
var SORTS=ST.SORTS=[['date','Date','calendar'],['presence','Prompt presence','trend'],['citations','Citations','quote'],['title','Title','file']];
var PERIODS=ST.PERIODS=[['7','7D'],['14','14D'],['30','30D'],['90','90D'],['all','All']];
var chipOn=null,chipOff=null,tabOn=null,tabOff=null;

// as in the source: All, then the saved folders (a workspace starts with its Example folder)
function folders(D){var out=[{id:'all',name:'All contents'}];
  ((D&&D.folders)||[]).forEach(function(f){out.push({id:'f:'+f.id,name:f.name,query:f.query,ids:f.content_ids||[],icon:f.icon,custom:true});});return out;}
function folderOf(D){return folders(D).filter(function(f){return f.id===S.folder;})[0]||null;}

// contents shown by every tab: search, folder and date range together
var baseMatch=ST.match;
ST.match=function(c){if(!baseMatch(c))return false;var D=S.data,f=folderOf(D);
  // a saved folder holds the contents moved into it, plus (for folders made from a word) every content matching that word
  if(f&&f.custom&&f.ids.indexOf(c.id)<0){if(!f.query)return false;var t=String(f.query).toLowerCase();if(![c.title,c.slice].concat(c.keywords||[]).concat((D.promptsOf[c.id]||[]).map(function(p){return p.prompt;})).some(function(x){return String(x||'').toLowerCase().indexOf(t)>=0;}))return false;}
  if(S.period!=='all'){var w=Date.parse(ST.when(c));if(w<Date.now()-(+S.period)*864e5)return false;}
  return true;};
ST.order=function(rows){var D=S.data,k=S.sort,v=function(c){return k==='presence'?(c.presence_after==null?-1:c.presence_after):k==='citations'?(D.citesOf[c.id]||[]).length:k==='title'?String(c.title).toLowerCase():Date.parse(ST.when(c))||0;};
  return rows.sort(function(a,b){var x=v(a),y=v(b),r=x<y?-1:x>y?1:0;return S.desc?-r:r;});};

ST.headInit=function(head){
  var bar=q('[data-testid="tracker folder bar"]',head),chips=qa('[data-testid="tracker folder chip"]',bar);
  var box=function(b){return b.closest('[data-slot=context-menu-trigger]')||b.parentNode;};
  chipOn=box(chips[0]).cloneNode(true);chipOff=box(chips[1]).cloneNode(true);
  var tabs=qa('[data-slot=view-switcher] [role=tab]',head);tabOn=tabs[0].cloneNode(false);tabOff=tabs[1].cloneNode(false);
  tabs[0].setAttribute('aria-label','List');tabs[0].setAttribute('data-st-view','strategy');tabs[1].setAttribute('aria-label','Cards');tabs[1].setAttribute('data-st-view','library');
  if(ST.popInit)ST.popInit(head);
  var create=q('[data-testid="tracker folder create"]',bar);create.setAttribute('aria-label','Create folder');
  head.addEventListener('click',function(e){
    var fm=e.target.closest('[data-st-fmenu]');if(fm){e.preventDefault();e.stopPropagation();if(ST.folderMenu)ST.folderMenu(0,0,fm.getAttribute('data-st-fmenu'),fm.getAttribute('data-name')||'',fm);return;}
    var ch=e.target.closest('[data-st-folder]');if(ch){e.preventDefault();S.folder=ch.getAttribute('data-st-folder');ST.headPaint(head,S.data);ST.repaint();return;}
    if(e.target.closest('[data-testid="tracker folder create"]')){e.preventDefault();if(ST.folderCreate)ST.folderCreate();return;}
    // the switch changes the layout of the Strategy view only: it never opens another tab
    var v=e.target.closest('[data-st-view]');if(v){e.preventDefault();var k=v.getAttribute('data-st-view')==='library'?'cards':'list';if(k===S.display)return;S.display=k;keep();ST.headPaint(head,S.data);ST.repaint();return;}
    var dir=e.target.closest('[data-st-dir]');if(dir){e.preventDefault();S.desc=!S.desc;ST.headPaint(head,S.data);ST.repaint();}});
  // right click on a saved folder removes it (the chip is a context-menu trigger in the source)
  bar.addEventListener('contextmenu',function(e){var ch=e.target.closest('[data-st-custom],[data-st-folder="all"]');if(!ch||!ST.folderMenu)return;e.preventDefault();
    var cid=ch.getAttribute('data-st-custom');ST.folderMenu(e.clientX,e.clientY,cid?cid.replace(/^f:/,''):'all',ch.getAttribute('aria-label')||'');});
  ST.refreshHead=function(){ST.headPaint(head,S.data);};
};

ST.headPaint=function(head,D){if(!chipOn)return;if(D)setTimeout(keep);
  var bar=q('[data-testid="tracker folder bar"]',head),strip=q('[data-slot=scroll-fade]',bar),list=folders(D);
  if(D&&S.folderWant){S.folder=S.folderWant;S.folderWant=null;}
  if(D&&!folderOf(D))S.folder='all';
  // the rebuilt chips appear in their final state at once: only the click itself animates, never a second time
  strip.classList.add('tt-st2-noanim');strip.innerHTML='';
  requestAnimationFrame(function(){requestAnimationFrame(function(){strip.classList.remove('tt-st2-noanim');});});
  list.forEach(function(f){var on=f.id===S.folder,w=(on?chipOn:chipOff).cloneNode(true),b=q('button',w),spans=qa(':scope>span',b);
    spans[spans.length-1].textContent=f.name;b.setAttribute('aria-label',f.name);b.title=f.name;b.setAttribute('data-st-folder',f.id);
    if(f.custom){b.setAttribute('data-st-custom',f.id);var fi=ST.folderSvg&&ST.folderSvg(f.icon||'folder'),fs=fi&&spans.filter(function(x){return q('svg',x);})[0];if(fs)fs.innerHTML=fi;}
      // as in the source: only the open folder shows its "…" button, next to the chip inside the same pill
      // (All contents too: its window only opens it in a new tab, it can never be renamed or deleted)
      if(on&&(f.custom||f.id==='all')){var raw=f.id.replace(/^f:/,''),pill=document.createElement('span'),inner=document.createElement('span'),side=document.createElement('span'),C='stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" fill="currentColor"';
        pill.className='focus-ring-host relative flex flex-none items-center rounded-full min-w-0 max-w-full bg-card shadow-raised inset-ring-1 inset-ring-border-strong';inner.className='flex min-w-0';side.className='flex flex-none items-center pr-1';
        b.classList.remove('bg-card','shadow-raised','inset-ring-1','inset-ring-border-strong');b.setAttribute('data-focus-proxy','');
        var host=b.parentNode;host.replaceWith(pill);inner.appendChild(b);pill.appendChild(inner);pill.appendChild(side);
        side.innerHTML='<button type="button" class="tt-st2-fm t-press grid size-7 flex-none place-items-center rounded-full text-muted-foreground outline-none hover:bg-ghost-hover focus-visible:ring-1 focus-visible:ring-ring" data-testid="tracker folder menu" aria-haspopup="menu" aria-expanded="false"><svg xmlns="http://www.w3.org/2000/svg" width="18px" height="18px" viewBox="0 0 18 18" class="size-3.5" aria-hidden="true"><circle cx="9" cy="9" r=".5" '+C+'></circle><circle cx="3.25" cy="9" r=".5" '+C+'></circle><circle cx="14.75" cy="9" r=".5" '+C+'></circle></svg></button>';
        var db=side.firstChild;db.setAttribute('data-st-fmenu',raw);db.setAttribute('data-name',f.name);db.setAttribute('aria-label',(f.custom?'Manage folder: ':'Folder options: ')+f.name);}if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');strip.appendChild(w);});
  var sort=q('[data-testid="tracker home sort"]',head);if(sort){var cur=SORTS.filter(function(s){return s[0]===S.sort;})[0];
    var lab=q('span>span',sort);if(lab)lab.textContent=cur[1];sort.setAttribute('aria-label','Sort by: '+cur[1]+' — '+(S.desc?'Descending':'Ascending'));
    // the arrow turns a quick half-circle to the left on every change of direction
    var arrow=q('span>svg',sort);if(arrow){if(ST._desc===undefined){ST._desc=S.desc;ST._rot=S.desc?0:-180;arrow.style.transition='none';}
      else if(ST._desc!==S.desc){ST._desc=S.desc;ST._rot-=180;arrow.style.transition='transform .28s cubic-bezier(.22,1,.36,1)';}
      arrow.style.transformOrigin='50% 50%';arrow.style.transform='rotate('+ST._rot+'deg)';}}
  var per=q('[data-testid="tracker period select"]',head);if(per){var p=PERIODS.filter(function(x){return x[0]===S.period;})[0]||PERIODS[0];q('span',per).textContent=p[1];per.setAttribute('aria-label','Date range: '+p[1]);}
  qa('[data-st-view]',head).forEach(function(t){var on=t.getAttribute('data-st-view')===(S.display==='cards'?'library':'strategy');
    h.look(t,on?tabOn:tabOff);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;t.setAttribute('data-st-tip',t.getAttribute('data-st-view')==='library'?'Cards':'List');});
  // as in the source: the Sort row belongs to the list views only, the folder bar to every view
  // Library has its own row (platforms and search): Sort, date range and the presence settings stay in the List view
  var row=sort&&(sort.closest('.tt-st2-sel')||sort).parentNode;if(row)row.hidden=S.tab!=='strategy';
  // Strategy in Cards: the table settings (display, columns) are not shown at all
  var cards=S.display==='cards';
  var set=q('[data-testid="library settings trigger"]',head);if(set){var sw=set.parentNode.classList.contains('size-control-md')?set.parentNode:set;sw.classList.toggle('tt-st2-gone',cards);}
};
})();
