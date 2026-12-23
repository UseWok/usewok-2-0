(function(){
// Defense › agent profile: its activity, one square per day over the last year (a column per week, Monday on top).
// The more the agent worked that day (missions run, steps done), the darker the square; hovering a square shows that
// day's missions and actions in the app's dark card. The streak counts the days since the agent's first mission: a
// quiet day does not break it (the agent keeps watching while the subscription runs). Built only from the missions on record.
if(window.ttDfActivity)return;
var d=document,DAY=864e5,WEEKS=53,tip=null;
function key(t){var x=new Date(t);return x.getFullYear()+'-'+x.getMonth()+'-'+x.getDate();}
function counts(a){var o={};(a.missions||[]).forEach(function(m){if(m.status==='scheduled'||!m.start)return;var k=key(m.start),c=o[k]||(o[k]={m:0,s:0});c.m++;c.s+=(m.steps||[]).length;});return o;}
function first(a){var t=null;(a.missions||[]).forEach(function(m){if(m.status!=='scheduled'&&m.start&&!m.demo&&(t==null||m.start<t))t=m.start;});return t;}
function streak(a){var f=first(a);if(f==null)return 0;var t=new Date();t.setHours(0,0,0,0);var s=new Date(f);s.setHours(0,0,0,0);return Math.round((t-s)/DAY)+1;}
function level(v,mx){if(!v)return 0;return Math.min(4,Math.max(1,Math.ceil(v/mx*4)));}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function html(a){var o=counts(a),t=new Date();t.setHours(0,0,0,0);var today=t.getTime(),dow=(t.getDay()+6)%7,start=today-(dow+(WEEKS-1)*7)*DAY;
  var vals=Object.keys(o).map(function(k){return o[k].m+o[k].s;}),mx=Math.max.apply(null,vals.concat([1])),cells='',months='',lastM=-1,total=0;
  for(var w=0;w<WEEKS;w++){var col='';for(var dd=0;dd<7;dd++){var x=start+(w*7+dd)*DAY;
      if(x>today){col+='<i data-x></i>';continue;}var c=o[key(x)],v=c?c.m+c.s:0;total+=v?1:0;
      col+='<i data-l='+level(v,mx)+' data-t="'+x+'" data-m="'+(c?c.m:0)+'" data-s="'+(c?c.s:0)+'"></i>';}
    cells+='<span>'+col+'</span>';
    var m=new Date(start+w*7*DAY).getMonth();months+='<span>'+(m!==lastM?new Date(start+w*7*DAY).toLocaleDateString('en-US',{month:'short'}):'')+'</span>';lastM=m;}
  var s=streak(a);
  return '<section class=tt-dfact aria-label="Activity"><header><b>Activity</b>'+(s?'<span class=tt-dfact-s title="Keeps going as long as your subscription is active">'+FLAME+s+'-day streak</span>':'')+'<small class=tabular-nums>'+plural(total,'active day')+' this year</small></header>'+
    '<div class=tt-dfact-sc><div class=tt-dfact-g><div class=tt-dfact-m aria-hidden=true>'+months+'</div><div class=tt-dfact-c>'+cells+'</div></div></div>'+
    '<footer aria-hidden=true>Less<i data-l=0></i><i data-l=1></i><i data-l=2></i><i data-l=3></i><i data-l=4></i>More</footer></section>';}
// the flame of the Black Friday announcement, still
var FLAME='<svg class=tt-dfact-f viewBox="28.5 122 454.6 556.7" preserveAspectRatio="xMidYMax meet" aria-hidden=true focusable=false><mask id=tt-dfact-fire maskUnits=userSpaceOnUse x=-31.5 y=62 width=574.6 height=676.7>'+
  '<g fill=white transform="translate(266 645)"><g transform="translate(0 -216)"><g transform="translate(-11 60)"><ellipse cx=0 cy=0 rx=142.29 ry=142.29></ellipse></g></g></g>'+
  '<g fill=white stroke=white stroke-width=4 stroke-linejoin=round transform="translate(266 645)"><g transform="translate(0 -216)"><path d="M-158 -140C-167 -131 -208 -89 -220 -25C-223 -8 -225 10 -223 29C-215 123 -156 241 1 242C73 241 -28 116 -50 69C-72 22 -120 -16 -120 -16C-120 -16 -145 -64 -140 -138C-140 -153 -147 -151 -158 -140Z"></path></g></g>'+
  '<g fill=white stroke=white stroke-width=4 stroke-linejoin=round transform="translate(266 645)"><g transform="translate(0 -216)"><path d="M86 -62C86 -62 -62 234 0 242C63 250 156 216 198 116C219 67 210 21 197 -10C187 -35 175 -51 174 -54C171 -60 155 -72 156 -57C156 -45 142 -28 122 -28C98 -27 86 -62 86 -62Z"></path></g></g>'+
  '<g fill=white stroke=white stroke-width=4 stroke-linejoin=round transform="translate(254 419)"><g transform="translate(12 10)"><path d="M-55 -308C-66 -308 -68 -302 -61 -295C-48 -282 0 -224 -70 -157C-110 -119 -123 -82 -126 -55C-128 -29 -122 -12 -122 -12C-122 -12 66 11 66 11C66 11 68 9 71 3C74 -2 78 -9 82 -19C93 -45 104 -90 101 -158C94 -307 -44 -308 -55 -308Z"></path></g></g>'+
  '<g fill=black stroke=black stroke-width=4 stroke-linejoin=round transform="translate(260 653)"><g transform="translate(6 -224)"><path d="M20 -106C-26 -72 -42 -40 -55 8C-68 55 -47 72 -44 88C-42 104 -51 110 -61 106C-74 101 -86 82 -90 70C-94 56 -99 68 -99 68C-99 68 -110 86 -114 115C-124 178 -80 230 -2 233C78 236 97 172 100 162C103 152 118 106 57 46C-4 -16 21 -78 31 -102C41 -126 28 -114 20 -106Z"></path></g></g></mask>'+
  '<rect x=-31.5 y=62 width=574.6 height=676.7 fill=currentColor mask=url(#tt-dfact-fire)></rect></svg>';
// hover: the app's dark card (same as the agent's day and the charts)
function hide(){if(tip)tip.removeAttribute('data-on');}
d.addEventListener('pointerover',function(e){var c=e.target.closest&&e.target.closest('.tt-dfact-c i[data-t]');if(!c){hide();return;}
  if(!tip){tip=d.createElement('div');tip.className='tt-dftip tt-dfact-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  var m=+c.getAttribute('data-m'),s=+c.getAttribute('data-s'),day=new Date(+c.getAttribute('data-t')).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  tip.innerHTML='<p class=tt-dftip-t>'+day+'</p>'+(m?'<span class=tt-dftip-k><i class=p></i>'+plural(m,'mission')+'</span><span class=tt-dftip-k><i class=p></i>'+plural(s,'action')+'</span>':'<p class=tt-dftip-s>No activity</p>');
  tip.setAttribute('data-on','');var r=c.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;
  tip.style.left=Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2))+'px';tip.style.top=(r.top-th-8<8?r.bottom+8:r.top-th-8)+'px';});
addEventListener('scroll',hide,true);
var st=d.createElement('style');st.textContent=
  '.tt-dfact{margin:1.25rem 0 0;padding:1rem 1.125rem .875rem;border-radius:14px;background:transparent;box-shadow:inset 0 0 0 1px var(--border)}'+
  '.tt-dfact header{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .75rem;margin-bottom:.75rem}.tt-dfact header b{font-size:15px;font-weight:600;color:var(--foreground)}'+
  '.tt-dfact-s{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:500;color:var(--foreground);cursor:default}.tt-dfact-f{width:12px;height:13px;color:#fe834e;translate:0 -.5px}'+
  '.tt-dfact header small{margin-left:auto;font-size:12px;color:var(--muted-foreground)}'+
  '.tt-dfact-sc{overflow:hidden;direction:rtl}.tt-dfact-g{direction:ltr;display:inline-flex;flex-direction:column;gap:6px;min-width:100%}'+
  '.tt-dfact-m,.tt-dfact-c{display:grid;grid-template-columns:repeat(53,12px);gap:3px}.tt-dfact-m span{font-size:10.5px;line-height:1;color:var(--muted-foreground);white-space:nowrap;overflow:visible}'+
  '.tt-dfact-c span{display:grid;grid-template-rows:repeat(7,12px);gap:3px}'+
  '.tt-dfact i{display:block;width:12px;height:12px;border-radius:3px;background:color-mix(in oklch,var(--foreground) 7%,transparent)}.tt-dfact i[data-x]{background:transparent}'+
  '.tt-dfact-c i[data-t]{transition:box-shadow .12s ease}.tt-dfact-c i[data-t]:hover{box-shadow:0 0 0 1.5px var(--foreground)}'+
  '.tt-dfact i[data-l="1"]{background:color-mix(in oklch,var(--brand) 28%,transparent)}.tt-dfact i[data-l="2"]{background:color-mix(in oklch,var(--brand) 50%,transparent)}'+
  '.tt-dfact i[data-l="3"]{background:color-mix(in oklch,var(--brand) 74%,transparent)}.tt-dfact i[data-l="4"]{background:var(--brand)}'+
  '.tt-dfact footer{display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:.625rem;font-size:11.5px;color:var(--muted-foreground)}.tt-dfact footer i:first-of-type{margin-left:4px}.tt-dfact footer i:last-of-type{margin-right:4px}'+
  '.tt-dfact-tip{grid-template-columns:auto auto}';
d.head.appendChild(st);
window.ttDfActivity={html:html};
})();
