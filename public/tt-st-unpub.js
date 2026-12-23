(function(){
// Strategist › Unpublish a content, in two windows: the first shows everything that will happen (where it is
// live, what stays), the second asks for the final confirmation. Only then is the content taken down.
var ST=window.ttST;if(!ST)return;var S=ST.S,h=ST.h,d=document,el=null,back=null;
var X='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/></svg>';
var WARN='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.2 2.6 16a1 1 0 0 0 .87 1.5h13.06a1 1 0 0 0 .87-1.5L10 3.2z"/><path d="M10 8v4M10 14.6v.1"/></svg>';
function close(){if(!el)return;var e=el;el=null;e.setAttribute('data-out','');setTimeout(function(){e.remove();},160);d.removeEventListener('keydown',key,true);if(back&&back.focus)back.focus({preventScroll:true});}
function key(e){if(!el)return;if(e.key==='Escape'){e.preventDefault();close();return;}
  if(e.key==='Tab'){var f=[].filter.call(el.querySelectorAll('button:not([disabled])'),function(b){return b.offsetParent;});if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus();}}}
function shell(html){if(!el){el=d.createElement('div');el.className='tt-st2-dlg tt-st2-un';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');d.body.appendChild(el);d.addEventListener('keydown',key,true);}
  el.innerHTML='<div class="tt-st2-dlg__bg" data-x></div><div class="tt-st2-dlg__card tt-st2-un__card">'+html+'</div>';
  el.setAttribute('aria-labelledby','tt-st2-un-t');el.setAttribute('aria-describedby','tt-st2-un-d');
  el.querySelectorAll('[data-x]').forEach(function(b){b.addEventListener('click',close);});}
function step1(c){var D=S.data,pubs=(D.pubsOf[c.id]||[]).filter(function(p){return p.status==='live';}),seen={},list=[];
  pubs.forEach(function(p){if(seen[p.platform])return;seen[p.platform]=1;list.push(p);});
  var cites=(D.citesOf[c.id]||[]).length,prompts=(D.promptsOf[c.id]||[]).length;
  shell('<div class="tt-st2-dlg__head"><span class="tt-st2-un__ic">'+WARN+'</span><h2 id="tt-st2-un-t">Unpublish this content?</h2><button type="button" class="tt-st2-dlg__x" aria-label="Close" data-x>'+X+'</button></div>'+
    '<div class="tt-st2-dlg__body"><p class="tt-st2-un__title">'+h.esc(c.title)+'</p>'+
    '<p class="tt-st2-dlg__muted" id="tt-st2-un-d">It is taken down from every platform below and goes back to Planned. You can schedule it again later.</p>'+
    '<div class="tt-st2-dlg__sec"><h3>Taken down from</h3>'+(list.length?'<ul class="tt-st2-dlg__list">'+list.map(function(p){var src=h.platformLogo(p.platform,p.url);
      return '<li class="tt-st2-dlg__row">'+(src?'<img class="tt-st2-dlg__logo" alt="" src="'+h.esc(src)+'">':'')+'<span class="tt-st2-dlg__main">'+h.esc(h.platformName(p.platform)||p.platform)+(p.url?'<small>'+h.esc(h.domain?h.domain(p.url):p.url)+'</small>':'')+'</span>'+(p.canonical?'<span class="tt-st2-dlg__side">Canonical</span>':'')+'</li>';}).join('')+'</ul>':'<p class="tt-st2-dlg__muted">No live platform is listed for this content.</p>')+'</div>'+
    '<div class="tt-st2-dlg__sec"><h3>What stays</h3><ul class="tt-st2-un__keep"><li>Its '+prompts+' tracked prompt'+(prompts===1?'':'s')+'</li><li>The '+cites+' AI citation'+(cites===1?'':'s')+' it already earned</li><li>Its place in your folders</li></ul></div></div>'+
    '<div class="tt-st2-dlg__foot"><button type="button" class="tt-st2-btn" data-x>Cancel</button><button type="button" class="tt-st2-btn tt-st2-btn--danger" data-next>Continue</button></div>');
  el.querySelector('[data-next]').addEventListener('click',function(){step2(c,list.length);});el.querySelector('[data-next]').focus();}
function step2(c,n){shell('<div class="tt-st2-dlg__head"><span class="tt-st2-un__ic">'+WARN+'</span><h2 id="tt-st2-un-t">Are you sure?</h2><button type="button" class="tt-st2-dlg__x" aria-label="Close" data-x>'+X+'</button></div>'+
    '<div class="tt-st2-dlg__body"><p class="tt-st2-dlg__muted" id="tt-st2-un-d">“'+h.esc(c.title)+'” will no longer be online'+(n?' on '+n+' platform'+(n===1?'':'s'):'')+'. AI assistants can stop citing it once it is gone.</p></div>'+
    '<div class="tt-st2-dlg__foot"><button type="button" class="tt-st2-btn" data-x>Keep it published</button><button type="button" class="tt-st2-btn tt-st2-btn--danger" data-go>Unpublish</button></div>');
  var go=el.querySelector('[data-go]');go.focus();
  go.addEventListener('click',function(){go.disabled=true;go.textContent='Unpublishing…';ST.act({action:'unpublish',id:c.id},'Content unpublished').then(close,close);});}
ST.unpublish=function(id){var c=S.data&&S.data.byId[id];if(!c||c.status!=='published')return;back=d.activeElement;step1(c);};
})();
