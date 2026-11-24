(function(){
// Country and dialing-code pickers for onboarding: a popover under the trigger with a search field
// and round flags, matching the reference design.
var d=document;
var C=[['gb','United Kingdom','44'],['fr','France','33'],['de','Germany','49'],['us','United States','1'],['es','Spain','34'],['it','Italy','39'],['pt','Portugal','351'],['nl','Netherlands','31'],['be','Belgium','32'],['ch','Switzerland','41'],
  ['at','Austria','43'],['ie','Ireland','353'],['lu','Luxembourg','352'],['se','Sweden','46'],['no','Norway','47'],['dk','Denmark','45'],['fi','Finland','358'],['pl','Poland','48'],['cz','Czechia','420'],['gr','Greece','30'],
  ['ro','Romania','40'],['hu','Hungary','36'],['ca','Canada','1'],['mx','Mexico','52'],['br','Brazil','55'],['ar','Argentina','54'],['cl','Chile','56'],['co','Colombia','57'],['au','Australia','61'],['nz','New Zealand','64'],
  ['jp','Japan','81'],['kr','South Korea','82'],['cn','China','86'],['hk','Hong Kong','852'],['sg','Singapore','65'],['in','India','91'],['ae','United Arab Emirates','971'],['sa','Saudi Arabia','966'],['il','Israel','972'],['tr','Turkey','90'],
  ['ma','Morocco','212'],['dz','Algeria','213'],['tn','Tunisia','216'],['eg','Egypt','20'],['za','South Africa','27'],['ng','Nigeria','234']];
function flag(c){return 'https://hatscripts.github.io/circle-flags/flags/'+c+'.svg';}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var css='.tt-cp{position:fixed;z-index:2147483000;box-sizing:border-box;display:flex;flex-direction:column;max-height:min(360px,calc(100dvh - 24px));border-radius:12px;background:var(--popover,#2a2a2d);color:var(--popover-foreground,inherit);'+
'box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 12%,transparent),0 16px 40px -12px rgba(0,0,0,.45);transform-origin:top center;animation:ttCpIn .14s cubic-bezier(.22,1,.36,1)}'+
'.tt-cp[data-out]{animation:ttCpOut .1s ease-in forwards}'+
'@keyframes ttCpIn{from{opacity:0;transform:translateY(-4px) scale(.98)}}@keyframes ttCpOut{to{opacity:0;transform:translateY(-4px) scale(.98)}}'+
'.tt-cp__s{padding:8px;border-bottom:1px solid color-mix(in oklch,var(--foreground) 10%,transparent)}'+
'.tt-cp__s input{box-sizing:border-box;width:100%;height:34px;padding:0 11px;border-radius:9px;border:1px solid color-mix(in oklch,var(--foreground) 14%,transparent);background:transparent;color:inherit;font:inherit;font-size:14px;outline:0;transition:border-color .12s,box-shadow .12s}'+
'.tt-cp__s input::placeholder{color:var(--muted-foreground)}'+
'.tt-cp__s input:focus{border-color:#4f9bf7;box-shadow:0 0 0 1px #4f9bf7}'+
'.tt-cp__l{overflow-y:auto;padding:8px 4px 4px;overscroll-behavior:contain;scrollbar-width:thin}'+
'.tt-cp__o{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;height:34px;padding:0 8px;border-radius:8px;font-size:14px;cursor:pointer;color:var(--foreground)}'+
'.tt-cp__o img{width:18px;height:18px;border-radius:50%;flex:none;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 10%,transparent)}'+
'.tt-cp__o span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tt-cp__o em{font-style:normal;color:var(--muted-foreground);font-variant-numeric:tabular-nums}'+
'.tt-cp__o:hover,.tt-cp__o[data-hl]{background:color-mix(in oklch,var(--foreground) 6%,transparent)}'+
'.tt-cp__o[aria-selected=true]{font-weight:500}'+
'.tt-cp__e{padding:14px 8px;text-align:center;font-size:13px;color:var(--muted-foreground)}'+
'[data-tt-flag] img{width:100%;height:100%;display:block}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
var pop=null,cur=null;
function close(){if(!pop)return;var p=pop;pop=null;if(cur)cur.trig.setAttribute('aria-expanded','false');cur=null;p.setAttribute('data-out','');setTimeout(function(){p.remove();},100);}
function open(trig,sel,onPick,dial){if(pop){var same=cur&&cur.trig===trig;close();if(same)return;}
  var r=(trig.closest('[data-slot=input-wrapper]')||trig).getBoundingClientRect();
  pop=d.createElement('div');pop.className='tt-cp';pop.setAttribute('role','dialog');
  pop.innerHTML='<div class=tt-cp__s><input type=text placeholder="Search countries" aria-label="Search countries" autocomplete=off spellcheck=false></div><div class=tt-cp__l role=listbox></div>';
  var w=Math.max(r.width,260),left=Math.min(r.left,innerWidth-w-12);pop.style.left=Math.max(12,left)+'px';pop.style.width=w+'px';
  var below=innerHeight-r.bottom;if(below<240&&r.top>below){pop.style.bottom=(innerHeight-r.top+6)+'px';}else pop.style.top=(r.bottom+6)+'px';
  d.body.appendChild(pop);cur={trig:trig};trig.setAttribute('aria-expanded','true');
  var inp=pop.querySelector('input'),list=pop.querySelector('.tt-cp__l'),hl=0,rows=[];
  function draw(){var v=inp.value.trim().toLowerCase().replace(/^\+/,'');rows=C.filter(function(c){return !v||c[1].toLowerCase().indexOf(v)>-1||c[2].indexOf(v)===0;});hl=0;
    list.innerHTML=rows.length?rows.map(function(c,i){return '<button type=button class=tt-cp__o role=option data-i='+i+' aria-selected='+(c[0]===sel)+'><img alt="" src="'+flag(c[0])+'"><span>'+esc(c[1])+'</span>'+(dial?'<em>+'+c[2]+'</em>':'')+'</button>';}).join(''):'<div class=tt-cp__e>No country found</div>';mark();}
  function mark(){[].forEach.call(list.children,function(b,i){b.toggleAttribute('data-hl',i===hl&&!!inp.value);});}
  inp.addEventListener('input',draw);
  inp.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hl=Math.max(0,Math.min(rows.length-1,hl+(e.key==='ArrowDown'?1:-1)));inp.value=inp.value||' ';mark();var b=list.children[hl];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'});}
    else if(e.key==='Enter'){e.preventDefault();if(rows[hl]){onPick(rows[hl]);close();trig.focus();}}else if(e.key==='Escape'){e.preventDefault();close();trig.focus();}});
  list.addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(!b)return;onPick(rows[+b.getAttribute('data-i')]);close();trig.focus();});
  draw();var s=list.querySelector('[aria-selected=true]');if(s)s.scrollIntoView({block:'nearest'});setTimeout(function(){inp.focus();},10);}
d.addEventListener('pointerdown',function(e){if(pop&&!pop.contains(e.target)&&!(cur&&cur.trig.contains(e.target)))close();},true);
addEventListener('resize',close);addEventListener('scroll',function(e){if(pop&&!pop.contains(e.target))close();},true);
window.ttCountry={list:C,flag:flag,open:open,close:close,find:function(c){return C.filter(function(x){return x[0]===c;})[0]||C[0];}};
})();
