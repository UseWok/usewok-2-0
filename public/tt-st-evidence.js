(function(){
const ST=window.ttST,h=ST.h,esc=s=>h.esc(String(s??''));
function panel(title,subtitle,body){const el=document.createElement('section');el.className='uw-evidence';el.innerHTML=`<h3>${esc(title)}</h3><div class="uw-inside"><p>${esc(subtitle)}</p>${body}</div>`;return el;}
function bars(items){const max=Math.max(1,...items.map(x=>x[1]));return items.map(([label,n])=>`<div class="uw-rank"><span>${esc(label)}</span><b>${n}</b><div><i style="width:${100*n/max}%"></i></div></div>`).join('');}
function why(c,D){
 const prompts=[...new Set((D.promptsOf[c.id]||[]).map(x=>x.prompt).filter(Boolean))],mine=D.citesOf[c.id]||[],others=(D.sources||[]).filter(x=>!x.is_own&&prompts.includes(x.prompt));
 const rows=prompts.map(p=>({p,own:mine.filter(x=>x.prompt===p),external:others.filter(x=>x.prompt===p)}));
 const reached=rows.filter(r=>r.own.length).length;
 const topic=(c.keywords||[]).filter(Boolean);
 const intro=panel('Why this content',c.slice?'Target audience: '+c.slice:'Search intent',`<div class="uw-brief">${prompts.length?`This ${c.kind==='post'?'post':'article'} targets ${prompts.length===1?'one buyer question':prompts.length+' buyer questions'}.`:'No buyer questions have been linked yet.'} ${Number.isFinite(c.presence_before)?`Before publication, your brand appeared in <strong>${c.presence_before}%</strong> of tracked prompts.`:''}</div><div class="uw-terms">${topic.map(k=>`<span>${esc(k)}</span>`).join('')}</div>`);
 if(!rows.length)return [intro];
 const engines=[...new Set([...mine,...others].filter(x=>prompts.includes(x.prompt)).map(x=>x.engine).filter(Boolean))];
 const map=rows.map(({p,own,external})=>`<div class="uw-intent"><strong>${esc(p)}</strong><div class="uw-terms">${engines.map(e=>{const a=own.filter(x=>x.engine===e).length,b=external.filter(x=>x.engine===e).length;if(!a&&!b)return '';const logo=h.engineLogo(e);return `<span class="${a?'uw-win':'uw-gap'}">${logo?`<img src="${esc(logo)}" alt="">`:''}${esc(h.engineName(e))} · ${a?`${a} for this page`:`${b} external`}</span>`;}).join('')}${!own.length&&!external.length?'No citations recorded yet':''}</div></div>`).join('');
 const out=[intro,panel(`Cited for ${reached} of ${rows.length} questions`,'Solid violet: this page is cited. Light violet: only external sites are cited for that question.',`<div class="uw-rail">${rows.map(r=>`<i class="${r.own.length?'uw-win':r.external.length?'uw-gap':''}"></i>`).join('')}</div>${map}`)];
 const domains=new Map();for(const x of others)if(x.domain)domains.set(x.domain,(domains.get(x.domain)||0)+1);
 if(domains.size)out.push(panel('Competing sources','External citations across the same buyer questions',bars([...domains].sort((a,b)=>b[1]-a[1]).slice(0,8))));
 return out;
}
function extra(tab,c,D){
 const cites=D.citesOf[c.id]||[];
 if(tab==='details')return [ST.mailLayout.charts(c,D)].filter(Boolean);
 if(tab==='performance'){
  const weeks=new Map();for(const s of cites){const t=Date.parse(s.scanned_at);if(!Number.isFinite(t)||!s.engine)continue;if(!weeks.has(s.engine))weeks.set(s.engine,new Set());weeks.get(s.engine).add(Math.floor((t+259200000)/604800000));}
  const ranked=[...weeks].map(([e,w])=>[h.engineName(e),w.size]).sort((a,b)=>b[1]-a[1]);
  return ranked.length?[panel('Citation persistence','Distinct weeks each assistant cited this page. Repeat citations in one week count once.',bars(ranked))]:[];
 }
 if(tab==='more'&&ST.viz){const points=D.contents.map(x=>({x:D.citesOf[x.id]?.length||0,y:Number.isFinite(x.presence_after)?x.presence_after:x.presence_series?.findLast(Number.isFinite),label:x.title,id:x.id,me:x.id===c.id})).filter(p=>Number.isFinite(p.y));
  if(points.length<2)return [];const box=document.createElement('div');box.className='tt-fx';box.innerHTML=ST.viz.card({k:'Workspace',t:'Citations vs. prompt presence',body:ST.viz.scatter(points,{label:'Citation count and prompt presence'}),foot:'Only measured content is shown. Select a point to open it.'});return [box];}
 if(tab==='text'){const text=ST.doc.cached(c.id);if(!text)return [];const words=ST.doc.plain(text).match(/[\p{L}\p{N}]+/gu)||[];const keys=[...new Set(c.keywords||[])].filter(k=>k.trim());const plain=ST.doc.plain(text).toLowerCase();return [panel(`${words.length} words · ${Math.max(1,Math.ceil(words.length/220))} min read`,keys.length?'Exact keyword occurrences in the body':'Estimated reading time at 220 words per minute',bars(keys.map(k=>[k,plain.split(k.trim().toLowerCase()).length-1])))];}
 if(tab==='folders'){const folders=(D.folders||[]).filter(f=>!f.archived&&f.name),linked=folders.filter(f=>f.content_ids?.includes(c.id));const candidates=linked.length?linked:folders;const ranks=candidates.map(f=>[f.name,D.contents.filter(x=>f.content_ids?.includes(x.id)).length]).sort((a,b)=>b[1]-a[1]);return ranks.length?[panel(linked.length?'Saved alongside':'Available folders','Number of manually saved items per folder',bars(ranks.slice(0,8)))]:[];}
 return [];
}
ST.evidence={why,extra};
})();