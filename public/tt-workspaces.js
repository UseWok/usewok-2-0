(function(){
function init(){if(!window.ttWS||!window.ttToken||!ttToken())return;
function api(method,body){return fetch('/api/workspaces',{method:method,headers:{authorization:'Bearer '+ttToken(),'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'}).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to update workspace');return v;});});}
function apply(rows){var list=ttWS.list(),old=ttWS.cur(),match=rows.filter(function(w){return w.id===old.id;})[0]||rows[0];if(!match)return;var same=old.id===match.id;old.id=match.id;old.slug=match.slug||match.id;old.name=match.name;
list.splice.apply(list,[0,list.length].concat(rows.map(function(w){return {id:w.id,slug:w.slug||w.id,name:w.name};})));var state={list:list,cur:match.id,def:null};localStorage.setItem('tt-ws',JSON.stringify(state));ttWS.save();if(window.ttLangUrl)ttLangUrl();if(!same)location.replace('/workspace');}
window.ttWorkspaceApi=api;
api('GET').then(function(v){apply(v.workspaces);}).catch(function(){});
var pending=false;
function create(e){var t=e.target,button=t&&t.closest&&t.closest('[data-testid="create workspace submit"]');if(e.type==='submit'?t.id!=='create-workspace-form':!button)return;e.preventDefault();e.stopImmediatePropagation();if(pending)return;var input=document.getElementById('create-workspace-name'),name=input&&input.value.trim();if(!name)return;pending=true;if(button)button.disabled=true;
api('POST',{name:name}).then(function(){location.replace('/workspace');}).catch(function(err){alert(err.message);pending=false;if(button)button.disabled=false;});}
document.addEventListener('click',create,true);document.addEventListener('submit',create,true);
window.ttDeleteWorkspace=function(w){return api('DELETE',{id:w.id,confirm:w.name}).then(function(){location.replace('/workspace');});};
window.ttDeleteAccount=function(email){return fetch('/api/account/deletion',{method:'POST',headers:{authorization:'Bearer '+ttToken(),'content-type':'application/json'},body:JSON.stringify({confirm:email})}).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to delete account');return window.ttAccountDeleted();});});};
}
if(window.ttAuthReady)window.ttAuthReady.then(function(){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();});
})();