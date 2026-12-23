(function(){
const d=document,ST=window.ttST;if(!ST)return;
const clone=k=>d.querySelector(`template[data-uw-folder="${k}"]`).content.firstElementChild.cloneNode(true);
const get=(root,k)=>root.querySelector(`[data-testid="${k}"]`);
const ws=()=>window.ttWS?.cur?.(),folders=()=>ST.S.data?.folders||[];
const link=id=>{const url=new URL(location.href);url.search='';url.hash='';url.pathname='/'+(localStorage.getItem('tt-lang')||'en').slice(0,2)+'/'+(ws().slug||ws().id)+'/boards';url.searchParams.set('folder',id);return url.href;};
function update(ids,patch){return ST.folderAct({action:'folder-update',ids,...patch},list=>list.map(f=>ids.includes(f.id)?{...f,...patch,edited:new Date().toISOString()}:f));}
function add(data,parent,original){if(folders().length>=30)throw Error('This workspace already has 30 folders.');
 const id=crypto.randomUUID().slice(0,8);return ST.folderAct({action:'folder',empty:true,fid:id,parent,duplicate:original?.id,...data},list=>list.concat([{...data,id,parent,query:original?.query||'',edited:new Date().toISOString(),content_ids:original?.content_ids||[]}]),'Folder created');}
function edit(parent='',f){const form=clone('create'),w=ws().id;
 form.setAttribute('data-uw-edit','');form.querySelector('[data-slot=dialog-header]').remove();get(form,'create board surfaces').parentElement.remove();
 const input=get(form,'create board name input'),description=get(form,'create board description input');input.dataset.k='name';input.maxLength=40;input.placeholder='e.g. Product launches';input.id='create-board-name';input.setAttribute('value',f?.name||'');description.textContent=f?.description||'';
 let icon=f?.icon||'folder',panel;
 panel=ttDialog3({title:f?'Edit folder':parent?'New sub-folder':'New folder',html:form.outerHTML,cta:f?'Save':'Create folder',onConfirm(values){
  if(w!==ws()?.id)throw Error('Reopen this window in the current workspace.');const name=values.name.trim();if(!name)throw Error('Enter a folder name.');
  const data={icon,name,description:get(panel.root,'create board description input').value.trim()};return f?update([f.id],data):add(data,parent);
 }});
 const b=get(panel.root,'board icon picker trigger'),holder=get(panel.root,'create board icon');
 const field=get(panel.root,'create board name input');field.disabled=false;field.readOnly=false;requestAnimationFrame(()=>{field.focus();field.select();});
 function draw(key){icon=key;const svg=ST.folderSvg(key);if(svg)holder.innerHTML=svg;}
 draw(icon);b.onclick=()=>ST.pickFolderIcon(b,icon,draw);panel.root.querySelector('form').onsubmit=e=>{e.preventDefault();panel.root.querySelector('[data-act=ok]').click();};
}
function move(items){const selected=Array.isArray(items)?items:[items],ids=selected.map(f=>f.id),f=selected[0],blocked=new Set(ids);for(let i=0;i<folders().length;i++)folders().forEach(x=>{if(blocked.has(x.parent))blocked.add(x.id);});
 const opts=[{value:'root',label:'No parent (top-level folder)'},...folders().filter(x=>!blocked.has(x.id)&&!x.archived).map(x=>({value:x.id,label:x.name}))];
 const form=clone('move'),w=ws().id;
 let parent=opts.some(o=>o.value===f.parent)&&selected.every(x=>x.parent===f.parent)?f.parent:'root';
 const title=ids.length===1?form.querySelector('h2').textContent:'Move folders';form.querySelector('[data-slot=dialog-header]').remove();form.querySelectorAll('[data-base-ui-focus-guard],[aria-owns],input').forEach(el=>el.remove());
 const button=form.querySelector('[data-slot=select-trigger]');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
 const panel=ttDialog3({title,text:'Choose a parent folder.',html:form.outerHTML,cta:title,onConfirm(){if(w!==ws()?.id)throw Error('Workspace changed.');return update(ids,{parent:parent==='root'?'':parent});}});
 const trigger=panel.root.querySelector('[data-slot=select-trigger]'),label=trigger.querySelector('[data-slot=select-value] .truncate'),note=panel.root.querySelector('[data-testid="reparent board panel"] p'),options=d.createElement('div');options.className='tt-choices uw-parent-options';options.id='uw-parent-options';options.setAttribute('role','listbox');options.setAttribute('aria-label','Parent folder');options.hidden=true;trigger.setAttribute('aria-controls',options.id);trigger.closest('label').after(options);
 function choose(value){parent=value;label.textContent=opts.find(o=>o.value===value).label;note.textContent=value==='root'?'Stays at the top, with the same access.':'Moves into the selected folder, with the same access.';for(const b of options.children)b.setAttribute('aria-selected',String(b.dataset.value===value));}
 function toggle(open){options.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(open)(options.querySelector('[aria-selected=true]')||options.firstElementChild).focus();else trigger.focus();}
 opts.forEach(o=>{const b=d.createElement('button');b.type='button';b.role='option';b.dataset.value=o.value;b.textContent=o.label;b.onclick=()=>{choose(o.value);toggle(false);};options.append(b);});
 trigger.onclick=()=>toggle(options.hidden);trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();toggle(true);}};
 options.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling||options.firstElementChild:e.target.previousElementSibling||options.lastElementChild).focus();}};choose(parent);
}
async function copy(f){try{await navigator.clipboard.writeText(link(f.id));ST.h.toast('Folder link copied');}catch{ttDialog3({title:'Folder link',fields:[{label:'Workspace members only',name:'link',value:link(f.id)}],cancel:'Close'});}}
function access(f){const panel=ttDialog3({title:'Share folder',text:'Only members of this workspace can access this folder. Copying the link does not grant access.',html:clone('copy').outerHTML,cancel:'Close'});get(panel.root,'board share copy link').onclick=()=>copy(f);}
function BItems(f){window.uwBoards.items(f);}
let popup;
function close(){popup?.remove();popup=null;}
function menu(anchor,items){close();const box=popup=d.createElement('div');box.className='uw-board-menu surface-glass';box.role='menu';
 for(const [key,label,action] of items){const b=key?clone(key):d.createElement('button');b.classList.remove('sf-hidden');b.removeAttribute('aria-disabled');b.removeAttribute('data-disabled');b.disabled=false;b.setAttribute('aria-label',label);b.removeAttribute('data-highlighted');b.tabIndex=0;b.role='menuitem';b.removeAttribute('aria-haspopup');b.removeAttribute('aria-expanded');const text=[...b.querySelectorAll('span')].find(s=>s.textContent.trim());if(text)text.textContent=label;else b.textContent=label;
 b.onclick=e=>{e.stopPropagation();close();action();};box.append(b);}
 d.body.append(box);const r=anchor.getBoundingClientRect();box.style.left=Math.max(8,Math.min(innerWidth-box.offsetWidth-8,r.right-box.offsetWidth))+'px';box.style.top=Math.max(8,Math.min(innerHeight-box.offsetHeight-8,r.bottom+4))+'px';box.firstElementChild.focus({preventScroll:true});
 box.onkeydown=e=>{if(e.key==='Escape'){close();anchor.focus();}else if(['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();}else if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();(e.key==='ArrowUp'?e.target.previousElementSibling||box.lastElementChild:e.target.nextElementSibling||box.firstElementChild).focus();}};
 box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close();};}
d.addEventListener('pointerdown',e=>{if(popup&&!popup.contains(e.target))close();},true);window.addEventListener('resize',close);
function actions(anchor,f,go){if(ST.S.data?.preview)return menu(anchor,[['open','Open folder',()=>go(f.id)],['','View content',()=>BItems(f)]]);menu(anchor,[['open','Open folder',()=>go(f.id)],['','Manage content',()=>BItems(f)],['open new tab','Open in new tab',()=>window.open(link(f.id),'_blank','noopener')],['favorite',f.favorite?'Remove from favorites':'Add to favorites',()=>update([f.id],{favorite:!f.favorite})],['access','Access',()=>access(f)],['copy link','Copy link',()=>copy(f)],['edit','Edit folder',()=>edit('',f)],['new sub-folder','New sub-folder',()=>edit(f.id)],['duplicate','Duplicate',()=>add({name:(f.name.slice(0,33)+' (copy)'),description:f.description||'',icon:f.icon||'folder'},f.parent||'',f)],['move','Move to…',()=>move(f)],['archive',f.archived?'Restore':'Archive',()=>update([f.id],{archived:!f.archived})],['delete','Delete',()=>ttDialog3({title:'Delete folder?',text:`Delete “${f.name}”? Contents stay in the workspace and sub-folders return to the top level.`,cta:'Delete',variant:'danger',onConfirm:()=>ST.folderDelete(f.id)})]]);}
function selection(items,ids,ui){const bar=clone('selection'),chosen=items.filter(f=>ids.includes(f.id)),one=chosen[0];
 const count=d.createTreeWalker(bar,NodeFilter.SHOW_TEXT);while(count.nextNode())if(/\b\d+ selected\b/.test(count.currentNode.data))count.currentNode.data=count.currentNode.data.replace(/\b\d+ selected\b/,ids.length+' selected');
 const action=(key,run,disabled=false)=>{const b=get(bar,'boards selection '+key);b.classList.remove('sf-hidden');b.disabled=disabled;b.onclick=run;return b;};
 const label=(b,text)=>{const walker=d.createTreeWalker(b,NodeFilter.SHOW_TEXT);while(walker.nextNode())if(walker.currentNode.data.trim()){walker.currentNode.data=text;break;}};
 label(action('select all',ui.toggle),chosen.length===items.length?'Deselect all':'Select all');
 action('open',()=>window.open(link(one.id),'_blank','noopener'),ids.length!==1);
 action('copy link',()=>copy(one),ids.length!==1);
 action('move',()=>move(chosen),ui.archived);
 label(action('archive',()=>{ui.clear();update(ids,{archived:!ui.archived});}),ui.archived?'Restore':'Archive');
 const workspace=ws()?.id;
 action('delete',()=>ttDialog3({title:'Delete selected folders?',text:'Contents stay in the workspace. Remaining sub-folders return to the top level.',cta:'Delete',variant:'danger',onConfirm(){if(workspace!==ws()?.id)throw Error('Workspace changed.');ui.clear();return ST.folderAct({action:'folder-delete',ids},list=>list.filter(f=>!ids.includes(f.id)).map(f=>ids.includes(f.parent)?{...f,parent:''}:f));}}));
 return bar;
}
window.uwBoards={clone,get,actions,access,menu,close,edit,link,update,selection};
})();