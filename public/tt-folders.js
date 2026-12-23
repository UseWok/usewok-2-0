(function(){
const d=document,root=d.getElementById('tt-view-boards'),ST=window.ttST,B=window.uwBoards;if(!root||!ST||!B)return;
const {clone,get,edit,actions,menu,update}=B,find=k=>get(root,k),side=find('boards sidebar'),list=find('boards sidebar section folders'),create=find('boards sidebar new board'),archive=find('boards sidebar archived');
const main=find('swipe file view'),head=clone('header'),body=d.createElement('div'),tools=d.createElement('div'),grid=d.createElement('div');
main.className='uw-hall';tools.className='uw-folder-tools';grid.className='uw-grid';main.replaceChildren(head,body,tools,grid);
const search=find('boards search'),clear=find('search field clear'),sort=find('boards listing sort trigger'),kind=find('boards filter pins'),favorites=find('boards access filter');
const crumbs=find('boards hall top bar').querySelector('nav'),crumbLabel=crumbs.firstElementChild.cloneNode(false);
find('board content surfaces').remove();find('boards sidebar scope').hidden=true;
let current=new URLSearchParams(location.search).get('folder')||'folders',workspace='',layout='grid',filter='',order='Last edited',star=false;
const selected=new Set(),esc=ST.h.esc,btn=(label,run)=>{const b=d.createElement('button');b.type='button';b.textContent=label;b.onclick=run;return b;};
const newFolder=btn('+ New folder',()=>edit());newFolder.className='uw-new-folder';find('boards hall top bar').append(newFolder);
const desktop=matchMedia('(min-width:901px)'),collapse=find('boards sidebar collapse toggle'),reopen=clone('reopen'),rail=clone('rail'),mobile=find('boards sidebar toggle'),sideBody=find('boards sidebar body');
const shell=side.parentElement,scroll=find('boards sidebar scroll'),shade=btn('',()=>dismiss(true));let inlineOpen=true;
shell.classList.add('uw-boards-shell');side.id='uw-folders-sidebar';side.insertBefore(rail,sideBody);collapse.after(reopen);side.after(shade);
shade.className='uw-sidebar-shade';shade.setAttribute('aria-label','Close folders sidebar');shade.tabIndex=-1;
for(const toggle of [collapse,reopen,mobile])toggle.setAttribute('aria-controls',side.id);
function show(on){const inline=desktop.matches;const overlay=!inline&&on;side.dataset.state=on?'open':'closed';side.dataset.presentation=inline?'inline':'overlay';shell.toggleAttribute('data-sidebar-overlay',overlay);shade.hidden=!overlay;main.inert=overlay;mobile.setAttribute('aria-pressed',String(on));mobile.setAttribute('aria-expanded',String(on));collapse.setAttribute('aria-expanded',String(on));collapse.hidden=!on;reopen.hidden=!inline||on;rail.hidden=!inline||on;sideBody.hidden=!on;}
function dismiss(focus){show(false);if(focus)mobile.focus();}
mobile.classList.remove('sf-hidden');show(desktop.matches&&inlineOpen);desktop.addEventListener('change',()=>show(desktop.matches&&inlineOpen));
collapse.onclick=()=>{if(desktop.matches){inlineOpen=false;show(false);reopen.focus();}else dismiss(true);};reopen.onclick=()=>{inlineOpen=true;show(true);collapse.focus();};mobile.onclick=()=>{show(true);collapse.focus();};
side.addEventListener('keydown',e=>{if(e.key==='Escape'&&side.dataset.state==='open'&&!desktop.matches){e.preventDefault();dismiss(true);}});
for(const [key,handler] of Object.entries({search:()=>{go('folders');search.focus();},'new board':()=>edit(),'swipe file':()=>go('saved'),'all folders':()=>go('folders')})){
  const b=find('boards collapsed rail '+key);b.classList.remove('sf-hidden');b.title=b.getAttribute('aria-label');b.onclick=handler;
}
rail.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const keys=[...rail.querySelectorAll('button:not(:disabled)')],i=keys.indexOf(e.target);if(!keys.length||i<0)return;e.preventDefault();keys[e.key==='Home'?0:e.key==='End'?keys.length-1:(i+(e.key==='ArrowDown'?1:keys.length-1))%keys.length].focus();});
const resize=find('boards sidebar resize');
function width(w){const max=Math.min(440,Math.floor(shell.clientWidth*.48));w=Math.max(200,Math.min(max,w));side.style.setProperty('--boards-sidebar-width',w+'px');resize.setAttribute('aria-valuemax',String(Math.max(200,max)));resize.setAttribute('aria-valuenow',String(w));}
resize.onpointerdown=e=>{if(e.button!==0)return;resize.setPointerCapture(e.pointerId);side.setAttribute('data-resizing','');const x=e.clientX,w=side.offsetWidth;resize.onpointermove=t=>width(w+t.clientX-x);resize.onlostpointercapture=()=>{resize.onpointermove=null;side.removeAttribute('data-resizing');};};
resize.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();width(e.key==='Home'?200:e.key==='End'?440:side.offsetWidth+(e.key==='ArrowLeft'?-16:16));};
function reset(){selected.clear();search.value='';filter='';star=false;}
function openFromSidebar(){if(!desktop.matches)dismiss(false);edit();}
function go(id){current=id;reset();const restore=!desktop.matches&&side.dataset.state==='open';if(restore)dismiss(false);const u=new URL(location.href);if(id==='folders')u.searchParams.delete('folder');else u.searchParams.set('folder',id);history.replaceState(history.state,'',u);main.scrollTop=0;render();if(restore)mobile.focus();}
find('boards sidebar all folders').onclick=()=>go('folders');find('boards sidebar swipe file').onclick=()=>go('saved');archive.disabled=false;archive.onclick=()=>go('archived');create.onclick=openFromSidebar;
search.oninput=render;clear.onclick=()=>{search.value='';search.focus();render();};
for(const l of ['list','grid']){const b=find('boards layout '+l);b.onclick=()=>{layout=l;render();};b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=find('boards layout '+(l==='list'?'grid':'list'));next.click();next.focus();};}
kind.onclick=()=>menu(kind,[['','All items',''],['','Articles','article'],['','Posts','post']].map(([k,t,v])=>[k,t,()=>{filter=v;render();}]));
favorites.onclick=()=>{star=!star;render();};
sort.onclick=()=>menu(sort,(['folders','archived'].includes(current)?['Last edited','Name','Item count']:['Last edited','Name']).map(t=>['',t,()=>{order=t;render();}]));
const folded=new Set(),collapsedSections=new Set();
const favoriteList=d.createElement('div');favoriteList.className='uw-folder-section';list.classList.add('uw-folder-section');list.before(favoriteList);
const chevron='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="m6.5 2.75 6.25 6.25-6.25 6.25" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function sidebar(groups){
 const y=scroll.scrollTop,focus=d.activeElement?.dataset.folderFocus,active=groups.filter(f=>!f.archived),ids=new Set(active.map(f=>f.id)),children=new Map(),seen=new Set();
 for(const f of active){const parent=ids.has(f.parent)?f.parent:'';if(!children.has(parent))children.set(parent,[]);children.get(parent).push(f);}
 for(const branch of children.values())branch.sort((a,b)=>a.name.localeCompare(b.name,'en'));
 function section(el,label,items,tree){const h=d.createElement('div'),rows=d.createElement('div'),toggle=btn('',()=>{if(collapsedSections.has(label))collapsedSections.delete(label);else collapsedSections.add(label);sync();});
  h.className='uw-folder-section-head';rows.className='uw-folder-section-rows';rows.id='uw-folder-rows-'+label.toLowerCase();toggle.dataset.folderFocus='section:'+label;toggle.innerHTML=chevron+'<span>'+label+'</span><small>'+ (tree?active.length:items.length)+'</small>';toggle.setAttribute('aria-controls',rows.id);
  function sync(){const on=!collapsedSections.has(label);rows.hidden=!on;toggle.setAttribute('aria-expanded',String(on));}sync();h.append(toggle);
  if(tree){const add=clone('sidebarAdd');add.dataset.folderFocus='add';add.innerHTML='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 4v10M4 9h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';add.onclick=openFromSidebar;h.append(add);}
  el.replaceChildren(h,rows);for(const f of items)draw(f,0,rows,tree);
  if(tree&&!items.length&&!active.length){const empty=d.createElement('p');empty.textContent='No folders yet';rows.append(empty);}
  return rows;
 }
 function draw(f,depth,target,tree){if(tree&&seen.has(f.id))return;if(tree)seen.add(f.id);
  const row=d.createElement('div'),b=btn('',()=>go(f.id)),more=clone('sidebarActions'),sub=d.createElement('div'),branch=tree?(children.get(f.id)||[]):[];const key=(tree?'tree:':'favorite:')+f.id;
  row.className='uw-folder-row';row.style.setProperty('--folder-depth',Math.min(depth,5));row.toggleAttribute('data-current',current===f.id);
  b.className='uw-row';b.dataset.folderFocus=key;b.title=f.name;b.innerHTML=ST.folderSvg(f.icon||'folder')+'<span>'+esc(f.name)+'</span><small>'+f.items.length+'</small>';if(current===f.id)b.setAttribute('aria-current','page');
  if(branch.length){const twist=btn('',()=>{if(folded.has(f.id))folded.delete(f.id);else folded.add(f.id);sync();});twist.className='uw-folder-twist';twist.dataset.folderFocus=key+':expand';twist.innerHTML=chevron;sub.id='uw-folder-branch-'+f.id;twist.setAttribute('aria-controls',sub.id);function sync(){const on=!folded.has(f.id);sub.hidden=!on;twist.setAttribute('aria-expanded',String(on));twist.setAttribute('aria-label',(on?'Collapse ':'Expand ')+f.name);}sync();row.append(twist);}
  more.classList.remove('sf-hidden');more.tabIndex=0;more.dataset.folderFocus=key+':actions';more.setAttribute('aria-label','More actions: '+f.name);more.setAttribute('aria-haspopup','menu');more.onclick=()=>actions(more,f,go);b.oncontextmenu=e=>{e.preventDefault();actions(more,f,go);};row.append(b,more);target.append(row);
  B.target(row,f);
  if(branch.length){target.append(sub);for(const child of branch)draw(child,depth+1,sub,true);}
 }
 const favorites=active.filter(f=>f.favorite).sort((a,b)=>a.name.localeCompare(b.name,'en'));favoriteList.hidden=!favorites.length;section(favoriteList,'Favorites',favorites,false);
 const rows=section(list,'Folders',children.get('')||[],true);for(const f of active)if(!seen.has(f.id))draw(f,0,rows,true);
 for(const [key,id] of [['all folders','folders'],['swipe file','saved'],['archived','archived']]){const b=find('boards sidebar '+key);b.classList.remove('bg-foreground/[0.07]','text-foreground');b.style.removeProperty('background');if(current===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
 for(const [key,id] of [['swipe file','saved'],['all folders','folders']]){const b=find('boards collapsed rail '+key);b.classList.remove('bg-foreground/[0.07]','text-foreground');if(current===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
 find('boards sidebar archived count').textContent=groups.length-active.length;
 scroll.scrollTop=y;if(focus)[...scroll.querySelectorAll('[data-folder-focus]')].find(b=>b.dataset.folderFocus===focus)?.focus({preventScroll:true});
}
function breadcrumb(active,groups,name){
 const label=crumbLabel.cloneNode(false);label.textContent=name;
 const path=[],visited=new Set(active?[active.id]:[]);let parent=active?.parent;
 while(parent&&!visited.has(parent)){visited.add(parent);const f=groups.find(item=>item.id===parent);if(!f)break;path.unshift(f);parent=f.parent;}
 crumbs.replaceChildren();if(active)for(const item of [{id:'folders',name:'All folders'},...path]){const b=btn(item.name,()=>go(item.id)),divider=d.createElement('span');b.className='uw-folder-crumb';b.title=item.name;divider.className='uw-folder-crumb-divider';divider.setAttribute('aria-hidden','true');divider.innerHTML=chevron;crumbs.append(b,divider);}
 crumbs.append(label);
}
function card(f){const row=layout==='list',node=clone(row?'row':'card'),part=k=>get(node,`board ${row?'list':'card'} ${k}`),open=part('open'),more=part('actions'),check=part('select');
 const title=[...node.querySelectorAll('span,p,strong')].find(n=>!n.children.length&&n.textContent.trim()==='Folder');if(title){title.removeAttribute('aria-hidden');title.textContent=(f.favorite?'★ ':'')+f.name;title.title=f.name;}
 node.querySelectorAll('[data-testid="board access mark private"],[data-testid="board sub-board count"]').forEach(el=>el.remove());
 const count=ST.S.data.folders.filter(child=>child.parent===f.id&&!child.archived).length;
 if(count){const badge=d.createElement('span');badge.className='uw-child-count';badge.innerHTML=ST.folderSvg('folder')+count;badge.setAttribute('aria-label',count+' sub-folders');node.append(badge);}
 if(!f.archived)B.target(node,f);more.classList.remove('sf-hidden');more.tabIndex=0;more.setAttribute('aria-haspopup','menu');
 node.onclick=e=>{if(!e.target.closest('a,button,[role=checkbox]'))go(f.id);};
 node.querySelector('[data-slot=metric]').textContent=f.items.length+(f.items.length===1?' item':' items');
 const walk=d.createTreeWalker(node,NodeFilter.SHOW_TEXT);while(walk.nextNode())if(/^Updated /.test(walk.currentNode.data))walk.currentNode.data=f.edited?'Updated '+ST.h.ago(f.edited):'Workspace folder';
 open.setAttribute('aria-label',f.name);open.href=B.link(f.id);open.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();go(f.id);}};
 more.setAttribute('aria-label','More actions: '+f.name);more.onclick=()=>actions(more,f,go);node.oncontextmenu=e=>{e.preventDefault();actions(more,f,go);};
 const on=selected.has(f.id);node.toggleAttribute('data-selected',on);check.setAttribute('aria-checked',String(on));check.toggleAttribute('data-checked',on);check.toggleAttribute('data-unchecked',!on);check.setAttribute('aria-label','Select '+f.name);check.onclick=()=>{if(on)selected.delete(f.id);else selected.add(f.id);render();};check.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();check.click();}};
 if(!row){const preview=get(node,'board preview empty'),cover=f.items.find(c=>c.image_url);if(cover)image(preview,cover.image_url);else preview.innerHTML=ST.folderSvg(f.icon||'folder');}return node;
}
function image(el,url){const img=d.createElement('img');img.src=url;img.alt='';img.loading='lazy';img.onerror=()=>img.remove();el.append(img);}
function content(c){const el=btn('',()=>ST.openContent(c.id));el.className='uw-board-item';el.innerHTML='<span>'+ST.folderSvg('file')+'</span><strong>'+esc(c.title)+'</strong><small>'+esc(ST.STATUS[c.status])+'</small>';if(c.image_url)image(el.firstChild,c.image_url);el.draggable=true;el.ondragstart=e=>e.dataTransfer.setData('application/x-uw-content',c.id);el.ondragend=()=>root.querySelectorAll('[data-drop]').forEach(n=>n.removeAttribute('data-drop'));return el;}
function detail(f,children){const title=clone('title'),bar=d.createElement('div'),sub=d.createElement('div'),rail=d.createElement('div');bar.className='uw-detail-actions';sub.className='uw-sub';rail.className='uw-grid';rail.dataset.layout=layout;
 const fav=btn(f.favorite?'Favorited':'Favorite',()=>update([f.id],{favorite:!f.favorite})),more=btn('•••',()=>actions(more,f,go));more.setAttribute('aria-label','More folder actions');fav.setAttribute('aria-pressed',String(!!f.favorite));bar.append(btn('← '+(f.parent?'Parent folder':'All folders'),()=>go(f.parent||'folders')),fav,btn('Share',()=>B.access(f)),more);
 const rename=get(title,'board title rename trigger'),icon=get(title,'board icon picker trigger');rename.textContent=f.name;rename.onclick=()=>edit('',f);icon.innerHTML=ST.folderSvg(f.icon||'folder');icon.onclick=()=>ST.pickFolderIcon(icon,f.icon||'folder',v=>update([f.id],{icon:v}));
 const access=get(title,'board detail access');access.textContent='Workspace';access.onclick=()=>B.access(f);get(title,'board detail weight').textContent=f.items.length+(f.items.length===1?' item':' items');
 const note=d.createElement('p');note.className='uw-note';note.textContent=f.description||'';note.hidden=!f.description;
 const add=btn('+ New sub-folder',()=>edit(f.id)),manage=btn(f.items.length?'Manage content':'+ Add content',()=>B.items(f));manage.className='uw-primary';add.className='uw-secondary';
 sub.append(add,manage);body.append(bar,title,note,sub);if(children.length){rail.append(...children.map(card));body.append(rail);}
 if(ST.S.data.preview){add.hidden=true;fav.disabled=true;icon.disabled=true;rename.disabled=true;manage.textContent='View content';}
}
function render(){const D=ST.S.data,w=window.ttWS?.cur()?.id;if(workspace&&workspace!==w){B.close();reset();folded.clear();collapsedSections.clear();current='folders';const u=new URL(location.href);u.searchParams.delete('folder');history.replaceState(history.state,'',u);workspace='';}body.replaceChildren();grid.replaceChildren();tools.replaceChildren();create.disabled=true;head.hidden=false;
 newFolder.disabled=true;find('boards collapsed rail new board').disabled=true;
 if(!D||!w||ST.S.ws!==w){list.replaceChildren();favoriteList.replaceChildren();find('boards sidebar archived count').textContent='0';find('boards hall title').textContent='Folders';find('boards hall count').textContent='';breadcrumb(null,[],'Folders');grid.textContent=ST.S.ws===w&&ST.S.error||'Loading folders…';if(ST.S.ws===w&&ST.S.error)grid.append(btn('Retry',()=>{ST.S.ws=null;ST.S.error='';render();}));return;}
 workspace=w;create.disabled=!!D.preview;find('boards collapsed rail new board').disabled=!!D.preview;head.hidden=false;root.toggleAttribute('data-readonly',!!D.preview);
 const match=(c,q)=>[c.title,c.slice,...(c.keywords||[]),...(D.promptsOf[c.id]||[]).map(p=>p.prompt)].some(t=>String(t||'').toLowerCase().includes(q));
 const groups=(D.folders||[]).map(f=>({...f,items:D.contents.filter(c=>(f.content_ids||[]).includes(c.id)||(f.query&&match(c,f.query.toLowerCase())))}));
 const active=groups.find(f=>f.id===current);if(!active&&!['saved','archived'].includes(current))current='folders';sidebar(groups);
 if((active||current==='saved')&&order==='Item count')order='Last edited';
 const hall=!active&&current!=='saved',archived=current==='archived',term=search.value.toLowerCase().trim(),name=active?.name||(archived?'Archived':hall?'All folders':'All saved');
 newFolder.disabled=false;newFolder.hidden=!!active||archived||!!D.preview;
 find('boards hall title').textContent=name;const band=find('boards header band');band.toggleAttribute('data-detail',!!active);breadcrumb(active,groups,name);search.placeholder=hall?'Search folders':'Search contents';search.setAttribute('aria-label',search.placeholder);clear.hidden=!term;clear.disabled=!term;
 for(const mode of ['grid','list']){const b=find('boards layout '+mode);b.tabIndex=mode===layout?0:-1;b.setAttribute('aria-selected',String(mode===layout));b.toggleAttribute('data-active',mode===layout);}
 favorites.textContent=star?'★ Favorites':'Favorites';favorites.setAttribute('aria-pressed',String(star));favorites.hidden=!hall;kind.textContent=filter==='article'?'Articles':filter==='post'?'Posts':'All items';kind.setAttribute('aria-label',kind.textContent);favorites.setAttribute('aria-label','Favorites');sort.textContent='Sort by: '+order;sort.setAttribute('aria-label',sort.textContent);
 sort.disabled=false;
 const saved=new Set(groups.filter(f=>!f.archived).flatMap(f=>f.items.map(c=>c.id))),passes=c=>(!filter||filter===c.kind)&&match(c,term);
 const items=hall?groups.filter(f=>!!f.archived===archived&&(!star||f.favorite)&&(term||star||archived||!groups.some(p=>p.id===f.parent&&!p.archived))&&(!filter||f.items.some(c=>c.kind===filter))&&(!term||[f.name,f.description].some(t=>t?.toLowerCase().includes(term))||f.items.some(passes))):(active?active.items:D.contents.filter(c=>saved.has(c.id))).filter(passes);
 items.sort((a,b)=>order==='Name'?String(a.name||a.title).localeCompare(b.name||b.title):order==='Item count'&&hall?b.items.length-a.items.length:(Date.parse(b.edited||b.updated_date)||0)-(Date.parse(a.edited||a.updated_date)||0));
 find('boards hall count').textContent=items.length+(hall?' folder':' item')+(items.length===1?'':'s');grid.dataset.layout=layout;
 const children=active?groups.filter(f=>f.parent===active.id&&!f.archived&&(!term||f.name.toLowerCase().includes(term)||f.items.some(passes))&&(!filter||f.items.some(passes))).sort((a,b)=>order==='Name'?a.name.localeCompare(b.name):Date.parse(b.edited)-Date.parse(a.edited)):[];
 if(active)detail(active,children);
 const candidates=hall?items:children;
 for(const id of selected)if(!candidates.some(f=>f.id===id))selected.delete(id);
 if(selected.size){tools.append(B.selection(candidates,[...selected],{archived,toggle(){if(candidates.every(f=>selected.has(f.id)))selected.clear();else candidates.forEach(f=>selected.add(f.id));render();},clear(){selected.clear();render();}}));}
 if(!items.length){const blank=d.createElement('div'),filtered=term||filter||star;blank.className='uw-blank';blank.innerHTML=ST.folderSvg('folder');blank.append(filtered?'Nothing matches these filters':archived?'No archived folders':hall?'No folders yet':'No saved items yet');if(filtered)blank.append(btn('Clear filters',()=>{reset();render();}));else if(!active&&!archived&&!D.preview)blank.append(btn('New folder',()=>edit()));if(!children.length)grid.append(blank);}else grid.append(...items.map(hall?card:content));
}
d.addEventListener('tt-folders-ready',render);new MutationObserver(()=>{if(root.style.display!=='none')render();else B.close();}).observe(root,{attributes:true,attributeFilter:['style']});render();
})();