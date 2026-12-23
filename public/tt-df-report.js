(function(){
// Defense › Daily report: what the whole team of agents did, mixed in one report (not agent by agent), from the
// missions on record. A plain opening summary, the day's figures, then each agent with its missions and its own short
// answer for each. Today, yesterday or the last 7 days. Exports to CSV, or to PDF through the browser's print sheet
// (vector text, A4, ready to share).
if(window.ttDfReport)return;
var d=document,C=window.ttDfCard,esc=C.h.esc,hm=C.h.hm;
function S(p,w){return '<svg viewBox="0 0 18 18" width="'+(w||18)+'" height="'+(w||18)+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var IC={doc:S('<path d="M10.75 1.75H5a1.75 1.75 0 0 0-1.75 1.75v11A1.75 1.75 0 0 0 5 16.25h8a1.75 1.75 0 0 0 1.75-1.75V5.75z"/><path d="M10.75 1.75v4h4M6.25 9.25h5.5M6.25 12.25h3.5"/>'),
  x:S('<path d="M13.25 4.75l-8.5 8.5M4.75 4.75l8.5 8.5"/>'),csv:S('<path d="M9 2.75v8.5M5.25 7.75L9 11.5l3.75-3.75M2.75 15.25h12.5"/>',16),
  pdf:S('<path d="M4.75 6.75V2.75h8.5v4M4.75 13.25h-1a1.5 1.5 0 0 1-1.5-1.5v-3.5a1.5 1.5 0 0 1 1.5-1.5h10.5a1.5 1.5 0 0 1 1.5 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5h-1M4.75 10.75h8.5v4.5h-8.5z"/>',16)};
var RANGES=[['today','Today'],['yesterday','Yesterday'],['week','Last 7 days']],STAT={done:['Delivered','ok'],waiting:['Awaiting approval','wait'],failed:['Error','bad'],live:['Working now','live']};
var wrap=null,M=null,range='today',back=null;
function dayStart(t){var x=new Date(t);x.setHours(0,0,0,0);return x.getTime();}
function bounds(){var t0=dayStart(Date.now());return range==='today'?[t0,t0+864e5]:range==='yesterday'?[t0-864e5,t0]:[t0-6*864e5,t0+864e5];}
function secs(m){return Math.max(1,Math.round((((m.status==='live'?Date.now():m.end)||m.start)-m.start)/1e3));}
function dur(s){return s<60?s+'s':s<3600?Math.floor(s/60)+'m'+(s%60?' '+(s%60)+'s':''):Math.floor(s/3600)+'h '+Math.round(s%3600/60)+'m';}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function fmtDay(t,o){return new Date(t).toLocaleDateString('en-US',o||{weekday:'long',month:'long',day:'numeric'});}
function agentOf(k){return (M.agents||[]).filter(function(a){return a.k===k;})[0]||{k:k,n:k,role:''};}
function missions(){var b=bounds();return (M.all||[]).filter(function(m){return m.status!=='scheduled'&&(m.steps||[]).length&&m.start>=b[0]&&m.start<b[1];}).sort(function(a,b2){return a.start-b2.start;});}
function title(){var b=bounds();return range==='week'?fmtDay(b[0],{month:'short',day:'numeric'})+' \u2013 '+fmtDay(b[1]-1,{month:'short',day:'numeric'}):fmtDay(b[0]);}
function facts(L){var by={},n={done:0,waiting:0,failed:0,live:0},t=0;L.forEach(function(m){(by[m.agent]=by[m.agent]||[]).push(m);n[m.status]=(n[m.status]||0)+1;t+=secs(m);});
  var proofs=L.reduce(function(s,m){return s+(m.proofs||[]).length;},0);return {by:by,n:n,t:t,proofs:proofs,agents:Object.keys(by)};}
// the opening paragraph, said like a person reporting on the day
function lead(L,F){if(!L.length)return range==='today'?'No mission has run yet today. The team starts on its own at the next scheduled run.':'No mission ran in this period.';
  var when=range==='today'?'Today':range==='yesterday'?'Yesterday':'Over the last 7 days',parts=[];
  if(F.n.done)parts.push(F.n.done+' delivered');if(F.n.waiting)parts.push(F.n.waiting+' waiting for your approval');if(F.n.failed)parts.push(F.n.failed+' stopped on an error');if(F.n.live)parts.push(F.n.live+' still running');
  var s=when+' the team ran '+plural(L.length,'mission')+' across '+plural(F.agents.length,'agent')+', in '+dur(F.t)+' of work: '+parts.join(', ')+'.';
  var last=L.filter(function(m){return m.status==='done'&&m.deliverable;}).pop();if(last)s+=' Latest delivery: '+last.deliverable.replace(/\.?$/,'.');
  if(F.proofs)s+=' '+plural(F.proofs,'proof')+' kept (pages and citations).';return s;}
function kpis(L,F){var k=[[L.length,'Missions'],[F.n.done,'Delivered'],[F.n.waiting,'Awaiting approval'],[F.n.failed,'Errors'],[L.length?dur(F.t):'0s','Duration']];
  return '<div class=tt-drp-k>'+k.map(function(x){return '<div><b class=tabular-nums>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>';}
function proofs(m){var P=(m.proofs||[]).filter(function(p){return p.url||p.label;}).slice(0,4);if(!P.length)return '';
  return '<div class=tt-drp-pf>'+P.map(function(p){var h=p.label||(function(){try{return new URL(p.url).hostname.replace(/^www\./,'');}catch(e){return p.url;}})();
    return (p.url?'<a href="'+esc(p.url)+'" target=_blank rel=noopener>':'<span>')+'<img src="/api/logo?domain='+encodeURIComponent(h)+'" alt="" loading=lazy>'+esc(h)+(p.url?'</a>':'</span>');}).join('')+'</div>';}
function body(){var L=missions(),F=facts(L);
  var h='<p class=tt-drp-lead>'+esc(lead(L,F))+'</p>'+kpis(L,F);
  var order=(M.agents||[]).map(function(a){return a.k;}).filter(function(k){return F.by[k];});
  h+=order.map(function(k){var a=agentOf(k),ms=F.by[k],t=ms.reduce(function(s,m){return s+secs(m);},0);
    return '<section class=tt-drp-a><header><span class=tt-drp-av>'+(window.ttDfIcons?ttDfIcons.svg(k):'')+'</span><div><b>'+esc(a.n)+'</b><span>'+esc(a.role||'')+'</span></div><em class=tabular-nums>'+plural(ms.length,'mission')+' \u00b7 '+dur(t)+'</em></header><ol>'+
      ms.map(function(m){var s=STAT[m.status]||STAT.done,sum=C.summary(m);
        return '<li><time class=tabular-nums>'+(range==='week'?fmtDay(m.start,{month:'short',day:'numeric'})+' ':'')+hm(m.start)+'</time><div><p class=tt-drp-mt><b>'+esc(m.title)+'</b><span class=tt-drp-st data-s='+s[1]+'>'+s[0]+'</span>'+(m.demo?'<span class=tt-drp-st data-s=demo>Demo</span>':'')+'</p>'+
          (sum?'<p class=tt-drp-sm>'+esc(sum)+'</p>':'')+'<p class=tt-drp-me>Duration '+dur(secs(m))+'</p>'+proofs(m)+'</div></li>';}).join('')+'</ol></section>';}).join('');
  return {html:h,L:L,F:F};}
function paint(){if(!wrap)return;var r=body();wrap.querySelector('[data-drp-sub]').textContent=title()+' \u00b7 whole team';wrap.querySelector('.tt-drp-b').innerHTML=r.html;
  [].forEach.call(wrap.querySelectorAll('[data-drp-r]'),function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-drp-r')===range));});
  [].forEach.call(wrap.querySelectorAll('[data-drp=csv],[data-drp=pdf]'),function(b){b.disabled=!r.L.length;});}
// ---------- exports ----------
function fileName(ext){var b=bounds();return 'usewok-daily-report-'+new Date(b[0]).toISOString().slice(0,10)+(range==='week'?'-7d':'')+'.'+ext;}
function csv(){var L=missions();if(!L.length)return;var cell=function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
  var rows=[['Date','Time','Agent','Mission','Status','Duration (s)','Summary','Deliverable','Proofs']].concat(L.map(function(m){var st=new Date(m.start);
    return [st.toISOString().slice(0,10),hm(m.start),agentOf(m.agent).n,m.title,(STAT[m.status]||STAT.done)[0],secs(m),C.summary(m),m.deliverable||'',(m.proofs||[]).map(function(p){return p.url||p.label;}).join(' ')];}));
  var blob=new Blob(['\ufeff'+rows.map(function(r){return r.map(cell).join(',');}).join('\n')],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),a=d.createElement('a');
  a.href=u;a.download=fileName('csv');d.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},1000);if(window.ttToast)ttToast('Report downloaded (CSV)');}
var PRINT='@page{size:A4;margin:16mm 14mm}*{box-sizing:border-box}body{margin:0;font:13px/1.55 Inter,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
  '.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #a594ff;padding-bottom:10px;margin-bottom:14px}.top h1{margin:0;font-size:22px;letter-spacing:-.01em}.top p{margin:2px 0 0;color:#555}.brand{font-weight:700;color:#a594ff}'+
  '.tt-drp-lead{font-size:14px;margin:0 0 14px}.tt-drp-k{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:0 0 18px}.tt-drp-k div{border:1px solid #e5e7eb;border-radius:10px;padding:8px 10px}.tt-drp-k b{display:block;font-size:18px}.tt-drp-k span{color:#666;font-size:11px}'+
  '.tt-drp-a{break-inside:avoid-page;margin:0 0 16px}.tt-drp-a header{display:flex;align-items:center;gap:10px;border-bottom:1px solid #e5e7eb;padding-bottom:6px;margin-bottom:6px}.tt-drp-av svg{width:20px;height:20px}.tt-drp-a header div{flex:1}.tt-drp-a header b{display:block}.tt-drp-a header span,.tt-drp-a header em{color:#666;font-size:11.5px;font-style:normal}'+
  'ol{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:62px 1fr;gap:10px;padding:7px 0;border-bottom:1px dashed #eee;break-inside:avoid}time{color:#666;font-size:12px}p{margin:0}.tt-drp-mt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}'+
  '.tt-drp-st{font-size:10.5px;padding:1px 7px;border-radius:999px;background:#f3f4f6;color:#444}.tt-drp-st[data-s=ok]{background:#dcfce7;color:#166534}.tt-drp-st[data-s=wait]{background:#fef3c7;color:#92400e}.tt-drp-st[data-s=bad]{background:#fee2e2;color:#991b1b}.tt-drp-st[data-s=live]{background:#ede9fe;color:#5b21b6}'+
  '.tt-drp-sm{color:#222;margin-top:2px}.tt-drp-me{color:#777;font-size:11.5px;margin-top:2px}.tt-drp-pf{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.tt-drp-pf a,.tt-drp-pf span{display:inline-flex;align-items:center;gap:4px;font-size:11px;color:#444;text-decoration:none;border:1px solid #e5e7eb;border-radius:999px;padding:1px 7px}.tt-drp-pf img{width:12px;height:12px;border-radius:3px}'+
  '.foot{margin-top:18px;color:#888;font-size:10.5px;border-top:1px solid #eee;padding-top:8px}';
function pdf(){var r=body();if(!r.L.length)return;var now=new Date();
  var doc='<!doctype html><html lang=en><head><meta charset=utf-8><title>'+esc(fileName('pdf').replace(/\.pdf$/,''))+'</title><style>'+PRINT+'</style></head><body><div class=top><div><h1>Daily report</h1><p>'+esc(title())+' \u00b7 whole team</p></div><span class=brand>UseWok</span></div>'+r.html+
    '<p class=foot>Generated '+esc(now.toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))+' from the missions on record.</p></body></html>';
  var f=d.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:-10000px;top:0;width:820px;height:1100px;border:0';d.body.appendChild(f);
  var w=f.contentWindow;w.document.open();w.document.write(doc);w.document.close();
  var go=function(){try{w.focus();w.print();}catch(e){}setTimeout(function(){f.remove();},2000);};
  var imgs=[].slice.call(w.document.images);Promise.race([Promise.all(imgs.map(function(i){return i.complete?null:new Promise(function(res){i.onload=i.onerror=res;});})),new Promise(function(res){setTimeout(res,1200);})]).then(go);}
// ---------- the window ----------
var CSS='.tt-drp{position:fixed;inset:0;z-index:2147482950;display:grid;place-items:center;padding:1.5rem}.tt-drp-bd{position:absolute;inset:0;background:rgba(10,10,12,.48);backdrop-filter:blur(2px)}'+
  '.tt-drp-w{position:relative;display:flex;flex-direction:column;width:min(780px,100%);max-height:min(880px,calc(100dvh - 3rem));background:var(--card,#fff);color:var(--foreground);border:1px solid var(--border);border-radius:18px;box-shadow:0 24px 64px -20px rgba(0,0,0,.35);overflow:hidden;animation:ttDrpIn .22s cubic-bezier(.22,1,.36,1)}'+
  '@keyframes ttDrpIn{from{opacity:0;transform:translateY(8px) scale(.99)}}.tt-drp[data-out]{opacity:0;transition:opacity .14s}'+
  '.tt-drp-h{display:flex;align-items:center;gap:12px;padding:16px 16px 12px 20px}.tt-drp-ic{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:color-mix(in oklch,#a594ff 12%,transparent);color:#a594ff;flex:none}'+
  '.tt-drp-h>div{flex:1;min-width:0}.tt-drp-h h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em}.tt-drp-h p{margin:1px 0 0;font-size:12.5px;color:var(--muted-foreground)}'+
  '.tt-drp-x{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:999px;background:transparent;color:var(--muted-foreground);cursor:pointer;flex:none}.tt-drp-x:hover{background:var(--muted);color:var(--foreground)}'+
  '.tt-drp-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 20px 12px;border-bottom:1px solid var(--border);flex-wrap:wrap}'+
  '.tt-drp-seg{display:inline-flex;padding:3px;border-radius:9px;background:var(--muted);gap:2px}.tt-drp-seg button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:500;color:var(--muted-foreground);padding:5px 10px;border-radius:7px;cursor:pointer}'+
  '.tt-drp-seg button[aria-selected=true]{background:var(--card,#fff);color:var(--foreground);box-shadow:0 1px 2px rgba(0,0,0,.08)}'+
  '.tt-drp-ex{display:flex;gap:6px}.tt-drp-ex button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 11px;border:1px solid var(--border);border-radius:8px;background:var(--card,#fff);font:inherit;font-size:12.5px;font-weight:500;color:var(--foreground);cursor:pointer}'+
  '.tt-drp-ex button:hover{border-color:color-mix(in oklch,var(--foreground) 25%,var(--border))}.tt-drp-ex button[disabled]{opacity:.45;cursor:default}.tt-drp-ex button[data-drp=pdf]{background:#a594ff;border-color:#a594ff;color:#fff}'+
  '.tt-drp-b{overflow-y:auto;overscroll-behavior:contain;padding:18px 20px 22px}.tt-drp-lead{margin:0 0 14px;font-size:14px;line-height:1.6}'+
  '.tt-drp-k{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:0 0 20px}.tt-drp-k div{border:1px solid var(--border);border-radius:12px;padding:10px 12px;min-width:0}.tt-drp-k b{display:block;font-size:18px;font-weight:600}.tt-drp-k span{font-size:11.5px;color:var(--muted-foreground)}'+
  '.tt-drp-a{margin:0 0 18px}.tt-drp-a header{display:flex;align-items:center;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--border)}.tt-drp-av{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:var(--muted);flex:none}.tt-drp-av svg{width:18px;height:18px}'+
  '.tt-drp-a header div{flex:1;min-width:0;display:flex;flex-direction:column}.tt-drp-a header b{font-size:13.5px;font-weight:600}.tt-drp-a header span{font-size:12px;color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tt-drp-a header em{font-style:normal;font-size:12px;color:var(--muted-foreground);white-space:nowrap}'+
  '.tt-drp-a ol{list-style:none;margin:0;padding:0}.tt-drp-a li{display:grid;grid-template-columns:58px minmax(0,1fr);gap:12px;padding:10px 0;border-bottom:1px solid color-mix(in oklch,var(--border) 60%,transparent)}.tt-drp-a li:last-child{border-bottom:0}'+
  '.tt-drp-a time{font-size:12px;color:var(--muted-foreground);padding-top:1px}.tt-drp-a p{margin:0}.tt-drp-mt{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.tt-drp-mt b{font-size:13.5px;font-weight:600}'+
  '.tt-drp-st{font-size:11px;font-weight:500;padding:1px 8px;border-radius:999px;background:var(--muted);color:var(--muted-foreground)}.tt-drp-st[data-s=ok]{background:color-mix(in oklch,#16a34a 14%,transparent);color:#15803d}.tt-drp-st[data-s=wait]{background:color-mix(in oklch,#f59e0b 16%,transparent);color:#b45309}'+
  '.tt-drp-st[data-s=bad]{background:color-mix(in oklch,#e5484d 14%,transparent);color:#c62a2f}.tt-drp-st[data-s=live]{background:color-mix(in oklch,#a594ff 14%,transparent);color:#6d4aff}'+
  '.tt-drp-sm{margin-top:3px!important;font-size:13px;line-height:1.55;color:var(--foreground)}.tt-drp-me{margin-top:3px!important;font-size:12px;color:var(--muted-foreground)}'+
  '.tt-drp-pf{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.tt-drp-pf a,.tt-drp-pf span{display:inline-flex;align-items:center;gap:5px;height:22px;padding:0 8px;border:1px solid var(--border);border-radius:999px;font-size:11.5px;color:var(--foreground);text-decoration:none}.tt-drp-pf a:hover{background:var(--muted)}.tt-drp-pf img{width:12px;height:12px;border-radius:3px}'+
  '@media (max-width:640px){.tt-drp{padding:0}.tt-drp-w{max-height:100dvh;height:100dvh;border-radius:0}.tt-drp-k{grid-template-columns:repeat(3,minmax(0,1fr))}}';
function open(model){M=model||{all:[],agents:[]};back=d.activeElement;if(wrap)close(true);
  if(!d.getElementById('tt-drp-css')){var s=d.createElement('style');s.id='tt-drp-css';s.textContent=CSS;d.head.appendChild(s);}
  wrap=d.createElement('div');wrap.className='tt-drp';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');wrap.setAttribute('aria-labelledby','tt-drp-t');
  wrap.innerHTML='<div class=tt-drp-bd data-drp=close></div><section class=tt-drp-w><header class=tt-drp-h><span class=tt-drp-ic>'+IC.doc+'</span><div><h2 id=tt-drp-t>Daily report</h2><p data-drp-sub></p></div>'+
    '<button type=button class=tt-drp-x data-drp=close aria-label="Close">'+IC.x+'</button></header><div class=tt-drp-bar><div class=tt-drp-seg role=tablist aria-label="Period">'+
    RANGES.map(function(r){return '<button type=button role=tab data-drp-r="'+r[0]+'">'+r[1]+'</button>';}).join('')+'</div><div class=tt-drp-ex><button type=button data-drp=csv>'+IC.csv+'CSV</button><button type=button data-drp=pdf>'+IC.pdf+'PDF</button></div></div><div class=tt-drp-b></div></section>';
  d.body.appendChild(wrap);paint();
  wrap.addEventListener('click',function(e){var b=e.target.closest('[data-drp],[data-drp-r]');if(!b)return;
    if(b.hasAttribute('data-drp-r')){range=b.getAttribute('data-drp-r');paint();return;}
    var k=b.getAttribute('data-drp');if(k==='close')close();else if(k==='csv')csv();else if(k==='pdf')pdf();});
  var x=wrap.querySelector('.tt-drp-x');if(x)x.focus({preventScroll:true});}
function close(silent){if(!wrap)return;var w=wrap;wrap=null;w.setAttribute('data-out','');setTimeout(function(){w.remove();},150);if(!silent&&back&&back.focus)try{back.focus({preventScroll:true});}catch(e){}}
d.addEventListener('keydown',function(e){if(wrap&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}},true);
window.ttDfReport={open:open,close:close};
})();
