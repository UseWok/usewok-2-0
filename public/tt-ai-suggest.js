(function(){
// Home search palette: the AI suggestions, without the "Try asking" label, each with its own icon.
// A click closes the palette and asks the question in the AI chat.
var d=document,pal=d.querySelector('#tt-portal-search [data-testid="search-palette"]');if(!pal)return;
function S(p){return '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var IC={
  // competitors: two people, one ahead
  'Competitor check':S('<circle cx="6.5" cy="6" r="2.5"/><path d="M2 15a4.5 4.5 0 0 1 9 0"/><circle cx="12.75" cy="5.25" r="2"/><path d="M12.5 10a3.75 3.75 0 0 1 3.5 3.75"/>'),
  // trends: a rising line with its arrow
  'Market trends':S('<path d="M2.5 13l4-4 3 3 6-6.5"/><path d="M11.5 5.5h4v4"/>'),
  // questions people ask: a speech bubble with a question mark
  'My seed questions':S('<path d="M15.25 8.75a6 6 0 0 1-8.7 5.36L2.75 15l.9-3.4A6 6 0 1 1 15.25 8.75z"/><path d="M7.5 7.1a1.6 1.6 0 1 1 2.2 1.5c-.45.2-.7.55-.7 1v.15M9 11.9v.05"/>')};
var COL={'Competitor check':'#f59e0b','Market trends':'#22c55e','My seed questions':'#a594ff'};
function paint(){var sg=pal.querySelectorAll('[data-tt-suggest]');if(!sg.length)return;
  var grp=sg[0].parentNode.parentNode,lab=grp&&grp.querySelector(':scope>span');if(lab&&/Try asking/i.test(lab.textContent))lab.hidden=true;
  [].forEach.call(sg,function(b){if(b._tt)return;b._tt=1;var sp=b.querySelectorAll(':scope>span'),name=sp[1]?sp[1].textContent.trim():'';
    if(sp[0]&&IC[name]){sp[0].innerHTML=IC[name];sp[0].style.color=COL[name];}
    b.setAttribute('aria-label',b.getAttribute('data-tt-suggest'));});}
paint();new MutationObserver(paint).observe(pal,{childList:true,subtree:true});
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#tt-portal-search [data-tt-suggest]');if(!b)return;
  e.preventDefault();e.stopPropagation();var t=b.getAttribute('data-tt-suggest');
  if(window.ttPal&&ttPal.close)ttPal.close();if(window.ttGo)ttGo({modal:null});
  setTimeout(function(){if(window.ttAI)ttAI.ask(t,{fresh:true});},60);},true);
})();
