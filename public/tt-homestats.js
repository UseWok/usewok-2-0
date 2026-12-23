(function(){
// Home: AI visibility overview under the cards — 30-day KPIs, mentions curve, today's hourly bars, competitor table.
var d=document,rail=d.querySelector('#tt-view-home [data-testid="workspace home card rail"]');if(!rail)return;
var anchor=rail.parentNode;
var css='.tt-hs-assist{display:grid;align-items:center;grid-template-columns:minmax(96px,1fr) 4fr auto 54px;gap:16px;font-size:13px}.tt-hs-assist strong,.tt-hs-assist b{font-weight:500}.tt-hs-assist b{text-align:right}.tt-hs-assist span{color:var(--muted-foreground)}.tt-hs-track{height:8px;background:var(--muted);border-radius:8px;overflow:hidden}.tt-hs-track i{display:block;height:100%;border-radius:inherit}@media(max-width:540px){.tt-hs-assist{grid-template-columns:1fr auto auto;gap:8px}.tt-hs-track{grid-column:1/-1;grid-row:2}}'+
'.tt-hs{--hs-rose:oklch(72% .15 293);--hs-amber:oklch(82% .09 293);display:flex;flex-direction:column;gap:32px;width:100%;padding-bottom:56px;font-variant-numeric:tabular-nums}'+
'.tt-hs-sec{display:flex;flex-direction:column;gap:12px;animation:ttHsIn .45s cubic-bezier(.2,0,0,1) both;animation-delay:calc(var(--i,0)*80ms)}'+
'.tt-hs-h{margin:0;font-size:var(--ds-text-md);font-weight:500;color:var(--muted-foreground)}'+
'.tt-hs-card{background:var(--card);border:1px solid var(--border);border-radius:var(--card-radius);overflow:hidden}'+
'.tt-hs-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1px;background:var(--border);margin:0}'+
'.tt-hs-kpi{display:flex;flex-direction:column;gap:4px;min-width:0;padding:14px 20px;background:var(--card);transition:background-color .15s ease}'+
'.tt-hs-kpi:hover{background:color-mix(in oklch,var(--card),var(--foreground) 3%)}'+
'.tt-hs-kpi dt{font-size:var(--ds-text-sm);color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.tt-hs-kpi dd{margin:0}.tt-hs-v{font-size:var(--ds-text-lg);font-weight:600;letter-spacing:-.02em;color:var(--foreground)}'+
'.tt-hs-dl{font-size:var(--ds-text-sm);color:var(--muted-foreground)}.tt-hs-up{color:var(--success)}.tt-hs-dn{color:var(--destructive)}'+
'.tt-hs-box{display:flex;flex-direction:column;gap:24px;padding:24px}.tt-hs-card>.tt-hs-box+.tt-hs-box,.tt-hs-kpis+.tt-hs-box{border-top:1px solid var(--border)}'+
'.tt-hs-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px}'+
'.tt-hs-t{margin:0 0 4px;font-size:var(--ds-text-md);font-weight:500;color:var(--muted-foreground)}'+
'.tt-hs-big{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin:0}.tt-hs-big b{font-size:var(--ds-text-4xl);font-weight:600;letter-spacing:-.025em;line-height:1.1;color:var(--foreground)}'+
'.tt-hs-big span{font-size:var(--ds-text-md);font-weight:500}'+
'.tt-hs-lg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0;padding:0;list-style:none;font-size:var(--ds-text-sm);color:var(--muted-foreground)}'+
'.tt-hs-lg li{display:flex;align-items:center;gap:8px}.tt-hs-lg i{display:inline-block;flex:none}.tt-hs-lg em{font-style:normal;font-weight:500;color:var(--foreground)}'+
'.tt-hs-grid{display:grid;grid-template-columns:auto 1fr;column-gap:12px;font-size:11px;color:var(--muted-foreground)}'+
'.tt-hs-y{position:relative}.tt-hs-y span{position:absolute;right:0;transform:translateY(-50%);line-height:1}.tt-hs-y .tt-hs-inv{position:static;visibility:hidden;transform:none}'+
'.tt-hs-plot{position:relative;height:256px;touch-action:pan-y;cursor:crosshair}.tt-hs-plot>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}'+
'.tt-hs-gl{position:absolute;left:0;right:0;border-top:1px dashed var(--border);pointer-events:none}'+
'.tt-hs-x{position:relative;grid-column:2;height:14px;margin-top:12px}.tt-hs-x span{position:absolute;top:0;line-height:1;white-space:nowrap}'+
'.tt-hs-rv{animation:ttHsClip .7s cubic-bezier(.2,0,0,1) .1s both}'+
'.tt-hs-cur{position:absolute;top:0;bottom:0;width:0;border-left:1px solid color-mix(in oklch,var(--foreground) 22%,transparent);opacity:0;pointer-events:none;transition:opacity .12s ease}'+
'.tt-hs-dot{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--background);border:1.5px solid var(--foreground);opacity:0;pointer-events:none;transition:opacity .12s ease}'+
'.tt-hs-tip{position:absolute;top:0;z-index:2;min-width:132px;padding:6px 9px;border-radius:6px;background:#1f1f22;color:#fafafa;--muted-foreground:#a1a1aa;box-shadow:inset 0 0 0 1px #ffffff1f;font-size:var(--ds-text-sm);line-height:1.35;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s ease}'+
'.tt-hs-tip b{display:block;margin-bottom:4px;font-weight:500;color:var(--muted-foreground)}.tt-hs-tip div{display:flex;justify-content:space-between;gap:14px}.tt-hs-tip em{font-style:normal;font-weight:600}'+
'.tt-hs-plot[data-on] .tt-hs-cur,.tt-hs-plot[data-on] .tt-hs-dot,.tt-hs-plot[data-on] .tt-hs-tip{opacity:1}'+
'.tt-hs-bar{transform-box:fill-box;transform-origin:bottom;animation:ttHsBar .5s cubic-bezier(.2,0,0,1) both;animation-delay:calc(var(--b)*14ms);transition:opacity .12s ease}'+
'.tt-hs-plot[data-on] .tt-hs-col:not([data-hl]) .tt-hs-bar{opacity:.45}'+
// competitor table, banded rows
'.tt-hs-tw{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin}'+
'.tt-hs-tb{width:100%;min-width:720px;border-collapse:collapse;font-size:var(--ds-text-base)}@media(min-width:800px) and (max-width:1000px){.tt-hs .tt-hs-tb{min-width:0;font-size:12px}.tt-hs .tt-hs-tb :is(th,td){padding-inline:8px}.tt-hs .tt-hs-trk{display:none}}'+
'.tt-hs-tb th{height:40px;padding:0 16px;text-align:right;font-size:var(--ds-text-sm);font-weight:500;color:var(--muted-foreground);white-space:nowrap;border-bottom:1px solid var(--border)}'+
'.tt-hs-tb td{height:56px;padding:0 16px;text-align:right;color:var(--foreground);white-space:nowrap}'+
'.tt-hs-tb th:first-child,.tt-hs-tb td:first-child{text-align:left;padding-left:20px}.tt-hs-tb th:last-child,.tt-hs-tb td:last-child{padding-right:20px}'+
'.tt-hs-tb tbody tr{transition:background-color .15s ease}.tt-hs-tb tbody tr:nth-child(even){background:color-mix(in oklch,var(--card),var(--foreground) 2.5%)}'+
'.tt-hs-tb tbody tr:hover{background:color-mix(in oklch,var(--card),var(--foreground) 5%)}.tt-hs-tb tbody tr+tr td{border-top:1px solid color-mix(in oklch,var(--border) 60%,transparent)}'+
'.tt-hs-br{display:flex;align-items:center;gap:10px;font-weight:500}.tt-hs-lo{flex:none;width:24px;height:24px;border-radius:7px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 12%,transparent)}'+
'.tt-hs-lo img{display:block;width:100%;height:100%;object-fit:cover}.tt-hs-you{padding:1px 7px;border-radius:999px;font-size:11px;font-weight:500;color:var(--brand-ink,var(--brand));background:color-mix(in oklch,var(--brand) 16%,transparent)}'+
'.tt-hs-sov{display:inline-flex;align-items:center;gap:10px;justify-content:flex-end}.tt-hs-trk{width:96px;height:6px;border-radius:999px;background:var(--muted);overflow:hidden}'+
'.tt-hs-trk i{display:block;height:100%;border-radius:inherit;background:color-mix(in oklch,var(--foreground) 70%,transparent);transform-origin:left;animation:ttHsGrow .6s cubic-bezier(.2,0,0,1) .2s both}.tt-hs-me .tt-hs-trk i{background:var(--brand)}'+
'.tt-hs-sn{display:inline-flex;align-items:center;gap:6px}.tt-hs-sn i{width:6px;height:6px;border-radius:50%;background:currentColor}'+
'.tt-hs-sp{display:inline-block;vertical-align:middle;width:96px;height:28px;overflow:visible}'+
'@keyframes ttHsIn{from{opacity:0;transform:translateY(6px)}}@keyframes ttHsClip{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@keyframes ttHsBar{from{transform:scaleY(0)}}@keyframes ttHsGrow{from{transform:scaleX(0)}}'+
'@media (max-width:1023px){.tt-hs-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}'+
'@media (max-width:639px){.tt-hs-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.tt-hs-kpi{padding:12px 16px}.tt-hs-box{padding:20px 16px}.tt-hs-plot{height:208px}.tt-hs-x .tt-hs-alt{display:none}.tt-hs-big b{font-size:var(--ds-text-2xl)}}'+
'@media (prefers-reduced-motion:reduce){.tt-hs *,.tt-hs-sec{animation:none!important;stroke-dashoffset:0!important;opacity:1}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);

function n(v){return v.toLocaleString('en-US');}
function k(v){return v>=1e3?(v/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(v);}


function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function real(v){return typeof v==='number'&&isFinite(v);}
function show(v){return real(v)?n(v):'—';}
var wrap=d.createElement('div');wrap.className='tt-hs';wrap.setAttribute('data-testid','workspace home stats');
anchor.parentNode.insertBefore(wrap,anchor.nextSibling);
function inspect(e){if(e.defaultPrevented)return;var target=e.target.closest?.('[data-df-preview],[data-df-flow]');if(!target||e.type==='keydown'&&!['Enter',' '].includes(e.key))return;e.preventDefault();var a=window.ttHomeActivity;if(!a||a.id!==window.ttWS?.cur()?.id)return;if(target.dataset.dfPreview)return window.ttST?.openContent?.(target.dataset.dfPreview);var m=a.model.all.find(function(m){return m.id===target.dataset.dfFlow;});if(m)window.ttDfFlow?.open(null,a.model.agents.find(function(x){return x.k===m.agent;}),m,{model:a.model});}
wrap.addEventListener('click',inspect);wrap.addEventListener('keydown',inspect);
function render(payload){
// ---------- data ----------
var data=payload&&payload.status!=='empty'?payload:{},activity=window.ttHomeActivity,workspace=window.ttWS&&ttWS.cur();
var defs=[['AI mentions','mentions'],['Share of voice','shareOfVoice'],['Cited URLs','citations'],['Avg. position','avgPosition'],['Positive sentiment','sentiment'],['Lost prompts','lostPrompts']];
var KPI=defs.map(function(def,i){var metric=data.kpis&&data.kpis[def[1]],ok=metric&&metric.available===true&&real(metric.value),pct=i===1||i===4,value=ok?(i===0?k(metric.value):n(metric.value))+(pct?'%':''):'—',change='—',up=null;
 if(ok&&real(metric.previous)){var delta=metric.value-metric.previous,amount=delta;
 if(i===0||i===2){amount=metric.previous!==0?delta/Math.abs(metric.previous)*100:null;}
 if(amount!==null){amount=Math.round(amount*10)/10;change=(amount>0?'+':amount<0?'−':'')+n(Math.abs(amount))+((pct||i===0||i===2)?'%':'');}
 up=(i===3||i===5)?delta<=0:delta>=0;}
 return [def[0],value,change,up,esc(metric&&metric.hint||'No data yet')];});

var kp=KPI.map(function(r){return '<div class="tt-hs-kpi"><dt>'+r[0]+'</dt><dd class="tt-hs-v">'+r[1]+'</dd><dd class="tt-hs-dl '+(r[3]===null?'':r[3]?'tt-hs-up':'tt-hs-dn')+'" title="'+r[4]+'">'+r[2]+'</dd></div>';}).join('');
var old=wrap.querySelector('.tt-dfx');if(old?._ro)old._ro.disconnect();
window.ttAssistantChart?.hide();window.ttHomeRanking?.close();
wrap.innerHTML='<section class="tt-hs-sec"><h2 class="tt-hs-h">Last 30 days'+(data.demo?' · Demo':'')+'</h2><div class="tt-hs-card"><dl class="tt-hs-kpis">'+kp+'</dl><div class="tt-hs-box"><h3 class="tt-hs-t">What it changed</h3><div data-impact></div></div></div></section><section class="tt-cp min-w-0" data-assistants></section><section class="min-w-0" data-ranking></section>';
var impact=wrap.querySelector('[data-impact]');impact.style.cssText='--df-b:#a594ff;--df-o:#e78468;--df-e:ease-out;width:100%;min-width:0';
if(activity&&activity.id===workspace?.id&&window.ttDfChart)ttDfChart.draw(impact,activity.model,{days:30,actionsZoom:true,home:true,audits:activity.raw.audits||[]});else impact.textContent=payload?.status==='failed'?'The last analysis failed.':payload?.status==='scanning'?'Analysis in progress…':'Waiting for activity…';
if(!payload)return;
var ex=data.explorer||{},sr=ex.ranking?.series,colors=['var(--brand)','oklch(45% .2 293)','oklch(72% .15 293)','oklch(35% .15 293)','oklch(82% .09 293)','oklch(56% .23 293)','oklch(65% .1 293)'];
var assistants=Array.from(new Set((sr?.rows||[]).map(function(r){return r[2];}).filter(Boolean))).map(function(key,i){return {idx:i,k:key,n:(ex.models||[]).find(function(m){return m.k===key;})?.n||key,color:colors[i%colors.length]};});
var host=wrap.querySelector('[data-assistants]');if(assistants.length)window.ttAssistantChart?.mount(host,ex,assistants);else host.textContent='Visibility by assistant · No completed answers yet';
window.ttHomeRanking?.render(wrap.querySelector('[data-ranking]'),ex);
}
var last=null,tick=null,inflight=null;function schedule(){clearTimeout(tick);tick=setTimeout(function(){render(last);load();schedule();},Math.floor(Date.now()/36e5+1)*36e5-Date.now()+1500);}
render(null);schedule();
var loadedWs='',activityKey='';
d.addEventListener('tt-home-activity',function(e){var a=e.detail,key=JSON.stringify([a.id,a.model.all.map(m=>[m.id,m.status,Math.floor(m.end/86400000)]),a.raw.contents.map(c=>[c.id,c.title,c.status,c.updated_date]),a.raw.publications,a.model.sources.length,a.model.sources[0]?.scanned_at]);if(key===activityKey)return;activityKey=key;
 if(loadedWs!==a.id){last=null;render(null);if(inflight)inflight.then(function(){if(loadedWs!==a.id)load();});else load();}else if(last)render(last);});
function load(){
 if(inflight)return inflight;
 var controller=new AbortController(),timer=setTimeout(function(){controller.abort();},15000);
 inflight=Promise.resolve(window.ttAuthReady).then(function(){return typeof window.ttToken==='function'?window.ttToken():null;}).then(function(token){
  if(!token||!String(token).trim()||controller.signal.aborted)throw new Error('Unavailable');
  var w=window.ttWS&&ttWS.cur&&ttWS.cur();
  loadedWs=w&&w.id;
  return fetch('/api/home-metrics'+(w&&w.id?'?ws='+encodeURIComponent(w.id):''),{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:controller.signal});
 }).then(function(response){if(!response.ok)throw new Error('Unavailable');return response.json();}).then(function(payload){if(!controller.signal.aborted&&loadedWs===(window.ttWS&&ttWS.cur()&&ttWS.cur().id)){last=payload;window.ttHomeMetrics=payload;d.dispatchEvent(new CustomEvent('tt-home-metrics',{detail:payload}));render(payload);}}).catch(function(){render(last);}).finally(function(){clearTimeout(timer);inflight=null;});
 return inflight;
}
load();
})();
