(function(){
// Settings → Integrations: hovering the stacked logos of a tile (AI builders) shows every platform it covers in the
// workspace's dark card, above the logos, each logo on a white tile with its name. Pointer only, never in the way.
var d=document,tip=null,cur=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var st=d.createElement('style');st.textContent=
  '.tt-istk{position:fixed;z-index:2147483300;display:grid;grid-template-columns:repeat(2,minmax(0,auto));gap:8px 16px;padding:10px 12px;border-radius:8px;background:#1f1f22;color:#fafafa;'+
  'box-shadow:inset 0 0 0 1px #ffffff1f,0 8px 24px rgb(0 0 0/.18);font:500 12.5px/1.3 var(--default-font-family,Inter,system-ui,sans-serif);pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity .14s ease,transform .14s ease;max-width:calc(100vw - 16px)}'+
  '.tt-istk[data-on]{opacity:1;transform:none}'+
  '.tt-istk__h{grid-column:1/-1;margin:0 0 2px;font-size:11.5px;color:#a1a1aa}'+
  '.tt-istk__i{display:flex;align-items:center;gap:8px;white-space:nowrap}'+
  '.tt-istk__l{display:grid;place-items:center;width:18px;height:18px;flex:none}.tt-istk__l img{width:16px;height:16px;object-fit:contain}'+
  '@media (prefers-reduced-motion:reduce){.tt-istk{transition:none}}';
d.head.appendChild(st);
function hide(){cur=null;if(tip)tip.removeAttribute('data-on');}
function show(el){var list;try{list=JSON.parse(el.getAttribute('data-stack'));}catch(e){return;}if(!list||!list.length)return;
  if(!tip){tip=d.createElement('div');tip.className='tt-istk';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  // on the black card: the logo itself with no tile behind it, and the white version of the black logos
  cur=el;tip.innerHTML=list.map(function(s){
    return '<span class="tt-istk__i"><span class="tt-istk__l"><img src="'+esc(s[2]||s[1])+'" alt=""></span>'+esc(s[0])+'</span>';}).join('');
  var r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.top-h-8;
  if(y<8)y=r.bottom+8;tip.style.left=Math.round(x)+'px';tip.style.top=Math.round(y)+'px';tip.setAttribute('data-on','');}
d.addEventListener('pointerover',function(e){if(e.pointerType&&e.pointerType!=='mouse')return;var el=e.target.closest&&e.target.closest('[data-stack]');if(el===cur)return;if(el)show(el);else hide();},{passive:true});
d.addEventListener('pointerdown',hide,true);addEventListener('scroll',hide,true);addEventListener('blur',hide);
})();
