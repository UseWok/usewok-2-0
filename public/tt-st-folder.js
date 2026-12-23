(function(){
// Strategist folders: the provided "Create folder" and "Manage folder" windows and their icon picker
// (public/tt-parts/st-folder.html). Every change shows at once and is saved on the workspace (ST.folderAct).
var ST=window.ttST;if(!ST)return;var h=ST.h,q=h.q,qa=h.qa,S=ST.S,d=document,T={},ICON={},ready=null,dlg=null,pick=null;
function load(){if(ready)return ready;ready=fetch('/tt-parts/st-folder.html?v=1').then(function(r){if(!r.ok)throw new Error('');return r.text();}).then(function(s){
  var box=d.createElement('div');box.innerHTML=s;
  qa('template[data-st]',box).forEach(function(t){var w=d.createElement('div');w.innerHTML=t.innerHTML;T[t.getAttribute('data-st')]=w.firstElementChild;});
  qa('[role=radio][aria-label]',T['fold-picker']).forEach(function(b){var s=q('svg',b);if(s)ICON[b.getAttribute('aria-label')]=s.outerHTML;});
  if(ST.refreshHead)ST.refreshHead();d.dispatchEvent(new CustomEvent('tt-folders-ready'));},function(e){ready=null;throw e;});return ready;}
load().catch(function(){});
// the folder's own icon, sized like the chip's original one
ST.folderSvg=function(key){var s=ICON[key];if(!s)return '';var w=d.createElement('span');w.innerHTML=s;var v=w.firstChild;v.setAttribute('class','size-4');v.setAttribute('aria-hidden','true');return w.innerHTML;};
function setIcon(trigger,key){var sp=q('[data-testid="tracker folder icon"]',trigger),s=ST.folderSvg(key);if(sp&&s)sp.innerHTML=s;trigger.setAttribute('data-icon',key);}
function fid(){var s='';while(s.length<8)s+=Math.random().toString(36).slice(2);return s.slice(0,8);}
function folder(id){return ((S.data&&S.data.folders)||[]).filter(function(x){return x.id===id;})[0]||null;}

// ---------- icon picker ----------
function closePick(){if(!pick)return;var p=pick;pick=null;p.el.remove();p.btn.setAttribute('aria-expanded','false');d.removeEventListener('pointerdown',p.out,true);}
function openPick(btn,cur,done){closePick();var el=d.createElement('div');el.className='tt-st2-fpick';el.appendChild(T['fold-picker'].cloneNode(true));d.body.appendChild(el);
  var root=el.firstElementChild,grid=q('[role=radiogroup]',root),search=q('[data-testid="board icon picker search"]',root),all=qa('[role=radio]',grid);
  all.forEach(function(b){var on=b.getAttribute('aria-label')===cur;b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1;b.toggleAttribute('data-checked',on);});
  var r=btn.getBoundingClientRect(),w=root.offsetWidth,ht=root.offsetHeight,top=r.bottom+6;if(top+ht>innerHeight-8)top=Math.max(8,r.top-ht-6);
  el.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';el.style.top=top+'px';btn.setAttribute('aria-expanded','true');
  pick={el:el,btn:btn,out:function(e){if(!el.contains(e.target)&&!btn.contains(e.target))closePick();}};d.addEventListener('pointerdown',pick.out,true);
  search.addEventListener('input',function(){var s=search.value.trim().toLowerCase();all.forEach(function(b){b.hidden=!!s&&b.getAttribute('aria-label').indexOf(s)<0;});});
  grid.addEventListener('click',function(e){var b=e.target.closest('[role=radio]');if(!b)return;done(b.getAttribute('aria-label'));closePick();btn.focus();});
  grid.addEventListener('keydown',function(e){var vis=all.filter(function(b){return !b.hidden;}),i=vis.indexOf(d.activeElement),m={ArrowRight:1,ArrowLeft:-1,ArrowDown:8,ArrowUp:-8}[e.key];
    if(m&&i>=0){e.preventDefault();var n=vis[Math.max(0,Math.min(vis.length-1,i+m))];n.focus();}});
  el.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePick();btn.focus();}});
  search.focus({preventScroll:true});}

ST.pickFolderIcon=(btn,key,done)=>load().then(()=>openPick(btn,key,done));
// ---------- window shell: the source's sectioned dialog (card with its surface, footer strip below), backdrop, focus, Escape ----------
function closeDlg(){if(!dlg)return;closePick();var x=dlg;dlg=null;x.el.remove();d.removeEventListener('keydown',x.key,true);if(x.cap){window.removeEventListener('pointerup',x.cap,true);window.removeEventListener('click',x.cap,true);}if(x.back&&x.back.isConnected)x.back.focus({preventScroll:true});}
function openDlg(name){closeDlg();var el=d.createElement('div');el.className='tt-st2-fdlg';el.innerHTML='<div class="tt-st2-fdlg__bg" data-fclose></div>';
  var node=T[name].cloneNode(true),surf=q(':scope>[data-slot=dialog-surface]',node),frame=q(':scope>[data-slot=dialog-frame]',node);
  if(surf&&!q(':scope>[data-slot=dialog-card]',node)){var card=d.createElement('div');card.setAttribute('data-slot','dialog-card');node.insertBefore(card,surf);card.appendChild(surf);if(frame)card.appendChild(frame);}
  el.appendChild(node);d.body.appendChild(el);
  dlg={el:el,node:node,back:d.activeElement,key:function(e){if(e.key==='Escape'&&!pick){e.preventDefault();closeDlg();}
    if(e.key==='Tab'){var f=qa('button:not([disabled]),input,[tabindex="0"]',node).filter(function(x){return x.offsetParent;});if(!f.length)return;
      if(e.shiftKey&&d.activeElement===f[0]){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&d.activeElement===f[f.length-1]){e.preventDefault();f[0].focus();}}}};
  // the close buttons are handled before any other script sees the click, and by position, so nothing laid over them can block them
  dlg.cap=function(e){if(!dlg||dlg.el!==el||pick)return;var hit=qa('[data-slot=dialog-close-button],[data-slot=dialog-close]',el).some(function(b){var r=b.getBoundingClientRect();return r.width&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
    if(hit){e.preventDefault();e.stopPropagation();if(e.type==='pointerup'){closeDlg();
      // the click that follows this release must not land on what was under the window
      var sw=function(ev){ev.preventDefault();ev.stopPropagation();};window.addEventListener('click',sw,{capture:true,once:true});setTimeout(function(){window.removeEventListener('click',sw,true);},400);}}};
  window.addEventListener('pointerup',dlg.cap,true);window.addEventListener('click',dlg.cap,true);
  d.addEventListener('keydown',dlg.key,true);el.addEventListener('click',function(e){if(e.target.closest('[data-fclose],[data-slot=dialog-close],[data-slot=dialog-close-button]')){e.preventDefault();closeDlg();}});
  return node;}
function selectFolder(id){S.folder='f:'+id;if(ST.refreshHead)ST.refreshHead();ST.repaint();}

// ---------- shared folder changes (also used by the menus) ----------
ST.folderDelete=function(id){var f=folder(id);if(S.folder==='f:'+id)S.folder='all';
  return ST.folderAct({action:'folder-delete',id:id},function(list){return list.filter(function(x){return x.id!==id;});},'Folder deleted'+(f?': '+f.name:''));};
ST.folderMove=function(cid,id){var f=folder(id);
  return ST.folderAct({action:'folder-move',id:cid,folder:id},function(list){return list.map(function(x){var ids=x.content_ids.filter(function(k){return k!==cid;});if(x.id===id)ids.push(cid);x.content_ids=ids;return x;});},'Moved to '+(f?f.name:'folder'));};
ST.folderNew=function(name,opt){opt=opt||{};var id=fid(),cid=opt.content||null;
  ST.folderAct({action:'folder',name:name,icon:opt.icon||'',empty:true,fid:id,id:cid||undefined},function(list){
    if(cid)list.forEach(function(x){x.content_ids=x.content_ids.filter(function(k){return k!==cid;});});
    return list.concat([{id:id,name:name,icon:opt.icon||undefined,query:'',content_ids:cid?[cid]:[]}]);},cid?'Moved to '+name:'Folder created');
  return id;};

// ---------- Create folder ----------
ST.folderCreate=function(){if(!S.data)return;load().then(function(){var n=openDlg('fold-create'),inp=q('input[data-slot=input]',n),go=q('[data-slot=button][data-variant=primary]',n),tr=q('[data-testid="board icon picker trigger"]',n),icon='folder';
  inp.setAttribute('aria-label','Folder name');inp.maxLength=40;inp.placeholder='e.g. Product launches';inp.autocomplete='off';setIcon(tr,icon);
  var sync=function(){go.disabled=!inp.value.trim();};inp.addEventListener('input',sync);sync();
  tr.addEventListener('click',function(e){e.preventDefault();openPick(tr,icon,function(k){icon=k;setIcon(tr,k);});});
  var submit=function(){var name=inp.value.trim().slice(0,40);if(!name)return;closeDlg();var id=ST.folderNew(name,{icon:icon});selectFolder(id);ST.folderManage(id);};
  go.addEventListener('click',function(e){e.preventDefault();submit();});inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();submit();}});
  inp.focus();}).catch(function(){h.toast('The folder window could not load. Reload the page.','error');});};

// ---------- Manage folder: name, icon, contents, delete ----------
ST.folderManage=function(id){if(!S.data)return;load().then(function(){var f=folder(id);if(!f)return;
  var n=openDlg('fold-manage'),form=q('form',n),inp=q('input[data-slot=input]',form),save=q('[type=submit]',form),tr=q('[data-testid="board icon picker trigger"]',n),icon=f.icon||'folder';
  inp.value=f.name;inp.maxLength=40;inp.autocomplete='off';setIcon(tr,icon);
  var sync=function(){var v=inp.value.trim();save.disabled=!v||(v===f.name&&icon===(f.icon||'folder'));};inp.addEventListener('input',sync);sync();
  tr.addEventListener('click',function(e){e.preventDefault();openPick(tr,icon,function(k){icon=k;setIcon(tr,k);sync();});});
  form.addEventListener('submit',function(e){e.preventDefault();if(save.disabled)return;var v=inp.value.trim().slice(0,40),ic=icon;
    ST.folderAct({action:'folder-rename',id:id,name:v,icon:ic},function(list){return list.map(function(x){if(x.id===id){x.name=v;x.icon=ic;}return x;});},'Folder saved');
    f=folder(id)||f;sync();});
  // contents: count on the card, the button opens the checklist; ticking a content puts it in this folder
  var card=q('[data-slot=card-shell]',n),cap=q('p',card),edit=q('button',card),sel=(f.content_ids||[]).filter(function(k){return S.data.byId[k];}),list=d.createElement('div');
  var paintCap=function(){cap.textContent=sel.length+(sel.length===1?' content':' contents')+' in this folder';};paintCap();
  list.className='tt-st2-fsel';list.hidden=true;list.setAttribute('role','group');list.setAttribute('aria-label','Contents in this folder');card.after(list);
  S.data.contents.slice().sort(function(a,b){return String(a.title).localeCompare(String(b.title));}).forEach(function(c){var l=d.createElement('label');l.className='tt-st2-fsel__r';
    l.innerHTML='<input type="checkbox"><span></span>';var cb=l.firstChild;cb.checked=sel.indexOf(c.id)>=0;cb.value=c.id;l.lastChild.textContent=c.title;list.appendChild(l);});
  edit.setAttribute('aria-expanded','false');
  edit.addEventListener('click',function(e){e.preventDefault();list.hidden=!list.hidden;edit.setAttribute('aria-expanded',String(!list.hidden));h.text(edit,list.hidden?'Add or remove contents':'Done');});
  var tm=0;list.addEventListener('change',function(){sel=qa('input:checked',list).map(function(x){return x.value;});paintCap();clearTimeout(tm);
    tm=setTimeout(function(){var ids=sel.slice();ST.folderAct({action:'folder-set',id:id,ids:ids},function(fs){return fs.map(function(x){x.content_ids=x.id===id?ids:x.content_ids.filter(function(k){return ids.indexOf(k)<0;});if(x.id===id)x.query='';return x;});});},250);});
  q('[data-variant=destructive-subtle]',n).addEventListener('click',function(e){e.preventDefault();clearTimeout(tm);closeDlg();ST.folderDelete(id);});
  inp.focus();inp.select();}).catch(function(){h.toast('The folder window could not load. Reload the page.','error');});};

// open in a new tab: the Strategist opens on that folder
ST.folderUrl=function(id){var u=new URL(location.href);u.searchParams.set('stfolder',id);return u.toString();};
var want=/[?&]stfolder=([\w-]+)/.exec(location.search);if(want)S.folderWant=want[1]==='all'?'all':'f:'+want[1];
})();
