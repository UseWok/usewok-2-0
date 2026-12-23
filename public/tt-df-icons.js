(function(){
// Defense: one mark per AI agent. Each is a thick, solid silhouette with its own shape and face (cut out of the
// shape, so it reads on any surface). Hovering its button plays the agent's own motion until the pointer leaves;
// a click plays it once; data-anim="loop" keeps it playing while the agent works.
if(window.ttDfIcons)return;
var d=document,uid=0;
function rot(i){return ' transform="rotate('+(i*45)+' 12 12)"';}
var teeth='';for(var i=0;i<8;i++)teeth+='<rect x="10.3" y="1.4" width="3.4" height="4.4" rx="1.1"'+rot(i)+'/>';
function eyes(x,y){return '<circle class=e cx="'+(x+3.2)+'" cy="'+(y+5)+'" r="1.15"/><circle class=e cx="'+(x+6.3)+'" cy="'+(y+5)+'" r="1.15"/>';}
// b: solid body (cut by the mask) · h: what the mask cuts out (fill #fff puts solid back inside a hole) · x: solid parts outside the mask
var M={
 squad:{b:'<rect class="q q1" x="2" y="2" width="9.5" height="9.5" rx="3.2"/><rect class="q q2" x="12.5" y="2" width="9.5" height="9.5" rx="3.2"/><rect class="q q3" x="2" y="12.5" width="9.5" height="9.5" rx="3.2"/><rect class="q q4" x="12.5" y="12.5" width="9.5" height="9.5" rx="3.2"/>',
   h:'<g class="q q1">'+eyes(2,2)+'</g><g class="q q2">'+eyes(12.5,2)+'</g><g class="q q3">'+eyes(2,12.5)+'</g><g class="q q4">'+eyes(12.5,12.5)+'</g>'},
 research:{b:'<rect class=an x="11" y="2.4" width="2" height="4.4" rx="1"/><circle class=an cx="12" cy="2.6" r="2"/><circle cx="12" cy="14.6" r="8.4"/>',
   h:'<circle cx="12" cy="14.6" r="4.7"/><circle class=p cx="12" cy="14.6" r="2.2" fill="#fff"/>'},
 strategy:{b:'<g class=h><path d="M5.6 2.6h12.8a2.6 2.6 0 0 1 2.6 2.6v6.3c0 4.9-3.6 8.7-9 10.4-5.4-1.7-9-5.5-9-10.4V5.2a2.6 2.6 0 0 1 2.6-2.6z"/></g>',
   h:'<g class=h><rect class=e x="6.4" y="8.8" width="4.2" height="2.3" rx="1.15"/><rect class=e x="13.4" y="8.8" width="4.2" height="2.3" rx="1.15"/><path d="M9.6 15h4.8" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round"/></g>'},
 writer:{b:'<rect x="2.6" y="7" width="12.9" height="14.6" rx="4.3"/>',
   h:'<circle class=e cx="6.9" cy="12.8" r="1.35"/><circle class=e cx="11.2" cy="12.8" r="1.35"/><rect class=m x="6.2" y="16.3" width="5.8" height="1.8" rx=".9"/>',
   x:'<g class=pn><g transform="rotate(22 19.6 8.6)"><rect x="17.8" y="1.4" width="3.6" height="10.6" rx="1.3"/><path d="M17.8 13.1h3.6l-1.8 3.3z"/></g></g>'},
 promoter:{b:'<g class=hd><circle cx="8.8" cy="12.5" r="7"/></g><path class=fl d="M14.3 9.3l5.2-3.1c.7-.4 1.5.1 1.5.9v10.8c0 .8-.8 1.3-1.5.9l-5.2-3.1z"/>',
   h:'<g class=hd><circle class=e cx="6.7" cy="11.7" r="1.25"/><circle class=e cx="10.7" cy="11.7" r="1.25"/><path d="M6.6 15.1q2.2 1.6 4.4 0" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/><circle cx="8.8" cy="12.5" r="7.9" fill="none" stroke="#000" stroke-width="1.5"/></g>',
   x:'<path class=wv d="M22.4 9.5c.9 1.8.9 4.2 0 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'},
 techseo:{b:'<g class=g><circle cx="12" cy="12" r="7.7"/>'+teeth+'</g>',
   h:'<rect x="6.8" y="10" width="10.4" height="4" rx="2"/><circle class=sc cx="12" cy="12" r="1.25" fill="#fff"/>'},
 visibility:{b:'<g class=bl><path d="M1.4 12C4.5 6.5 8.1 4.3 12 4.3s7.5 2.2 10.6 7.7c-3.1 5.5-6.7 7.7-10.6 7.7S4.5 17.5 1.4 12z"/></g>',
   h:'<g class=bl><circle cx="12" cy="12" r="5.1"/><g class=p><circle cx="12" cy="12" r="2.7" fill="#fff"/><circle cx="13.3" cy="10.8" r=".9"/></g></g>'},
 community:{b:'<circle class=l cx="4.8" cy="14.2" r="3.9"/><circle class=r cx="19.2" cy="14.2" r="3.9"/><circle class=c cx="12" cy="11.6" r="6.3"/>',
   h:'<g class=l><circle cx="3.8" cy="13.8" r=".85"/><circle cx="5.9" cy="13.8" r=".85"/></g><g class=r><circle cx="18.1" cy="13.8" r=".85"/><circle cx="20.2" cy="13.8" r=".85"/></g>'+
     '<g class=c><circle cx="12" cy="11.6" r="7.4" fill="none" stroke="#000" stroke-width="1.4"/><circle cx="10" cy="11" r="1.25"/><circle cx="14" cy="11" r="1.25"/><path d="M9.9 14.3q2.1 1.5 4.2 0" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></g>'},
 authority:{b:'<circle cx="12" cy="15.2" r="7.4"/><g class=cr><path d="M5.5 8.4 4.7 3.2l3.9 2.6L12 1.5l3.4 4.3 3.9-2.6-.8 5.2z"/></g>',
   h:'<rect x="2" y="8.3" width="20" height="1.5"/><circle class=e cx="9.3" cy="14.5" r="1.3"/><circle class=e cx="14.7" cy="14.5" r="1.3"/><path d="M9.5 17.8q2.5 1.7 5 0" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"/>',
   x:'<path class=sp d="m20.9 9.8.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z"/>'}
};
function svg(k,cls){var m=M[k]||M.squad,id='tt-dfa-'+(++uid);
  return '<svg xmlns=http://www.w3.org/2000/svg viewBox="0 0 24 24" width=18 height=18 fill=currentColor class="tt-dfa'+(cls?' '+cls:'')+'" data-a='+(M[k]?k:'squad')+' aria-hidden=true>'+
    '<defs><mask id='+id+' maskUnits=userSpaceOnUse x=0 y=0 width=24 height=24><rect width=24 height=24 fill="#fff"/><g fill="#000">'+m.h+'</g></mask></defs>'+
    '<g mask="url(#'+id+')">'+m.b+'</g>'+(m.x||'')+'</svg>';}
var ON=':is([data-dfa-host]:hover,[data-dfa-host][data-anim],.tt-dfa[data-anim])',A=function(k,sel,anim){return ON+'[data-a='+k+'] '+sel+'{animation:'+anim+'}';};
var css='.tt-dfa{display:block;flex:none;overflow:visible}.tt-dfa *{transform-box:view-box}.tt-dfa .e,.tt-dfa .sp{transform-box:fill-box;transform-origin:center}'+
 '.tt-dfa .q1{transform-origin:6.75px 6.75px}.tt-dfa .q2{transform-origin:17.25px 6.75px}.tt-dfa .q3{transform-origin:6.75px 17.25px}.tt-dfa .q4{transform-origin:17.25px 17.25px}'+
 '.tt-dfa .h,.tt-dfa .g,.tt-dfa .bl{transform-origin:12px 12px}.tt-dfa .pn{transform-origin:17.2px 16.2px}.tt-dfa .m{transform-origin:6.2px 17.2px}.tt-dfa .fl{transform-origin:14.3px 12.5px}.tt-dfa .cr{transform-origin:12px 8.4px}'+
 A('squad','.q','dfaPop 1.3s cubic-bezier(.34,1.56,.64,1) infinite')+ON+'[data-a=squad] .q2{animation-delay:.12s}'+ON+'[data-a=squad] .q4{animation-delay:.24s}'+ON+'[data-a=squad] .q3{animation-delay:.36s}'+A('squad','.e','dfaBlink 1.3s ease infinite')+
 A('research','.p','dfaScan 1.4s ease-in-out infinite')+A('research','.an','dfaBob .7s ease-in-out infinite')+
 A('strategy','.h','dfaTilt 1.6s ease-in-out infinite')+A('strategy','.e','dfaLook 1.6s ease-in-out infinite')+
 A('writer','.pn','dfaWrite .9s ease-in-out infinite')+A('writer','.m','dfaType .9s steps(6,end) infinite')+A('writer','.e','dfaBlink 1.8s ease infinite')+
 A('promoter','.hd','dfaBounce .8s cubic-bezier(.34,1.56,.64,1) infinite')+A('promoter','.fl','dfaPump .8s cubic-bezier(.34,1.56,.64,1) infinite')+A('promoter','.wv','dfaWave .8s ease-in-out infinite')+
 A('techseo','.g','dfaSpin 1.1s cubic-bezier(.65,0,.35,1) infinite')+A('techseo','.sc','dfaScan 1.1s ease-in-out infinite')+
 A('visibility','.bl','dfaBlink2 2.2s ease infinite')+A('visibility','.p','dfaLook2 2.2s ease-in-out infinite')+
 A('community','.l','dfaHop .9s ease-out infinite')+A('community','.c','dfaHop .9s ease-out .15s infinite')+A('community','.r','dfaHop .9s ease-out .3s infinite')+
 A('authority','.cr','dfaCrown 1.2s cubic-bezier(.34,1.56,.64,1) infinite')+A('authority','.sp','dfaSpark 1.2s ease-in-out infinite')+
 '@keyframes dfaPop{0%,100%{transform:none}30%{transform:scale(.74)}60%{transform:scale(1.07)}}'+
 '@keyframes dfaBlink{0%,42%,54%,100%{transform:none}48%{transform:scaleY(.1)}}'+
 '@keyframes dfaScan{0%,100%{transform:translateX(-2.2px)}50%{transform:translateX(2.2px)}}'+
 '@keyframes dfaBob{0%,100%{transform:none}50%{transform:translateY(-1px)}}'+
 '@keyframes dfaTilt{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}'+
 '@keyframes dfaLook{0%,100%{transform:translateX(-1.3px)}50%{transform:translateX(1.3px)}}'+
 '@keyframes dfaWrite{0%,100%{transform:rotate(-8deg)}25%{transform:rotate(5deg) translateY(-.7px)}50%{transform:rotate(-4deg)}75%{transform:rotate(7deg) translateY(-.7px)}}'+
 '@keyframes dfaType{0%{transform:scaleX(.15)}100%{transform:none}}'+
 '@keyframes dfaBounce{0%,100%{transform:none}40%{transform:translateY(-1.5px)}}'+
 '@keyframes dfaPump{0%,100%{transform:none}40%{transform:scale(1.16)}}'+
 '@keyframes dfaWave{0%,100%{opacity:.2;transform:translateX(-.8px)}50%{opacity:1;transform:translateX(.6px)}}'+
 '@keyframes dfaSpin{0%{transform:none}75%,100%{transform:rotate(45deg)}}'+
 '@keyframes dfaBlink2{0%,66%,80%,100%{transform:none}73%{transform:scaleY(.1)}}'+
 '@keyframes dfaLook2{0%,100%{transform:none}20%{transform:translate(-1.7px,-.4px)}45%{transform:translate(1.7px,-.4px)}65%{transform:translate(.5px,1px)}}'+
 '@keyframes dfaHop{0%,60%,100%{transform:none}25%{transform:translateY(-2.2px)}}'+
 '@keyframes dfaCrown{0%,100%{transform:none}35%{transform:translateY(-1.8px) rotate(-8deg)}65%{transform:translateY(-.8px) rotate(5deg)}}'+
 '@keyframes dfaSpark{0%,100%{transform:scale(.5);opacity:.5}50%{transform:scale(1.3);opacity:1}}'+
 '@media (prefers-reduced-motion:reduce){.tt-dfa *{animation:none!important}}';
var st=d.createElement('style');st.id='tt-dfa-css';st.textContent=css;d.head.appendChild(st);
// a click plays the motion once, unless the agent is already working (loop)
d.addEventListener('click',function(e){var h=e.target.closest&&e.target.closest('[data-dfa-host]');if(!h||h.getAttribute('data-anim')==='loop')return;
  h.setAttribute('data-anim','once');clearTimeout(h._dfa);h._dfa=setTimeout(function(){if(h.getAttribute('data-anim')==='once')h.removeAttribute('data-anim');},1300);},true);
window.ttDfIcons={svg:svg,keys:Object.keys(M)};
})();
