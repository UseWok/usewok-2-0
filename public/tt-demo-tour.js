// A read-only tour on the current workspace, using the landing cursor artwork.
(function(){
 const d=document,reduce=matchMedia('(prefers-reduced-motion: reduce)'),q=(s)=>d.querySelector(s);
 const cursor='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4.5 2.8v16.4c0 .5.6.8 1 .4l3.7-3.5 2.6 5.6c.2.4.6.5 1 .4l1.8-.8c.4-.2.5-.6.4-1l-2.6-5.5h5.1c.5 0 .8-.6.4-1L5.5 2.4c-.4-.4-1-.1-1 .4z" fill="#0f0f10" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
 const css='.uw-tour{position:fixed;inset:0;z-index:2147483000;pointer-events:none}.uw-tour-person{position:absolute;top:0;left:0;will-change:transform}.uw-tour-person svg{display:block;filter:drop-shadow(0 2px 3px rgba(15,15,16,.25))}.uw-tour-person span{position:absolute;left:13px;top:16px;white-space:nowrap;padding:3px 8px;border-radius:999px;background:#0f0f10;color:#fff;font-size:11px;font-weight:500;box-shadow:0 6px 14px -6px rgba(15,15,16,.5)}.uw-tour-cue{position:absolute;left:50%;bottom:max(30px,calc(env(safe-area-inset-bottom) + 18px));translate:-50%;width:min(390px,calc(100% - 32px));box-sizing:border-box;padding:14px 18px;border:1px solid var(--border);border-radius:16px;background:var(--card);color:var(--foreground);box-shadow:0 14px 48px #0002}.uw-tour-cue small{display:block;margin-bottom:5px;font-size:10px;font-weight:650;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-foreground)}.uw-tour-cue strong{display:block;font-size:14px;font-weight:550}';
 const shortcut=e=>(e.code==='KeyJ'||e.key?.toLowerCase()==='j')&&(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey;
 const nav=k=>q('[data-testid="workspace nav '+k+'"]');
 let active;
 function stop(){if(active){active.controller.abort();active.node.remove();active=null;}window.ttExCompChart?.hide();window.ttAssistantChart?.hide();}
 function wait(ms,signal){return new Promise(resolve=>{if(signal.aborted)return resolve();const end=()=>{clearTimeout(t);signal.removeEventListener('abort',end);resolve();};const t=setTimeout(end,ms);signal.addEventListener('abort',end,{once:true});});}
 async function start(){
  if(active||d.documentElement.hasAttribute('data-tt-loading')||!nav('explorer')||!nav('strategist'))return;
  const squad=window.ttDfModel?.agents.filter(a=>a.sq),workspace=window.ttWS?.cur()?.id;
  if(!workspace||squad?.length!==4)return;
  const controller=new AbortController(),signal=controller.signal,back=window.ttState?.view;
  const node=d.createElement('div');node.className='uw-tour';node.innerHTML='<style>'+css+'</style><div class="uw-tour-cue" role="status"><small></small><strong></strong></div>';d.body.append(node);active={node,controller};
  const valid=()=>!signal.aborted&&window.ttWS?.cur()?.id===workspace;
  const cue=(n,text)=>{node.querySelector('small').textContent='AI Daily Squad  /  0'+n;const title=node.querySelector('strong');title.textContent=text;if(!reduce.matches)title.animate([{opacity:0,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:340,fill:'both'});};
  const actors=squad.map((a,i)=>{const actor=d.createElement('div');actor.className='uw-tour-person';actor.setAttribute('aria-hidden','true');actor.innerHTML=cursor+'<span></span>';actor.lastChild.textContent=a.n;node.append(actor);actor.style.opacity='0';return {actor,x:innerWidth*.5+(i-1.5)*54,y:innerHeight*.48+i*19};});
  const move=(i,x,y,delay=0)=>{if(!valid())return Promise.resolve();const a=actors[i],dst='translate('+x+'px,'+y+'px)',from='translate('+a.x+'px,'+a.y+'px)';a.x=x;a.y=y;if(reduce.matches){a.actor.style.transform=dst;a.actor.style.opacity='1';return Promise.resolve();}const anim=a.actor.animate([{transform:from,opacity:Number(a.actor.style.opacity)},{offset:.26,opacity:1},{transform:dst,opacity:1}],{duration:900,delay,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});const abort=()=>anim.cancel();signal.addEventListener('abort',abort,{once:true});return anim.finished.then(()=>{a.actor.style.transform=dst;a.actor.style.opacity='1';anim.cancel();},()=>{}).finally(()=>signal.removeEventListener('abort',abort));};
  const target=async(i,el,click=false)=>{if(!el||!valid())return;el.scrollIntoView({block:'nearest',inline:'nearest'});const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;await move(i,Math.max(8,Math.min(innerWidth-105,r.left+Math.min(r.width*.55,180))),Math.max(8,Math.min(innerHeight-54,r.top+r.height*.5)));if(valid()&&click)el.click();};
  const reveal=async selector=>{for(let i=0;i<18&&valid();i++){const el=q(selector);if(el?.getBoundingClientRect().width)return el;await wait(140,signal);}return null;};
  try{
   cue(1,'Meet your AI Daily Squad');await Promise.all(actors.map((a,i)=>move(i,innerWidth*.5+(i%2?24:-112),innerHeight*.38+Math.floor(i/2)*44,i*110)));await wait(700,signal);
   if(!valid())return;cue(2,squad[0].n+' · AI visibility');await target(0,nav('explorer'),true);
   await target(0,await reveal('#tt-view-explorer [data-tt-extab="rivals"]'),true);
   const chart=await reveal('#tt-view-explorer [data-cp-plot] svg');
   if(!valid())return;
   if(chart){await target(0,chart);const hit=chart.querySelector('.tt-cp-hit');if(hit){const r=hit.getBoundingClientRect();for(const f of [.31,.57,.82]){await move(0,Math.min(innerWidth-106,r.left+r.width*f),r.top+r.height*.49);if(!valid())return;hit.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:r.left+r.width*f,clientY:r.top+r.height*.49,pointerType:'mouse'}));await wait(180,signal);}window.ttExCompChart?.hide();}}
   if(!valid())return;cue(3,squad[1].n+' · Content plan');await target(1,nav('strategist'),true);await target(1,await reveal('[data-st-tab="calendar"]'),true);
   const calendar=await reveal('[data-testid="tracker calendar live data"], #tt-st2-panel-calendar');
   if(!valid())return;cue(4,squad[2].n+' & '+squad[3].n+' · Publishing calendar');
   const chips=calendar?[...calendar.querySelectorAll('[data-st-chip]')].filter(c=>c.getBoundingClientRect().width):[];
   if(chips.length)await Promise.all([target(2,chips[0]),target(3,chips.at(-1))]);else if(calendar)await Promise.all([target(2,calendar),move(3,innerWidth*.65,innerHeight*.44,180)]);
   await wait(1150,signal);if(valid()){if(!reduce.matches){node.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'});await wait(320,signal);}if(valid()&&back&&back!=='strategist')window.ttGo?.({view:back,modal:null});}
  }finally{if(active?.controller===controller)stop();}
 }
 d.addEventListener('pointerdown',e=>{if(e.isTrusted&&active)stop();},true);
 addEventListener('keydown',e=>{if(!e.isTrusted)return;if(shortcut(e)&&!e.target?.closest?.('input,textarea,[contenteditable]')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)void start();}else if(active&&!['Meta','Control','Shift','Alt'].includes(e.key))stop();},true);
 addEventListener('pagehide',()=>{if(active)stop();});
 reduce.addEventListener('change',()=>{if(active)stop();});
 window.ttDemoTour={start,stop,running:()=>!!active};
 const rail=q('#tt-view-home [data-testid="workspace home card rail"]');
 if(rail){const b=d.createElement('button');b.type='button';b.textContent='Play guided demo';b.title='Play guided demo (⌘J / Ctrl+J)';b.setAttribute('aria-keyshortcuts','Meta+J Control+J');b.className='uw-tour-launch';b.style.cssText='display:block;margin:8px 0;padding:6px 10px;border:1px solid var(--border);border-radius:8px;color:var(--muted-foreground);font-size:12px';b.onclick=()=>void start();rail.before(b);}
})();