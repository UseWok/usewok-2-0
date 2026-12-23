(function(){
 const ST=window.ttST,B=window.uwBoards;if(!ST||!B)return;
 B.items=function(folder){
  const {data,ws}=ST.S,selected=new Set(folder.items.map(c=>c.id)),esc=ST.h.esc;
  const owners=new Map();data.folders.forEach(f=>{for(const id of f.content_ids||[])owners.set(id,f.name);});
  const rows=data.contents.slice().sort((a,b)=>Number(selected.has(b.id))-Number(selected.has(a.id))||a.title.localeCompare(b.title));
  const panel=ttDialog3({title:folder.name,cta:!data.preview&&rows.length?'Save':null,cancel:data.preview||!rows.length?'Close':'Cancel',html:rows.length?'<input class="uw-item-search" type="search" aria-label="Search content" placeholder="Search content"><div class="uw-items">'+rows.map(c=>'<label>'+ST.folderSvg('file')+'<span>'+esc(c.title)+(owners.has(c.id)&&!selected.has(c.id)?'<small>'+esc(owners.get(c.id))+'</small>':'')+'</span><input type="checkbox" value="'+esc(c.id)+'" '+(selected.has(c.id)?'checked ':'')+(data.preview?'disabled':'')+'></label>').join('')+'</div>':'<p>No content yet</p>',onConfirm(){
   if(ST.S.ws!==ws||window.ttWS.cur()?.id!==ws)throw Error('Workspace changed.');
   const ids=checks.filter(b=>b.checked).map(b=>b.value);if(ids.length>500)throw Error('Choose up to 500 items.');
   if(ids.length===selected.size&&ids.every(id=>selected.has(id)))return;
   const chosen=new Set(ids);
   return ST.folderAct({action:'folder-set',id:folder.id,ids},list=>list.map(f=>f.id===folder.id?{...f,content_ids:ids,query:''}:{...f,content_ids:(f.content_ids||[]).filter(id=>!chosen.has(id))}));
  }});
  if(!rows.length)return;
  const checks=[...panel.root.querySelectorAll('.uw-items input')],search=panel.root.querySelector('.uw-item-search');
  search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();checks.find(b=>!b.parentElement.hidden)?.focus();}};
  search.oninput=()=>{const q=search.value.trim().toLowerCase();checks.forEach((b,i)=>b.parentElement.hidden=!rows[i].title.toLowerCase().includes(q));};
 };
 B.target=function(node,folder){
  node.ondragover=e=>{if(!ST.S.data.preview&&e.dataTransfer.types.includes('application/x-uw-content')){e.preventDefault();node.setAttribute('data-drop','');}};
  node.ondragleave=e=>{if(!node.contains(e.relatedTarget))node.removeAttribute('data-drop');};
  node.ondrop=e=>{node.removeAttribute('data-drop');const id=e.dataTransfer.getData('application/x-uw-content');if(!id||ST.S.data.preview||!ST.S.data.byId[id])return;e.preventDefault();ST.folderMove(id,folder.id);};
 };
})();