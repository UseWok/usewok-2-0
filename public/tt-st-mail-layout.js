(function(){
// Structure and chart geometry from the complete Mail detail capture (email 14635667).
const ST=window.ttST;if(!ST)return;
const slot=(root,key)=>root.querySelector(`[data-slot="${key}"]`);
function mount(dialog,title){
 const body=slot(dialog,'detail-panel-body'),preview=slot(body,'detail-panel-preview'),details=slot(body,'detail-panel-details');
 const header=slot(details,'entity-header'),tabs=slot(details,'detail-panel-tabs'),close=slot(details,'dialog-close-button');
 // Email drawer capture: the stage holds one preview card (44px header with its logo, label and full-screen
 // toggle, then the scrolling page); the header keeps one primary action and the close button in line.
 const stage=document.createElement('div'),reader=document.createElement('div'),expand=document.createElement('button');
 dialog.setAttribute('data-mail-layout','');preview.setAttribute('data-sd-left','');
 stage.setAttribute('data-sd-stage','');reader.setAttribute('data-sd-frame','');stage.append(reader);
 expand.type='button';expand.dataset.sdAct='read';expand.setAttribute('aria-label','Expand preview');expand.setAttribute('aria-pressed','false');
 expand.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M3 16v5h5m13-5v5h-5"/><path d="M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5"/></svg>';
 const tools=preview.querySelector('[data-testid="drawer floating actions"]')||dialog.querySelector('[data-testid="drawer floating actions"]');
 preview.replaceChildren(tools,stage,expand);
 slot(details,'tabs-list').setAttribute('aria-label','Content tabs');
 if(header&&tabs)header.classList.add('uw-mail-heading');
 dialog.querySelector('[data-testid="drawer share button"]')?.remove();
 close.setAttribute('aria-label','Close content');
 // phones: the details sheet slides, so the close button leaves it and stays pinned to the screen corner
 const actions=close.parentNode,phone=matchMedia('(max-width:900px)'),place=()=>{const to=phone.matches?dialog:actions;if(close.parentNode!==to)to.append(close);};
 place();phone.addEventListener('change',place);
 slot(dialog,'dialog-title').textContent=title;
 return preview;
}
function charts(content,data){
 const week=604800000,stamp=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
 const presence=(Array.isArray(content.presence_series)?content.presence_series:[]).slice(-26).map(v=>Number.isFinite(v)&&v>=0&&v<=100?v:null);
 if(!presence.some(v=>v!==null)&&Number.isFinite(content.presence_after)&&content.presence_after>=0&&content.presence_after<=100)presence.push(content.presence_after);
 const counts=new Map();
 for(const cite of data.citesOf?.[content.id]||[]){const t=Date.parse(cite.scanned_at);if(!Number.isFinite(t))continue;const k=Math.floor((t+3*864e5)/week);counts.set(k,(counts.get(k)||0)+1);}
 const keys=[...counts.keys()].sort((a,b)=>a-b),last=keys.at(-1),first=Math.max(keys[0],last-25);
 const cites=keys.length?Array.from({length:last-first+1},(_,i)=>({label:stamp.format((first+i)*week-3*864e5),value:counts.get(first+i)||0})):[];
 const offset=Math.max(0,(content.presence_series?.length||0)-26);
 const series=[{label:'Prompt presence',suffix:'%',max:100,points:presence.map((value,i)=>({label:content.presence_series?.length?'Week '+(offset+i+1):'Current',value}))},{label:'Weekly AI citations',suffix:'',max:Math.max(4,Math.ceil(Math.max(0,...cites.map(p=>p.value))/4)*4),points:cites}].filter(s=>s.points.some(p=>p.value!==null));
 if(!series.length)return null;
 const card=document.createElement('section');card.className='uw-mail-charts';card.setAttribute('aria-label','Content performance');
 const head=document.createElement('h3');head.textContent='Content performance';
 const grid=document.createElement('div');grid.className='uw-pair';
 series.forEach(s=>grid.append(metric(s)));
 card.append(head,grid);return card;
}
let serial=0;
function metric({label,points,max,suffix}){
 const el=document.createElement('div'),id='uw-history-'+(++serial),line=suffix==='%',n=points.length;
 const x=i=>(i+.5)*300/n,y=v=>120-116*v/max;
 const latest=points.findLastIndex(p=>p.value!==null);
 const marks=points.map(({value:v},i)=>{
  if(v===null)return '';
  const a=x(i),b=y(v),prev=points[i-1]?.value;
  if(!line){const w=Math.min(32,240/n);return `<rect x="${a-w/2}" y="${b}" width="${w}" height="${120-b}" rx="${Math.min(4,w/2)}" fill="currentColor"/>`;}
  const dot=`<circle cx="${a}" cy="${b}" r="${i===latest?4:2}" fill="currentColor"/>`;
  if(prev==null)return dot;
  const path=`M${x(i-1)} ${y(prev)} L${a} ${b}`;
  return `<path d="${path} V120 H${x(i-1)} Z" fill="url(#${id})"/><path d="${path}" stroke="currentColor" stroke-width="2.4" fill="none"/>${dot}`;
 }).join('');
 el.className='uw-history';el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-label',label);el.setAttribute('aria-valuemin','1');el.setAttribute('aria-valuemax',String(n));
 el.innerHTML=`<div><span>${label}</span><strong></strong></div><svg viewBox="0 0 300 144" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M0 4H300 M0 33H300 M0 62H300 M0 91H300 M0 120H300" stroke="var(--mail-grid)" fill="none"/>${marks}<line y1="2" y2="120" stroke="var(--foreground)" stroke-dasharray="3 3"/></svg><small><span>${points[0].label}</span><output></output><span>${n>1?points[n-1].label:''}</span></small>`;
 const guide=el.querySelector('line'),svg=el.querySelector('svg');let current=latest;
 function show(i,active=true){current=Math.min(n-1,Math.max(0,i));const p=points[current],value=p.value===null?'N/A':Number(p.value.toFixed(2))+suffix;
  el.querySelector('strong').textContent=value;el.querySelector('output').textContent=active?p.label:'';
  el.toggleAttribute('data-inspect',active);el.setAttribute('aria-valuenow',String(current+1));el.setAttribute('aria-valuetext',p.label+': '+value);
  guide.setAttribute('x1',x(current));guide.setAttribute('x2',x(current));}
 function inspect(e){const r=svg.getBoundingClientRect();show(Math.floor(n*(e.clientX-r.left)/r.width));}
 svg.onpointerdown=svg.onpointermove=inspect;el.onpointerleave=el.onblur=()=>show(latest,false);el.onfocus=()=>show(current);
 el.onkeydown=e=>{const next={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:n-1}[e.key];if(next===undefined)return;e.preventDefault();e.stopPropagation();show(next);};
 show(latest,false);return el;
}
ST.mailLayout={mount,charts};
})();
