(function(){
// Home search palette, AI mode: no chat history. Instead, "Attach a prompt": pick an assistant, then one of
// its tracked prompts; the prompt is joined to the question like a file, next to the pictures.
var d=document,pal=d.querySelector('#tt-portal-search [data-testid="search-palette"]');if(!pal)return;
var S={view:'models',k:null,pick:null};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function k1(v){return v>=1e3?(Math.round(v/100)/10+'').replace('.0','')+'K':String(v||0);}
function data(){try{return window.ttExData?ttExData():null;}catch(e){return null;}}
var IC={doc:'<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.25 1.75H5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6.5z"/><path d="M10.25 1.75V6.5H15M6.25 10h5.5M6.25 12.75h3.5"/></svg>',
  chev:'<svg viewBox="0 0 18 18" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l5 5-5 5"/></svg>',
  back:'<svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L6 9l5 5"/></svg>',
  x:'<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>'};

var css=d.createElement('style');css.id='tt-pp-css';css.textContent=
'[data-tt-pp-g] .tt-pp-o{display:flex;align-items:center;gap:8px;width:100%;height:40px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--surface-dark-foreground,#fafafa);font:inherit;text-align:left;cursor:pointer;outline:none;transition:background-color .1s,scale .1s}'+
'[data-tt-pp-g] .tt-pp-o:hover,[data-tt-pp-g] .tt-pp-o:focus-visible{background:rgb(255 255 255/.07)}[data-tt-pp-g] .tt-pp-o:active{scale:.99}'+
'[data-tt-pp-g] .tt-pp-t{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:6px;overflow:hidden;background:#fff}'+
'[data-tt-pp-g] .tt-pp-t img{width:18px;height:18px;object-fit:contain}[data-tt-pp-g] .tt-pp-t--d{background:rgb(255 255 255/.06);color:var(--muted-foreground,#a3a3a3)}'+
'[data-tt-pp-g] .tt-pp-l{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}'+
'[data-tt-pp-g] .tt-pp-m{flex:none;display:flex;align-items:center;gap:6px;font-size:11px;color:var(--muted-foreground,#a3a3a3);font-variant-numeric:tabular-nums}'+
'[data-tt-pp-g] .tt-pp-h{display:flex;align-items:center;gap:4px;padding:0 8px;min-height:18px;font-size:11px;color:var(--muted-foreground,#a3a3a3)}'+
'[data-tt-pp-g] .tt-pp-bk{all:unset;display:inline-flex;align-items:center;gap:4px;margin-left:-4px;padding:2px 6px 2px 2px;border-radius:6px;cursor:pointer}[data-tt-pp-g] .tt-pp-bk:hover{background:rgb(255 255 255/.07);color:var(--surface-dark-foreground,#fafafa)}'+
'[data-tt-pp-g] .tt-pp-e{padding:8px;font-size:12px;color:var(--muted-foreground,#a3a3a3)}'+
'[data-tt-pp-g] .tt-pp-list{display:flex;flex-direction:column;animation:ttPpIn .2s cubic-bezier(.22,1,.36,1)}@keyframes ttPpIn{from{opacity:0;translate:0 4px}}'+
'.tt-pp-row .tt-pp-in{display:flex;gap:8px;padding:6px 4px 4px}'+
'.tt-ppchip{position:relative;display:flex;align-items:center;gap:10px;max-width:min(320px,100%);height:52px;padding:0 12px 0 8px;border:0;border-radius:12px;background:rgb(255 255 255/.06);box-shadow:inset 0 0 0 1px rgb(255 255 255/.08);color:var(--surface-dark-foreground,#fafafa);font:inherit;text-align:left;cursor:pointer;animation:tt-thumb-in .34s cubic-bezier(.22,1,.36,1)}'+
'.tt-ppchip__i{position:relative;flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:9px;background:var(--brand-solid,var(--brand));color:var(--brand-solid-foreground,#0a0a0a)}'+
'.tt-ppchip__i img{position:absolute;right:-4px;bottom:-4px;width:16px;height:16px;padding:1px;border-radius:5px;background:#fff;object-fit:contain;box-shadow:0 0 0 2px #1c1c1f}'+
'.tt-ppchip__b{display:flex;flex-direction:column;gap:1px;min-width:0}.tt-ppchip__b b{font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-ppchip__b span{font-size:11px;color:var(--muted-foreground,#a3a3a3);white-space:nowrap}'+
'.tt-ppchip__x{position:absolute;top:-6px;right:-6px;display:grid;place-items:center;width:20px;height:20px;border-radius:999px;background:#fafafa;color:#0a0a0a;opacity:0;scale:.7;transition:opacity .15s,scale .18s cubic-bezier(.22,1,.36,1)}'+
'.tt-ppchip:hover .tt-ppchip__x,.tt-ppchip:focus-visible .tt-ppchip__x{opacity:1;scale:1}@media (hover:none){.tt-ppchip__x{opacity:1;scale:1}}'+
'.tt-ppchip[data-out]{opacity:0;scale:.9;transition:opacity .2s,scale .2s}'+
// both dark palettes: a smaller placeholder and the hint line in small type
'#tt-portal-search input[aria-label="Explorer search"]::placeholder,#tt-exs input::placeholder{font-size:13px}'+
'#tt-portal-search [data-exclude-row] span,.tt-exs-hint{font-size:11px!important;line-height:16px!important}';
d.head.appendChild(css);

// the attachment row, under the pictures
var imgsRow=pal.querySelector('[data-tt-imgs]'),row=d.createElement('div');row.className='tt-collapse tt-pp-row';row.innerHTML='<div><div class=tt-pp-in></div></div>';
if(imgsRow)imgsRow.parentNode.insertBefore(row,imgsRow.nextSibling);var inner=row.querySelector('.tt-pp-in');
function chip(){var p=S.pick;inner.innerHTML='';row.toggleAttribute('data-on',!!p);if(!p)return;
  var b=d.createElement('button');b.type='button';b.className='tt-ppchip';b.setAttribute('aria-label','Remove attached prompt');
  b.innerHTML='<span class=tt-ppchip__i>'+IC.doc+'<img src="/models/'+esc(p.k)+'.png" alt=""></span><span class=tt-ppchip__b><b>'+esc(p.t)+'</b><span>Prompt · '+esc(p.m)+'</span></span><span class=tt-ppchip__x>'+IC.x+'</span>';
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();b.setAttribute('data-out','');setTimeout(function(){S.pick=null;chip();},200);});inner.appendChild(b);}

function groupHost(){var sg=pal.querySelector('[data-tt-suggest]');return sg?sg.parentNode.parentNode:null;}
function draw(){var g=pal.querySelector('[data-tt-pp-g]');if(!g)return;var D=data(),models=(D&&D.models)||[],prompts=(D&&D.prompts)||[],h;
  if(S.view==='prompts'&&S.k){var m=models.filter(function(x){return x.k===S.k;})[0]||{n:S.k},list=prompts.slice().sort(function(a,b){return (b.vol||0)-(a.vol||0);}).slice(0,40);
    h='<span class=tt-pp-h><button type=button class=tt-pp-bk data-pp-back>'+IC.back+esc(m.n)+'</button><span>· pick one prompt</span></span><div class=tt-pp-list>'+
      (list.length?list.map(function(p,i){return '<button type=button class=tt-pp-o data-pp-p="'+i+'"><span class="tt-pp-t tt-pp-t--d">'+IC.doc+'</span><span class=tt-pp-l>'+esc(p.t)+'</span><span class=tt-pp-m>'+k1(p.vol)+' asks/mo</span></button>';}).join(''):'<div class=tt-pp-e>No prompts tracked for '+esc(m.n)+' yet.</div>')+'</div>';
    g.__list=list;}
  else{h='<span class=tt-pp-h>Attach a prompt</span><div class=tt-pp-list>'+(models.length?models.map(function(m){var n=prompts.filter(function(p){return p.res&&p.res[m.k]&&p.res[m.k].v!=='n';}).length;
      return '<button type=button class=tt-pp-o data-pp-m="'+esc(m.k)+'"><span class=tt-pp-t><img src="/models/'+esc(m.k)+'.png" alt=""></span><span class=tt-pp-l>'+esc(m.n)+'</span><span class=tt-pp-m>'+n+' / '+prompts.length+' cited'+IC.chev+'</span></button>';}).join(''):'<div class=tt-pp-e>Your tracked prompts appear here once the first scan is done.</div>')+'</div>';}
  g.innerHTML=h;}
pal.addEventListener('click',function(e){var t=e.target;if(!t.closest||!t.closest('[data-tt-pp-g]'))return;e.preventDefault();e.stopPropagation();
  var input=pal.querySelector('input[aria-label="Explorer search"]'),mb=t.closest('[data-pp-m]'),pb=t.closest('[data-pp-p]');
  if(mb){S.k=mb.getAttribute('data-pp-m');S.view='prompts';draw();}
  else if(t.closest('[data-pp-back]')){S.view='models';draw();}
  else if(pb){var g=t.closest('[data-tt-pp-g]'),p=(g.__list||[])[+pb.getAttribute('data-pp-p')],D=data(),m=((D&&D.models)||[]).filter(function(x){return x.k===S.k;})[0];
    if(p){S.pick={t:p.t,k:S.k,m:m?m.n:S.k};chip();S.view='models';draw();}}
  if(input)input.focus();});

window.ttPalPrompt={
  render:function(ai){var old=pal.querySelector('[data-tt-pp-g]');if(old)old.remove();if(!ai){row.removeAttribute('data-on');return;}chip();
    var g0=groupHost();if(!g0)return;var g=d.createElement('div');g.className='flex flex-col gap-1';g.setAttribute('data-tt-pp-g','');g0.parentNode.insertBefore(g,g0);S.view='models';draw();},
  get:function(){return pal.hasAttribute('data-tt-ai')?S.pick:null;},
  clear:function(){S.pick=null;chip();}};
})();
