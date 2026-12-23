(function(){
// Tab icons in the reference "motion icon" form: a line glyph at rest, its filled twin on hover and on the
// active tab (the swap, its timing and the active colour come from the page's own .motion-icon rules).
var A='fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"',F='fill="currentColor"',n=0;
function mask(id,inner){return '<mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="18" height="18"><rect width="18" height="18" fill="#fff"/><g fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+inner+'</g></mask>';}
var BUB='M9 2.25c3.73 0 6.75 2.69 6.75 6s-3.02 6-6.75 6c-.9 0-1.76-.15-2.55-.44L2.75 15.25l.95-3.05C2.78 11.12 2.25 9.75 2.25 8.25c0-3.31 3.02-6 6.75-6Z';
var QUO='M2.5 4.75c0-.69.56-1.25 1.25-1.25h3.25c.69 0 1.25.56 1.25 1.25v3.75c0 3.17-1.53 5.33-4.49 6.4a.75.75 0 0 1-.51-1.41c1.77-.64 2.78-1.74 3.08-3.24H3.75c-.69 0-1.25-.56-1.25-1.25Z';
var GLOBE='M2.25 9h13.5M9 2.25c1.75 1.85 2.6 4.1 2.6 6.75S10.75 13.9 9 15.75C7.25 13.9 6.4 11.65 6.4 9S7.25 4.1 9 2.25Z';
var SCALE='M9 2.5v12.75M5.75 15.25h6.5M3.5 4.75h11M3.5 4.75 1.75 9.25M3.5 4.75l1.75 4.5M14.5 4.75l-1.75 4.5M14.5 4.75l1.75 4.5';
var BOWLS='M1.75 9.25a1.75 1.75 0 0 0 3.5 0ZM12.75 9.25a1.75 1.75 0 0 0 3.5 0Z';
var IC={
  prompts:{o:'<path d="'+BUB+'"/><path d="M6.25 7.25h5.5M6.25 10h3.25"/>',
    f:function(id){return mask(id,'<path d="M6.25 7.25h5.5M6.25 10h3.25"/>')+'<path d="'+BUB+'" '+F+' stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" mask="url(#'+id+')"/>';}},
  verbatim:{o:'<path d="M3.25 4.75h4.25v3.75c0 2.75-1.3 4.6-3.75 5.5M10.5 4.75h4.25v3.75c0 2.75-1.3 4.6-3.75 5.5"/>',
    f:'<path d="'+QUO+'" '+F+'/><path d="'+QUO+'" '+F+' transform="translate(7.25 0)"/>'},
  sentiment:{o:'<circle cx="9" cy="9" r="6.75"/><path d="M6.25 10.75c.6.9 1.6 1.5 2.75 1.5s2.15-.6 2.75-1.5"/><circle cx="6.75" cy="7.25" r=".9" '+F+' stroke="none"/><circle cx="11.25" cy="7.25" r=".9" '+F+' stroke="none"/>',
    f:function(id){return mask(id,'<path d="M6.25 10.75c.6.9 1.6 1.5 2.75 1.5s2.15-.6 2.75-1.5"/><circle cx="6.75" cy="7.25" r=".4" stroke-width="1.6"/><circle cx="11.25" cy="7.25" r=".4" stroke-width="1.6"/>')+'<circle cx="9" cy="9" r="7.5" '+F+' mask="url(#'+id+')"/>';}},
  traits:{o:'<path d="'+SCALE+'"/><path d="'+BOWLS+'"/>',f:'<g '+A+'><path d="'+SCALE+'"/></g><path d="'+BOWLS+'" '+F+' stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'},
  rivals:{o:'<circle cx="6.75" cy="6" r="2.5"/><path d="M2.25 15c.35-2.35 2.1-4 4.5-4s4.15 1.65 4.5 4"/><circle cx="12.5" cy="6.75" r="1.75"/><path d="M12.75 11c1.75.15 2.85 1.6 3 3.25"/>',
    f:'<circle cx="6.75" cy="6" r="3.1" '+F+'/><path d="M1.5 15.25c.4-2.75 2.45-4.75 5.25-4.75s4.85 2 5.25 4.75a.75.75 0 0 1-.74.85H2.24a.75.75 0 0 1-.74-.85Z" '+F+'/><circle cx="12.75" cy="6.75" r="2.25" '+F+'/><path d="M13.1 10.3c1.95.25 3.25 1.85 3.4 3.75a.75.75 0 0 1-.75.8h-2.05c-.2-1.75-.95-3.3-2.15-4.35.5-.15 1-.25 1.55-.2Z" '+F+'/>'},
  markets:{o:'<circle cx="9" cy="9" r="6.75"/><path d="'+GLOBE+'"/>',
    f:function(id){return mask(id,'<path d="'+GLOBE+'"/>')+'<circle cx="9" cy="9" r="7.5" '+F+' mask="url(#'+id+')"/>';}},
  strategy:{o:'<circle cx="9" cy="9" r="6.75"/><circle cx="9" cy="9" r="3.5"/><circle cx="9" cy="9" r=".75" '+F+' stroke="none"/>',
    f:function(id){return mask(id,'<circle cx="9" cy="9" r="3.6"/>')+'<circle cx="9" cy="9" r="7.5" '+F+' mask="url(#'+id+')"/>';}},
  activity:{o:'<path d="M1.75 9.25h3l2-5 4 10 2-5h3.5"/>',f:'<g '+A+' stroke-width="2.1"><path d="M1.75 9.25h3l2-5 4 10 2-5h3.5"/></g>'},
  library:{o:'<rect x="2.75" y="2.75" width="5" height="5" rx="1.25"/><rect x="10.25" y="2.75" width="5" height="5" rx="1.25"/><rect x="2.75" y="10.25" width="5" height="5" rx="1.25"/><rect x="10.25" y="10.25" width="5" height="5" rx="1.25"/>',
    f:'<g '+F+' stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2.75" y="2.75" width="5" height="5" rx="1.25"/><rect x="10.25" y="2.75" width="5" height="5" rx="1.25"/><rect x="2.75" y="10.25" width="5" height="5" rx="1.25"/><rect x="10.25" y="10.25" width="5" height="5" rx="1.25"/></g>'},
  compare:{o:'<rect x="2.75" y="9.25" width="3" height="6" rx="1"/><rect x="7.5" y="2.75" width="3" height="12.5" rx="1"/><rect x="12.25" y="6.25" width="3" height="9" rx="1"/>',
    f:'<g '+F+' stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2.75" y="9.25" width="3" height="6" rx="1"/><rect x="7.5" y="2.75" width="3" height="12.5" rx="1"/><rect x="12.25" y="6.25" width="3" height="9" rx="1"/></g>'},
  calendar:{o:'<rect x="2.25" y="3.25" width="13.5" height="12.5" rx="2.25"/><path d="M2.25 7.25h13.5M5.75 1.75v3M12.25 1.75v3"/>',
    f:'<path d="M4.5 3.25h9a2.25 2.25 0 0 1 2.25 2.25v1H2.25v-1A2.25 2.25 0 0 1 4.5 3.25Z" '+F+'/><path d="M2.25 8h13.5v5.5a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25Z" '+F+'/><g '+A+'><path d="M5.75 1.75v3M12.25 1.75v3"/></g>'}
};
window.ttMI=function(k){var x=IC[k];if(!x)return '';var id='ttmi'+(++n);
  return '<span data-motion-icon="tt-'+k+'" aria-hidden="true" class="motion-icon size-3.5 flex-none"><svg class="motion-icon-outline size-full" viewBox="0 0 18 18" fill="none" aria-hidden="true"><g '+A+'>'+x.o+'</g></svg>'+
    '<svg class="motion-icon-fill size-full" viewBox="0 0 18 18" fill="none" aria-hidden="true">'+(typeof x.f==='function'?x.f(id):x.f)+'</svg></span>';};
})();
