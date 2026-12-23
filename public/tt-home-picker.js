(function(){
 const d=document,selected=new Map();
 const key=D=>'uw-citations:'+D.pack.workspace_id+(D.raw?.preview?':preview':'');
 function choices(D){
  const list=D.raw?.preview?D.pack.breakdown?.engines||[]:D.cites?.engines||[],alternate=D.pack.breakdown?.engines||[];
  return (D.pack.assistantKeys||[]).map(k=>list.find(x=>x.k===k)||alternate.find(x=>x.k===k)||{k,own:0,of:0}).sort((a,b)=>b.own-a.own||b.of-a.of);
 }
 function shown(D){const id=key(D),all=choices(D);let list=selected.get(id);
  if(!list){try{list=JSON.parse(localStorage.getItem(id)||'null');}catch{list=null;}}
  const rows=Array.isArray(list)?list.map(k=>all.find(x=>x.k===k)).filter(Boolean):[];
  return (rows.length?rows:all).slice(0,5);
 }
 function bind(header,current,paint){
  const trigger=d.createElement('button');trigger.type='button';trigger.className='uw-ai-select';trigger.title='Choose assistants';trigger.setAttribute('aria-label',trigger.title);trigger.setAttribute('aria-haspopup','dialog');trigger.disabled=true;
  trigger.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h4m5 0h7M4 17h8m5 0h3"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>';header.append(trigger);
  trigger.onclick=()=>{
   const D=current(),all=choices(D),ids=shown(D).map(e=>e.k),esc=window.ttHcViews.esc;
   menu(trigger,all,ids,5,keys=>{if(current().pack?.workspace_id!==D.pack.workspace_id)return;selected.set(key(D),keys);try{localStorage.setItem(key(D),JSON.stringify(keys));}catch{}paint();});
  };
 }
 let dismiss;
 function menu(trigger,rows,ids,max,apply){
  dismiss?.();const box=d.createElement('div'),ws=window.ttWS?.cur()?.id,abort=new AbortController(),opts={signal:abort.signal},esc=ttHcViews.esc;
  box.className='uw-home-sort uw-model-menu';box.setAttribute('role','dialog');box.setAttribute('aria-label','Choose assistants');trigger.setAttribute('aria-expanded','true');
  box.innerHTML='<small></small>'+rows.map(({k,n,color})=>'<button type="button" role="checkbox" data-key="'+esc(k)+'" aria-checked="'+ids.includes(k)+'">'+(ttDfModel.logos[k]?'<img class="uw-ai-mark" alt="" src="'+esc(ttDfModel.logos[k])+'">':'')+esc(ttDfModel.names[k]||n||k)+(color?'<i style="background:'+color+'"></i>':'')+'<svg width="17" height="17" viewBox="0 0 20 20"><path d="M4 10l4 4 8-9" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>').join('');
  d.body.append(box);const buttons=[...box.querySelectorAll('button')];
  function close(){abort.abort();box.remove();trigger.setAttribute('aria-expanded','false');dismiss=null;}
  dismiss=close;
  function sync(){buttons.forEach(b=>{const on=ids.includes(b.dataset.key);b.setAttribute('aria-checked',on);b.disabled=on?ids.length===1:ids.length>=max;});box.querySelector('small').textContent='AI models · '+ids.length+' / '+Math.min(max,rows.length);}
  function place(){const r=trigger.getBoundingClientRect();box.style.left=Math.max(8,Math.min(innerWidth-box.offsetWidth-8,r.right-box.offsetWidth))+'px';box.style.top=Math.max(8,Math.min(innerHeight-box.offsetHeight-8,r.bottom+box.offsetHeight+14>innerHeight?r.top-box.offsetHeight-6:r.bottom+6))+'px';}
  buttons.forEach(b=>b.onclick=()=>{if(!trigger.isConnected||window.ttWS?.cur()?.id!==ws)return close();const k=b.dataset.key;ids=ids.includes(k)?ids.filter(v=>v!==k):ids.concat(k);sync();apply(ids);});
  sync();place();box.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  d.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close();}, {...opts,capture:true});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close();trigger.focus();}}, {...opts,capture:true});
  box.addEventListener('focusout',e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close();},opts);
  window.addEventListener('resize',place,opts);window.addEventListener('scroll',e=>{if(!box.contains(e.target))close();},{...opts,capture:true});
 }
 window.uwCitations={shown,bind,menu};
})();