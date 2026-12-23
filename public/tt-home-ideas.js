(function(){
// Home: under the AI bar, a few things worth asking instead of the past discussions. Hovering one previews its
// question in grey inside the bar; a click writes it for real in the search field, ready to send with Enter.
var d=document,row=d.querySelector('#tt-view-home [data-testid="workspace home recent shops data"]');if(!row||row.hasAttribute('data-tt-ideas'))return;
var bar=d.querySelector('#tt-view-home [data-slot=search-bar-trigger]');
function S(p){return '<svg viewBox="0 0 18 18" width=14 height=14 fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IDEAS=[
  {l:'Fact check',c:'#22c55e',i:S('<path d="M9 1.75l1.7 1.3 2.1-.2.6 2 1.8 1.1-.6 2 .9 1.9-1.6 1.4-.1 2.1-2.1.4L9 16.25l-1.7-1.3-2.1.2-.6-2-1.8-1.1.6-2-.9-1.9 1.6-1.4.1-2.1 2.1-.4z"/><path d="M6.5 9.25l1.75 1.75 3.25-3.5"/>'),
   q:'I just changed my pricing. Do ChatGPT, Gemini and Google AI Mode quote my new prices yet?'},
  {l:'Test my URL',c:'#3b82f6',i:S('<circle cx="9" cy="9" r="6.75"/><path d="M2.25 9h13.5M9 2.25c1.9 2 2.9 4.25 2.9 6.75S10.9 13.75 9 15.75C7.1 13.75 6.1 11.5 6.1 9S7.1 4.25 9 2.25z"/>'),
   q:'Test my URL with the 54 AI crawlers and show me which ones get through.'},
  {l:'What changed',c:'#a855f7',i:S('<path d="M2.5 13l4-4 3 3 6-6.5"/><path d="M11.5 5.5h4v4"/>'),
   q:'What did my agents do this week, and what did it change for my AI visibility?'},
  {l:'Rival watch',c:'#f59e0b',i:S('<circle cx="6.5" cy="6" r="2.5"/><path d="M2 15a4.5 4.5 0 0 1 9 0"/><circle cx="12.75" cy="5.25" r="2"/><path d="M12.5 10a3.75 3.75 0 0 1 3.5 3.75"/>'),
   q:'Which competitor gained AI citations this week, and on which questions?'},
  {l:'Next level',c:'#ef4444',i:S('<path d="M3 15.25h3v-4H3zM7.5 15.25h3v-7.5h-3zM12 15.25h3V3.25h-3z"/>'),
   q:'What stops my site from reaching the next Technical AEO level?'}];
var tpl=row.querySelector(':scope>button'),cls=tpl?tpl.className:'inline-flex h-8 items-center gap-2 rounded-full px-3 text-caption';
row.setAttribute('data-tt-ideas','');row.setAttribute('aria-label','Things to ask');
[].slice.call(row.children).forEach(function(x){x.remove();});
IDEAS.forEach(function(it){var b=d.createElement('button');b.type='button';b.className=cls+' tt-idea';b.setAttribute('data-tt-idea',it.q);b.setAttribute('data-tt-notr','');b.setAttribute('aria-label',it.l+': '+it.q);
  b.innerHTML='<span class=tt-idea__i style="color:'+it.c+'">'+it.i+'</span><span class=truncate>'+it.l+'</span>';row.appendChild(b);});
var st=d.createElement('style');st.textContent='.tt-idea{max-width:none!important;padding-left:10px!important;padding-right:12px!important;gap:7px!important}.tt-idea__i{display:inline-flex}'+
  '[data-tt-idea-preview]{color:var(--muted-foreground)!important;opacity:.75}[data-tt-idea-typed]{color:var(--foreground)!important}';d.head.appendChild(st);

// the text of the bar (its placeholder): the deepest element that holds text directly
function label(){if(!bar)return null;var all=[bar].concat([].slice.call(bar.querySelectorAll('*'))).reverse();
  for(var i=0;i<all.length;i++){var e=all[i];if([].some.call(e.childNodes,function(n){return n.nodeType===3&&n.textContent.trim();}))return e;}return null;}
var lab=null,orig=null,typing=false;
function preview(t){lab=lab||label();if(!lab||typing)return;if(orig==null)orig=lab.textContent;lab.textContent=t;lab.setAttribute('data-tt-idea-preview','');}
function restore(){if(!lab||orig==null||typing)return;lab.textContent=orig;lab.removeAttribute('data-tt-idea-preview');lab.removeAttribute('data-tt-idea-typed');orig=null;}
row.addEventListener('pointerover',function(e){var b=e.target.closest('[data-tt-idea]');if(b&&matchMedia('(hover:hover)').matches)preview(b.getAttribute('data-tt-idea'));});
row.addEventListener('pointerleave',restore);
row.addEventListener('focusin',function(e){var b=e.target.closest('[data-tt-idea]');if(b)preview(b.getAttribute('data-tt-idea'));});
row.addEventListener('focusout',restore);
// a click: the question is typed for real in the search field, then waits for Enter
row.addEventListener('click',function(e){var b=e.target.closest('[data-tt-idea]');if(!b||typing)return;e.preventDefault();e.stopPropagation();var t=b.getAttribute('data-tt-idea');
  restore();if(!window.ttPal||!ttPal.open){if(window.ttAI)ttAI.ask(t,{fresh:true});return;}
  ttPal.open('');var inp=ttPal.input&&ttPal.input();if(!inp)return;typing=true;var i=0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function step(){i=reduce?t.length:Math.min(t.length,i+2);inp.value=t.slice(0,i);inp.dispatchEvent(new Event('input',{bubbles:true}));
    if(i<t.length)setTimeout(step,14);else{typing=false;inp.focus();try{inp.setSelectionRange(t.length,t.length);}catch(x){}}})();},true);
})();
