(function(){
// The reference "sectioned" dialog (title, description, fields, Cancel + action) used by the integration connect
// windows and the set-password window. o: {title, icon, mono, text, fields:[{name,label,type,placeholder,hint,value,prefix}],
// html, cta, cancel, variant:'ink'|'danger', wide, onConfirm(values) -> Promise (a rejection's message is shown inline)}
var d=document,open=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
function field(f,i){var id='tt-d3-f'+i,hint=f.hint?'<p data-slot=text>'+esc(f.hint)+'</p>':'';
  var input='<input data-slot=input id='+id+' data-k="'+esc(f.name)+'" type="'+esc(f.type==='url'?'url':f.type||'text')+'" autocomplete="'+esc(f.autocomplete||(f.type==='password'?'off':'off'))+'" spellcheck=false maxlength="'+(f.secret||f.type==='password'?6000:500)+'" placeholder="'+esc(f.placeholder||'')+'" value="'+esc(f.value||'')+'">';
  if(f.options)input='<div class="tt-choices" role="radiogroup" aria-label="'+esc(f.label)+'">'+f.options.map(function(option){return '<button type="button" role="radio" aria-checked="'+(option.value===f.value)+'" data-choice="'+esc(option.value)+'"><span>'+esc(option.label)+'</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg></button>';}).join('')+'</div><input type="hidden" data-slot=input id='+id+' data-k="'+esc(f.name)+'" value="'+esc(f.value||'')+'">';
  if(f.prefix)input='<div data-slot=input-wrapper><span data-slot=input-start-adornment>'+esc(f.prefix)+'</span>'+input+'</div>';
  return '<div role=group data-slot=field data-orientation=vertical><label data-slot=field-label for='+id+'>'+esc(f.label)+'</label>'+input+hint+'</div>';}
window.ttDialog3=function(o){if(open)open.close(true);var prev=d.activeElement,root=d.createElement('div');root.className='tt-d3';root.setAttribute('data-tt-notr','');
  var help=o.guide?'<a href="/docs?integration='+encodeURIComponent(o.guide)+'" target="_blank" rel="noopener" aria-label="Open setup guide" title="Setup guide" class="tt-guide-link"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.7 2.7 0 1 1 4.2 2.25Q12 12.2 12 13.5M12 16.6v.1"/></svg></a>':'';
  var title=o.icon?'<span><img alt="" src="'+esc(o.icon)+'"'+(o.mono?' class=tt-i3-mono':'')+'>'+esc(o.title)+'</span>':esc(o.title);
  root.innerHTML='<div class=tt-d3__bd data-slot=dialog-backdrop aria-hidden=true></div>'+
    '<div class=tt-d3__dl role=dialog aria-modal=true tabindex=-1 data-slot=dialog-content data-sectioned aria-labelledby=tt-d3-t aria-describedby=tt-d3-d'+(o.wide?' data-wide':'')+'>'+
    '<div data-slot=dialog-card><div data-slot=dialog-surface><div data-slot=dialog-header data-align=start><h2 id=tt-d3-t data-slot=dialog-title>'+title+help+'</h2>'+
    (o.text?'<p id=tt-d3-d data-slot=dialog-description>'+esc(o.text)+'</p>':'')+'</div>'+
    ((o.fields&&o.fields.length)||o.html?'<div data-slot=field-group>'+(o.fields||[]).map(field).join('')+(o.html||'')+'</div>':'')+
    '<p data-slot=text role=alert hidden></p></div>'+
    '<div data-slot=dialog-frame><div data-slot=dialog-footer data-layout=inline><button type=button class=tt-d3__btn data-slot=dialog-close data-variant=secondary data-act=cancel>'+esc(o.cancel||'Cancel')+'</button>'+
    (o.cta?'<button type=button class=tt-d3__btn data-slot=button data-variant="'+esc(o.variant||'ink')+'" data-act=ok>'+esc(o.cta)+'</button>':'')+'</div></div>'+
    '<span data-slot=dialog-aura aria-hidden=true><i></i><i></i><i></i><i></i></span></div>'+
    '<button type=button data-slot=dialog-close-button data-act=cancel>'+X+'<span class=sr-only>Close</span></button></div>';
  d.body.appendChild(root);
  var dl=root.querySelector('[role=dialog]'),err=root.querySelector('[role=alert]'),ok=root.querySelector('[data-act=ok]'),busy=false;
  var inputs=[].slice.call(root.querySelectorAll('[data-slot=input]'));
  root.querySelectorAll('.tt-choices').forEach(function(group){
    var items=Array.from(group.children),input=group.nextElementSibling;
    items.forEach(function(item,index){
      item.tabIndex=item.getAttribute('aria-checked')==='true'||(!input.value&&!index)?0:-1;
      item.onclick=function(){if(busy)return;items.forEach(function(b){b.setAttribute('aria-checked',String(item===b));b.tabIndex=item===b?0:-1;});input.value=item.dataset.choice;input.dispatchEvent(new Event('input'));input.dispatchEvent(new Event('change',{bubbles:true}));};
      item.onkeydown=function(e){var step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!step)return;e.preventDefault();var next=items[(index+step+items.length)%items.length];next.focus();next.click();};
    });
  });
  function values(){var v={};inputs.forEach(function(i){v[i.getAttribute('data-k')]=i.value;});return v;}
  function show(m){err.textContent=m||'';err.hidden=!m;}
  function close(now){if(!root.isConnected)return;removeEventListener('keydown',key,true);open=null;root.removeAttribute('data-open');
    setTimeout(function(){root.remove();},now?0:170);try{prev&&prev.focus&&prev.focus();}catch(e){}}
  function submit(){if(busy||!ok)return;show('');inputs.forEach(function(i){i.removeAttribute('aria-invalid');});
    var r;try{r=o.onConfirm?o.onConfirm(values()):null;}catch(e){r=Promise.reject(e);}
    busy=true;dl.setAttribute('data-status','pending');ok.setAttribute('aria-busy','true');ok.disabled=true;
    Promise.resolve(r).then(function(keep){busy=false;if(keep!==false)close();},function(e){busy=false;dl.removeAttribute('data-status');ok.removeAttribute('aria-busy');ok.disabled=false;
      show(e&&e.message||'Something went wrong. Please try again.');var bad=e&&e.field&&root.querySelector('[data-k="'+e.field+'"]');if(bad){bad.setAttribute('aria-invalid','true');bad.focus();}});}
  function key(e){if(e.key==='Escape'&&!busy){e.preventDefault();e.stopImmediatePropagation();close();}
    else if(e.key==='Enter'&&e.target.matches&&e.target.matches('input[data-slot=input]')){e.preventDefault();submit();}
    else if(e.key==='Tab'){var f=[].slice.call(dl.querySelectorAll('input,select,button,[href]')).filter(function(x){return !x.disabled&&x.tabIndex>=0&&x.offsetParent!==null;});if(!f.length)return;
      var a=f[0],z=f[f.length-1];if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus();}}}
  ['pointerdown','mousedown'].forEach(function(ev){
    root.addEventListener(ev,function(e){e.stopPropagation();});
  });
  root.addEventListener('click',function(e){
    e.stopPropagation();
    var b=e.target.closest&&e.target.closest('[data-act],[data-slot="dialog-close-button"],[data-slot="dialog-close"]');
    if(b){
      e.preventDefault();
      var act=b.getAttribute('data-act');
      if(act==='cancel'||b.getAttribute('data-slot')==='dialog-close-button'||b.getAttribute('data-slot')==='dialog-close'){
        if(!busy)close();
      }else if(act==='ok'){
        submit();
      }
      return;
    }
    if(!e.target.closest('[data-slot="dialog-card"]')&&!busy){
      e.preventDefault();
      close();
    }
  });
  // the action stays off until every field has something in it
  function gate(){if(ok&&!busy)ok.disabled=inputs.some(function(i){return !i.value.trim();})||(o.valid?!o.valid(values()):false);}
  inputs.forEach(function(i){i.addEventListener('input',function(){i.removeAttribute('aria-invalid');gate();});});gate();
  addEventListener('keydown',key,true);
  requestAnimationFrame(function(){root.setAttribute('data-open','');var focus=root.querySelector('[role=radio][tabindex="0"],input:not([type=hidden])')||ok||dl;focus.focus({preventScroll:true});if(focus.matches('[role=radio]'))focus.parentNode.scrollTop=focus.offsetTop;});
  open={close:close,show:show,root:root};return open;};
})();
