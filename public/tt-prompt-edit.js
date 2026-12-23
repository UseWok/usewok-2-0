(function(){
// "Change prompt": one field holding the prompt word for word, like a password change. Saving stores the new wording
// on the workspace (PATCH /api/workspaces, prompt_edit); the next scan asks it.
if(window.ttPromptEdit)return;
var d=document,MAX=160;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ws(){return window.ttWS&&ttWS.cur&&ttWS.cur();}
function key(t){return String(t||'').trim().toLowerCase();}
function pending(t){var w=ws(),k=key(t);return ((w&&w.prompt_edits)||[]).filter(function(e){return key(e.from)===k;})[0]||null;}
// the wording to show for a tracked prompt: the saved change when there is one
function wording(t){var pe=pending(t);return pe&&!pe.removed&&pe.to?pe.to:t;}
function store(list){var w=ws();if(!w)return;w.prompt_edits=list||[];if(ttWS.save)ttWS.save();d.dispatchEvent(new CustomEvent('tt:prompt-edits',{detail:{workspace:w.id}}));}
function save(body){var w=ws();if(!w||!window.ttWorkspaceApi)return Promise.reject(new Error('Open a workspace first.'));
  body.id=w.id;return ttWorkspaceApi('PATCH',body).then(function(r){store(r.workspace&&r.workspace.prompt_edits);return r;});}
var IC={pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'};

function open(current,o){o=o||{};if(!window.ttDialog3||!current)return;var start=wording(current);
  var html='<div role=group data-slot=field data-orientation=vertical><label data-slot=field-label for=tt-pe-t>Prompt</label>'+
    '<input data-slot=input id=tt-pe-t data-k=prompt type=text maxlength='+MAX+' spellcheck=true autocomplete=off value="'+esc(start)+'"></div>';
  function clean(v){return String(v.prompt||'').trim().replace(/\s+/g,' ');}
  function valid(v){var t=clean(v);return t.length>=3&&key(t)!==key(start);}
  var dlg=ttDialog3({title:'Change prompt',html:html,cta:'Save',valid:valid,
    onConfirm:function(v){var t=clean(v);
      if(!valid(v))return Promise.reject(Object.assign(new Error(t.length<3?'Write at least 3 characters.':'Change the prompt before saving.'),{field:'prompt'}));
      return save({prompt_edit:{from:current,to:t}}).then(function(){if(window.ttToast)ttToast('Prompt updated',{name:t,icon:IC.ok});if(o.onSaved)o.onSaved(t);});}});
  var inp=dlg.root.querySelector('#tt-pe-t');
  requestAnimationFrame(function(){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);});}

window.ttPromptEdit={open:open,pending:pending,wording:wording,icon:IC.pen};
})();
