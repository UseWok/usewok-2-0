(function(){
// Explorer › prompt › Strengths: the weaknesses and untapped openings of this prompt on each AI assistant.
// Built from each assistant's own answer to the prompt: not cited = untapped, cited with a caveat = weakness.
if(window.ttPdEngines)return;
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var NOTE={n:['Untapped','Answers without naming you','bad'],r:['Weakness','Names you with a caveat','wait'],c:['Covered','Cites you','ok']};
window.ttPdEngines=function(D,p){if(!D||!p||!p.res||!D.models)return '';
  var L=D.models.map(function(m){return {m:m,r:p.res[m.k]||{}};}),rank={n:0,r:1,c:2};
  L.sort(function(a,b){return (rank[a.r.v]==null?3:rank[a.r.v])-(rank[b.r.v]==null?3:rank[b.r.v]);});
  var un=L.filter(function(x){return x.r.v==='n';}).length,wk=L.filter(function(x){return x.r.v==='r';}).length;
  return '<section class="tt-sg-p tt-eng" aria-label="Weaknesses by AI assistant"><div class=tt-sg-ph><div class=tt-sg-pt><h2>Weaknesses by AI assistant</h2></div>'+
    '<span class=tt-eng-s><b>'+un+'</b> untapped<i>\u00b7</i><b>'+wk+'</b> with a caveat</span></div><div class=tt-eng-g>'+L.map(function(x,i){var N=NOTE[x.r.v]||['No data','Not read yet','none'];
      return '<button type=button class=tt-eng-i style="--i:'+i+'" data-k="'+esc(x.m.k)+'" aria-label="'+esc(x.m.n+': '+N[0]+', open its answer')+'"><img src="/models/'+esc(x.m.k)+'.png" data-m="'+esc(x.m.k)+'" alt="">'+
        '<span class=tt-eng-t><b>'+esc(x.m.n)+'</b><small>'+esc(N[1])+'</small></span><span class=tt-eng-v data-t='+N[2]+'>'+N[0]+'</span></button>';}).join('')+'</div></section>';};
var st=d.createElement('style');st.textContent=
  '.tt-eng-s{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted-foreground)}.tt-eng-s b{font-weight:600;color:var(--foreground)}.tt-eng-s i{font-style:normal;opacity:.6}'+
  '.tt-eng-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:4px;padding:0 0 4px}'+
  '.tt-eng-i{all:unset;box-sizing:border-box;display:flex;min-width:0;align-items:center;gap:10px;padding:10px;border-radius:10px;cursor:pointer;transition:background-color .15s;animation:ttSgIn .35s cubic-bezier(.2,0,0,1) both;animation-delay:calc(var(--i)*40ms)}'+
  '.tt-eng-i:hover{background:color-mix(in oklch,var(--foreground) 5%,transparent)}.tt-eng-i:focus-visible{box-shadow:inset 0 0 0 2px var(--ring)}'+
  '.tt-eng-i>img{flex:none;width:20px;height:20px;object-fit:contain}'+
  '.tt-eng-t{display:flex;min-width:0;flex:1;flex-direction:column;gap:1px}.tt-eng-t b{font-size:13px;font-weight:500;color:var(--foreground)}'+
  '.tt-eng-t small{overflow:hidden;font-size:12px;color:var(--muted-foreground);white-space:nowrap;text-overflow:ellipsis}'+
  '.tt-eng-v{flex:none;height:20px;padding:0 8px;border-radius:999px;font-size:11px;font-weight:550;line-height:20px;background:color-mix(in oklch,var(--foreground) 7%,transparent);color:var(--muted-foreground)}'+
  '.tt-eng-v[data-t=bad]{background:color-mix(in oklch,#e5484d 12%,transparent);color:#dc2626}.tt-eng-v[data-t=wait]{background:#d977061a;color:#b45309}.tt-eng-v[data-t=ok]{background:#16a34a14;color:#15803d}'+
  'html.dark .tt-eng-v[data-t=bad]{color:#f87171}html.dark .tt-eng-v[data-t=wait]{color:#fbbf24}html.dark .tt-eng-v[data-t=ok]{color:#4ade80}';
d.head.appendChild(st);
})();
