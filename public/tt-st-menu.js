(function(){
// Strategist: right click on a content (row or card) opens its menu: Move to folder (a submenu that opens only
// on hover or click, with the folders and a new folder field), Open in new tab, Unpublish (published contents
// only; dimmed otherwise). Unpublishing goes through two confirmation windows (tt-st-unpub.js).
var ST=window.ttST;if(!ST)return;var S=ST.S,h=ST.h,d=document,box=null;
var P=function(p){return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';};
var I=ST.menuIcons={folder:P('<path d="M1.75 4.25a1.5 1.5 0 0 1 1.5-1.5h2.6l1.4 1.5h5.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5z"/>'),
  tab:P('<path d="M9.25 2.75h4v4M13.25 2.75l-6 6M11.25 9.5v2.75a1 1 0 0 1-1 1h-6.5a1 1 0 0 1-1-1v-6.5a1 1 0 0 1 1-1h2.75"/>'),
  unpub:P('<path d="M2.25 8a5.75 5.75 0 1 0 11.5 0 5.75 5.75 0 0 0-11.5 0z"/><path d="M4 4l8 8"/>'),
  chev:P('<path d="M6.25 4l4 4-4 4"/>'),plus:P('<path d="M8 3.25v9.5M3.25 8h9.5"/>'),check:P('<path d="M3.5 8.5l3 3 6-7"/>')};
// the two confirmation windows load with the menu
(function(){var s=d.createElement('script');s.src='/tt-st-unpub.js?v=1';s.defer=true;d.head.appendChild(s);})();
function btn(act,icon,label,more,attrs){return '<button type="button" role="menuitem" class="tt-st2-mi'+(more||'')+'" data-mi="'+act+'"'+(attrs||'')+'>'+icon+'<span class="tt-st2-mi__l">'+h.esc(label)+'</span></button>';}
async function publish(c){
  var ws=S.ws;if(S.busy||!ws)return;
  if(c.status==='pending_live')return ttDialog3({guide:c.cms_provider,title:'Check live URL',text:c.cms_provider==='builders'?'Republish your site after the synchronized branch updates. Check the public article URL here.':'Use the URL returned by the blog, or enter the final public article URL if it changed.',fields:[{name:'url',type:'url',label:'Public article URL',placeholder:'https://…',value:c.cms_url||''}],cta:'Check URL',onConfirm:function(v){if(ws!==S.ws)throw new Error('Workspace changed.');return ST.act({action:'check-live',ws:ws,id:c.id,url:v.url});}});
  try{
    var r=await fetch('/api/integrations?ws='+encodeURIComponent(ws),{cache:'no-store',headers:{authorization:'Bearer '+await window.ttToken()}});
    if(!r.ok)throw new Error('Unable to load connected blogs.');
    var payload=await r.json(),providers=payload.integrations,catalog=payload.catalog||JSON.parse(d.getElementById('tt-int3-catalog').textContent);
    var choices=providers.filter(function(x){return catalog.some(function(p){return p.id===x.provider&&p.group==='cms';});});
    if(ws!==S.ws)return;
    if(!choices.length)throw new Error('Connect a blog under Settings → Integrations first.');
    var target={name:'provider',label:'Blog destination',value:choices[0].provider,options:choices.map(function(x){return {value:x.provider,label:catalog.find(function(p){return p.id===x.provider;}).name+' · '+x.account};})};
    var publishDialog=ttDialog3({guide:target.value,title:'Publish now?',text:c.title,fields:[target],cta:'Publish now',onConfirm:function(values){if(ws!==S.ws)throw new Error('Workspace changed.');return ST.act({action:'publish-cms',id:c.id,provider:values.provider,ws:ws});}});
    publishDialog.root.querySelector('[data-k=provider]').onchange=function(){publishDialog.root.querySelector('.tt-guide-link').href='/docs?integration='+encodeURIComponent(this.value);};
  }catch(e){h.toast(e.message,'error');}
}
var anchorBtn=null;
function close(){if(!box)return;box.remove();box=null;d.documentElement.removeAttribute('data-floating-surface-open');if(anchorBtn){anchorBtn.setAttribute('aria-expanded','false');anchorBtn.removeAttribute('data-popup-open');anchorBtn=null;}}
function items(menu){return [].filter.call(menu.children,function(n){return n.classList.contains('tt-st2-mi');});}
function openSub(it,focus){it.setAttribute('data-open','');it.setAttribute('aria-expanded','true');if(focus){var s=it.querySelector('.tt-st2-submenu .tt-st2-mi,.tt-st2-submenu input');if(s)s.focus();}}
function shutSub(it){it.removeAttribute('data-open');it.setAttribute('aria-expanded','false');}
function open(x,y,id){close();var D=S.data,c=D&&D.byId[id];if(!c)return;
  var fs=D.folders||[],cur=fs.filter(function(f){return (f.content_ids||[]).indexOf(id)>=0;})[0],live=c.status==='published';
  var sub=fs.map(function(f){var on=cur&&cur.id===f.id;return '<button type="button" role="menuitemradio" aria-checked="'+(on?'true':'false')+'" class="tt-st2-mi" data-mi="move" data-f="'+h.esc(f.id)+'">'+I.folder+'<span class="tt-st2-mi__l">'+h.esc(f.name)+'</span>'+(on?'<span class="tt-st2-mi__end">'+I.check+'</span>':'')+'</button>';}).join('');
  box=d.createElement('div');box.className='tt-st2-pop dark';box.style.cssText='position:fixed;left:0;top:0;z-index:2147483000';
  box.innerHTML='<div class="surface-glass tt-st2-menu" role="menu" tabindex="-1" aria-label="'+h.esc(c.title)+'">'+
    '<div class="tt-st2-mi tt-st2-mi--sub" role="menuitem" aria-haspopup="menu" aria-expanded="false" tabindex="-1" data-mi="sub">'+I.folder+'<span class="tt-st2-mi__l">Move to folder</span><span class="tt-st2-mi__end">'+I.chev+'</span>'+
      '<div class="surface-glass tt-st2-menu tt-st2-submenu" role="menu" aria-label="Folders">'+(sub?sub+'<div class="tt-st2-msep" role="separator"></div>':'<p class="tt-st2-mnote">No folder yet</p>')+
      '<form class="tt-st2-mnew" data-mnew><span aria-hidden="true">'+I.plus+'</span><input type="text" maxlength="40" placeholder="New folder" aria-label="New folder name" autocomplete="off"></form></div></div>'+
    (D.canManage&&!c.is_demo&&c.kind==='article'&&['scheduled','pending_live'].includes(c.status)?btn('cms',I.tab,c.status==='pending_live'?'Check live URL':'Publish to blog'):'')+
    btn('tab',I.tab,'Open in new tab')+
    (D.canManage&&!c.cms_provider?'<div class="tt-st2-msep" role="separator"></div>'+btn('unpub',I.unpub,'Unpublish',' tt-st2-mi--danger',live?'':' aria-disabled="true" title="Only published contents can be unpublished"'):'')+'</div>';
  d.body.appendChild(box);d.documentElement.setAttribute('data-floating-surface-open','');
  var m=box.firstElementChild,w=m.offsetWidth,ht=m.offsetHeight,L=Math.max(8,Math.min(x,innerWidth-w-8)),T=Math.max(8,Math.min(y,innerHeight-ht-8));
  box.style.transform='translate('+L+'px,'+T+'px)';if(L+w+228>innerWidth)m.classList.add('is-left');
  // the menu takes the focus, not its first item: Move to folder stays closed until it is hovered or clicked
  m.focus({preventScroll:true});
  var subIt=m.querySelector('[data-mi=sub]'),t=0;
  subIt.addEventListener('pointerenter',function(){clearTimeout(t);openSub(subIt);});
  // leaving towards another item of the menu closes the submenu at once (only one item is ever highlighted);
  // a short grace period is kept only when the pointer leaves the menu entirely
  subIt.addEventListener('pointerleave',function(e){clearTimeout(t);var to=e.relatedTarget;
    if(to&&m.contains(to)&&!subIt.contains(to)){shutSub(subIt);if(subIt.contains(d.activeElement))m.focus({preventScroll:true});return;}
    t=setTimeout(function(){if(!subIt.contains(d.activeElement)||d.activeElement===subIt)shutSub(subIt);},120);});
  [].forEach.call(m.children,function(it){if(it!==subIt)it.addEventListener('pointerenter',function(){clearTimeout(t);shutSub(subIt);});});
  box.addEventListener('click',function(e){var b=e.target.closest('[data-mi]');if(!b)return;var a=b.getAttribute('data-mi');
    if(a==='sub'){if(!e.target.closest('.tt-st2-submenu'))openSub(b);return;}
    if(a==='move'){var f=b.getAttribute('data-f'),fo=fs.filter(function(z){return z.id===f;})[0];close();if(cur&&cur.id===f){h.toast('Already in '+(fo?fo.name:'this folder'));return;}ST.folderMove(id,f);return;}
    if(a==='tab'){close();var p=ST.canonical(c);if(p&&p.url&&p.status==='live')window.open(p.url,'_blank','noopener');else h.toast(c.status==='published'?'This content has no public link yet.':'Not published yet: '+(ST.STATUS[c.status]||c.status)+'.');return;}
    if(a==='cms'){close();publish(c);return;}
    if(a==='unpub'){if(b.getAttribute('aria-disabled')==='true')return;close();if(ST.unpublish)ST.unpublish(id);}});
  box.addEventListener('submit',function(e){e.preventDefault();var i=e.target.querySelector('input'),name=i.value.trim().slice(0,40);if(!name)return;close();ST.folderNew(name,{content:id});});
  box.addEventListener('keydown',function(e){if(e.target.tagName==='INPUT'){if(e.key==='Escape'){e.preventDefault();close();}return;}
    var menu=e.target.classList.contains('tt-st2-menu')?e.target:e.target.closest('[role=menu]'),list=items(menu),k=list.indexOf(e.target);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=list.length;list[k<0?(e.key==='ArrowDown'?0:n-1):(k+(e.key==='ArrowDown'?1:n-1))%n].focus();}
    else if(e.target.getAttribute('data-mi')==='sub'&&(e.key==='ArrowRight'||e.key==='Enter'||e.key===' ')){e.preventDefault();openSub(e.target,true);}
    else if(e.key==='ArrowLeft'&&menu.classList.contains('tt-st2-submenu')){e.preventDefault();var p=menu.parentNode;shutSub(p);p.focus();}
    else if(e.key==='Escape'){e.preventDefault();close();}});}
d.addEventListener('contextmenu',function(e){var t=e.target.closest('.tt-st2 [data-st-id],.tt-st2 [data-st-open]');if(!t||e.shiftKey)return;
  var id=t.getAttribute('data-st-id')||t.getAttribute('data-st-open');if(!S.data||!S.data.byId[id])return;e.preventDefault();open(e.clientX,e.clientY,id);});
// right click on a saved folder chip: Open, Rename (inline field), Delete folder. Same window as the content menu.
I.tab=P('<path d="M9 2.75h4.25V7M13 3l-5.5 5.5M11.5 9.5v2.75a1 1 0 0 1-1 1h-6.75a1 1 0 0 1-1-1V5.5a1 1 0 0 1 1-1H6.5"/>');I.pen=P('<path d="M10.5 3.25l2.25 2.25M3 13l.6-2.85 7.4-7.4 2.25 2.25-7.4 7.4z"/>');I.trash=P('<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.25a1 1 0 0 0 1 .75h3.8a1 1 0 0 0 1-.75l.6-8.25"/>');
// opened by right click (x, y) or by the folder's "…" button (anchor: the window opens under it, left aligned)
ST.folderMenu=function(x,y,id,name,anchor){var again=anchor&&anchorBtn===anchor;close();if(again)return;
  box=d.createElement('div');box.className='tt-st2-pop dark';box.style.cssText='position:fixed;left:0;top:0;z-index:2147483000';
  box.innerHTML='<div class="surface-glass tt-st2-menu" role="menu" tabindex="-1" aria-label="'+h.esc(name)+'">'+
    btn('ftab',I.tab,'Open in new tab')+(id==='all'?'':btn('fman',I.pen,'Manage folder')+
    '<div class="tt-st2-msep" role="separator"></div>'+btn('fdel',I.trash,'Delete folder',' tt-st2-mi--danger'))+'</div>';
  d.body.appendChild(box);d.documentElement.setAttribute('data-floating-surface-open','');
  var m=box.firstElementChild,w=m.offsetWidth,ht=m.offsetHeight;
  if(anchor){var r=anchor.getBoundingClientRect();x=r.left;y=r.bottom+6;if(y+ht>innerHeight-8)y=r.top-ht-6;anchorBtn=anchor;anchor.setAttribute('aria-expanded','true');anchor.setAttribute('data-popup-open','');}
  box.style.transform='translate('+Math.max(8,Math.min(x,innerWidth-w-8))+'px,'+Math.max(8,Math.min(y,innerHeight-ht-8))+'px)';m.focus({preventScroll:true});
  box.addEventListener('click',function(e){var b=e.target.closest('[data-mi]');if(!b)return;var a=b.getAttribute('data-mi');
    if(a==='ftab'){close();window.open(ST.folderUrl(id),'_blank','noopener');return;}
    if(a==='fman'){close();if(ST.folderManage)ST.folderManage(id);return;}
    if(a==='fdel'){close();ST.folderDelete(id);}});
  box.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();close();return;}if(e.target.tagName==='INPUT')return;
    var list=items(m),k=list.indexOf(e.target),n=list.length;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();list[k<0?(e.key==='ArrowDown'?0:n-1):(k+(e.key==='ArrowDown'?1:n-1))%n].focus();}});};
d.addEventListener('pointerdown',function(e){if(box&&!box.contains(e.target)&&!(anchorBtn&&anchorBtn.contains(e.target)))close();},true);
addEventListener('resize',close);addEventListener('scroll',function(e){if(box&&!box.contains(e.target))close();},true);addEventListener('blur',close);
})();
