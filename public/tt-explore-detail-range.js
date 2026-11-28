(function(){
// The period of the prompt page's cards (AI visibility, Daily runs): the calendar button and the period pill
// open the same menu, in the dark style of the Explorer menus; the card's chart and figures follow the period picked.
var d=document,OPT={vis:[[3,'Last 3M'],[6,'Last 6M']],runs:[[7,'Last 7 days'],[14,'Last 14 days']]},DEF={vis:6,runs:14},cur={},m=null;
if(window.ttI18n)ttI18n({fr:{'Last 3M':'3 derniers mois','Last 6M':'6 derniers mois','Last 7 days':'7 derniers jours','Last 14 days':'14 derniers jours','Date range':'Période'},
  es:{'Last 3M':'Últimos 3 meses','Last 6M':'Últimos 6 meses','Last 7 days':'Últimos 7 días','Last 14 days':'Últimos 14 días','Date range':'Período'},
  de:{'Last 3M':'Letzte 3 Monate','Last 6M':'Letzte 6 Monate','Last 7 days':'Letzte 7 Tage','Last 14 days':'Letzte 14 Tage','Date range':'Zeitraum'},
  it:{'Last 3M':'Ultimi 3 mesi','Last 6M':'Ultimi 6 mesi','Last 7 days':'Ultimi 7 giorni','Last 14 days':'Ultimi 14 giorni','Date range':'Periodo'},
  pt:{'Last 3M':'Últimos 3 meses','Last 6M':'Últimos 6 meses','Last 7 days':'Últimos 7 dias','Last 14 days':'Últimos 14 dias','Date range':'Período'},
  nl:{'Last 3M':'Laatste 3 maanden','Last 6M':'Laatste 6 maanden','Last 7 days':'Laatste 7 dagen','Last 14 days':'Laatste 14 dagen','Date range':'Periode'},
  zh:{'Last 3M':'最近 3 个月','Last 6M':'最近 6 个月','Last 7 days':'最近 7 天','Last 14 days':'最近 14 天','Date range':'时间范围'}});
var CHECK='<svg viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.5 8.5l3 3 6-7"/></svg>';
var st=d.createElement('style');st.textContent='.tt-pd-rm{width:184px}'+
  '.tt-pd-cal,.tt-pd-rng{cursor:pointer;transition:background-color .12s,border-color .12s}.tt-pd-cal{padding:0;color:inherit}'+
  '@media (hover:hover){.tt-pd-cal:hover,.tt-pd-rng:hover{background:var(--muted)}}'+
  '.tt-pd-cal[aria-expanded=true],.tt-pd-rng[aria-expanded=true]{background:var(--muted)}'+
  '.tt-pd-cal:focus-visible,.tt-pd-rng:focus-visible{outline:2px solid var(--ring);outline-offset:1px}';
d.head.appendChild(st);
function get(c){return cur[c]||DEF[c];}
function label(c){for(var i=0;i<OPT[c].length;i++)if(OPT[c][i][0]===get(c))return OPT[c][i][1];return '';}
function trig(on){[].forEach.call(d.querySelectorAll('[data-rng]'),function(b){b.setAttribute('aria-expanded',on&&b.getAttribute('data-rng')===on?'true':'false');});}
function close(){if(!m)return;var x=m;m=null;trig(null);x.removeAttribute('data-on');setTimeout(function(){x.remove();},140);
  removeEventListener('pointerdown',out,true);removeEventListener('keydown',key,true);removeEventListener('scroll',close,true);removeEventListener('resize',close);}
function out(e){if(m&&!m.contains(e.target)&&!(e.target.closest&&e.target.closest('[data-rng]')))close();}
function key(e){if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close();}}
function open(btn,cb){var c=btn.getAttribute('data-rng');if(m){var same=m._c===c;close();if(same)return;}
  m=d.createElement('div');m.className='tt-xm tt-pd-rm';m._c=c;m.setAttribute('role','menu');
  m.innerHTML=OPT[c].map(function(o){var on=get(c)===o[0];return '<button type=button role=menuitemradio data-mi data-n='+o[0]+' aria-checked='+on+'><span class=tt-xm__i>'+(on?CHECK:'')+'</span><span>'+o[1]+'</span></button>';}).join('');
  d.body.appendChild(m);var r=(btn.closest('.tt-pd-tb')||btn).getBoundingClientRect();
  m.style.top=Math.min(r.bottom+6,innerHeight-m.offsetHeight-8)+'px';m.style.left=Math.max(8,r.right-m.offsetWidth)+'px';trig(c);
  m.addEventListener('click',function(e){var b=e.target.closest('[data-n]');if(!b)return;cur[c]=+b.getAttribute('data-n');close();cb(c,cur[c]);});
  requestAnimationFrame(function(){if(m){m.setAttribute('data-on','');var f=m.querySelector('[aria-checked=true]');if(f)f.focus({preventScroll:true});}});
  addEventListener('pointerdown',out,true);addEventListener('keydown',key,true);addEventListener('scroll',close,true);addEventListener('resize',close);}
window.ttPdRange={get:get,label:label,open:open,close:close,isOpen:function(){return !!m;}};
})();
