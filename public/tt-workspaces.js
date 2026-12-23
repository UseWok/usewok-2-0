(function(){
var revision=0;
function api(method,body){return fetch('/api/workspaces',{method:method,headers:{authorization:'Bearer '+ttToken(),'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'}).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to update workspace');return v;});});}
function apply(rows){if(!window.ttWS)return;var list=ttWS.list(),old=ttWS.cur(),match=rows.find(function(w){return window.ttUrlSlug&&w.slug===window.ttUrlSlug;})||rows.find(function(w){return old&&w.id===old.id;})||rows[0];window.ttUrlSlug=null;if(!match)return;
var next=rows.map(function(w){var saved=list.find(function(entry){return entry.id===w.id;});var brand=Object.assign({},saved&&saved.brand);if(Array.isArray(w.tracked_competitors))brand.competitors=w.tracked_competitors;if(Array.isArray(w.scan_prompts))brand.scan_prompts=w.scan_prompts;return {id:w.id,slug:w.slug||w.id,name:w.name,logo:saved&&saved.logo,brand:brand,role:w.role,prompt_edits:Array.isArray(w.prompt_edits)?w.prompt_edits:[],agent_settings:w.agent_settings||{}};});
ttWS.replace(next,match.id);}
function init(){window.ttWorkspaceApi=api;
var pending=false;
function create(e){var t=e.target,button=t&&t.closest&&t.closest('[data-testid="create workspace submit"]');if(e.type==='submit'?t.id!=='create-workspace-form':!button)return;e.preventDefault();e.stopImmediatePropagation();if(pending)return;var input=document.getElementById('create-workspace-name'),name=input&&input.value.trim();if(!name)return;pending=true;if(button)button.disabled=true;
api('POST',{name:name}).then(function(v){var w=v.workspace;revision++;ttWS.replace([{id:w.id,name:w.name,slug:w.slug||w.id}].concat(ttWS.list().filter(function(row){return row.id!==w.id;})),w.id);input.value='';var submit=button||document.querySelector('[data-testid="create workspace submit"]');if(submit)submit.disabled=true;if(window.ttGo)ttGo({modal:null});if(window.ttWsLoad)ttWsLoad();}).catch(function(err){alert(err.message);if(button)button.disabled=false;}).finally(function(){pending=false;});}
document.addEventListener('click',create,true);document.addEventListener('submit',create,true);
window.ttDeleteWorkspace=function(w){return api('DELETE',{id:w.id,confirm:w.name}).then(function(){location.replace('/workspace');});};
window.ttDeleteAccount=function(email){return fetch('/api/account/deletion',{method:'POST',headers:{authorization:'Bearer '+ttToken(),'content-type':'application/json'},body:JSON.stringify({confirm:email})}).then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'Unable to delete account');return window.ttAccountDeleted();});});};
}
if(window.ttAuthReady)window.ttWorkspacesReady=window.ttAuthReady.then(function(access){if(!access||access.redirect||!ttToken())return;
  var version=revision,data=api('GET').catch(function(){return null;});
  var dom=document.readyState==='loading'?new Promise(function(resolve){document.addEventListener('DOMContentLoaded',resolve,{once:true});}):Promise.resolve();
  return dom.then(function(){init();return data;}).then(function(v){if(v&&version===revision)apply(v.workspaces);});
},function(){});
})();