(function(){
// Settings → Integrations: marks the workspace's connected platforms (moved into "Connected"), and opens the
// connect window (ttDialog3) or the one-click approval for each tile. Everything is read from /api/integrations.
var d=document,state={list:[],canManage:true,loaded:false},cat=null,ws=null;
function pane(){return d.querySelector('[data-tt-int3]');}
function catalog(){if(!cat){try{cat=JSON.parse((d.getElementById('tt-int3-catalog')||{}).textContent||'[]');}catch(e){cat=[];}}return cat;}
function spec(id){return catalog().filter(function(p){return p.id===id;})[0];}
function curWs(){return (window.ttWS&&ttWS.cur&&ttWS.cur())||null;}
function token(){return typeof window.ttToken==='function'?ttToken():null;}
function toast(m,err){if(window.ttToast)ttToast(m,err?{kind:'error'}:{});}
function api(method,body){var w=curWs(),t=token();if(!w||!t)return Promise.reject(new Error('Sign in again to manage integrations.'));
  var o={method:method,cache:'no-store',headers:{authorization:'Bearer '+t}};
  if(body){o.headers['content-type']='application/json';o.body=JSON.stringify(Object.assign({ws:w.id},body));}
  return fetch('/api/integrations'+(method==='GET'?'?pane=1&ws='+encodeURIComponent(w.id):''),o).then(function(r){return r.json().catch(function(){return {};}).then(function(v){
    if(!r.ok){var e=new Error(v.error||'Integrations are unavailable right now.');e.status=r.status;throw e;}return v;});});}
function since(iso){var t=new Date(iso);return isNaN(t)?'':t.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});}

// connected tiles move to the top section, the others go back to their own section in catalog order
function render(){var p=pane();if(!p)return;var on={};state.list.forEach(function(i){on[i.provider]=i;});
  var top=p.querySelector('[data-int-grid=connected]');
  [].slice.call(p.querySelectorAll('.tt-i3')).forEach(function(t){var id=t.getAttribute('data-int'),i=on[id];
    if(!t.__home){t.__home=t.parentNode;t.__next=t.nextElementSibling;}
    t.querySelector('.tt-i3__sub').textContent=i?(i.account||'Connected'):t.getAttribute('data-sub');
    var paused=!i&&state.paused?.includes(id);t.disabled=!!paused;
    t.querySelector('.tt-i3__cta').textContent=i?'Manage':paused?'Paused':'Connect';
    t.setAttribute('aria-label',(i?'Manage ':'Connect ')+t.getAttribute('data-name'));
    if(i){t.setAttribute('data-on','');if(t.parentNode!==top)top.appendChild(t);}
    else{t.removeAttribute('data-on');if(t.parentNode===top)t.__home.insertBefore(t,t.__next&&t.__next.parentNode===t.__home?t.__next:null);}});
  // the connected section follows the connection order
  state.list.forEach(function(i){var t=top.querySelector('[data-int="'+i.provider+'"]');if(t)top.appendChild(t);});
  p.querySelector('[data-int-group=connected]').hidden=!state.list.length;
  [].slice.call(p.querySelectorAll('[data-int-group]:not([data-int-group=connected])')).forEach(function(g){g.hidden=!g.querySelector('.tt-i3');});}
var requestId=0;
function load(){var w=curWs();if(!w||!token())return;var key=w.id,seq=++requestId;if(ws!==key){state.list=[];state.canManage=false;state.loaded=false;render();}ws=key;
  api('GET').then(function(v){if(seq!==requestId||ws!==key||curWs()?.id!==key)return;
    var current=pane()||d.querySelector('#tt-portal-settings-integrations [data-slot=settings-pane]');
    if(v.pane&&current&&!current.querySelector('[data-int="hashnode"]'))current.outerHTML=v.pane;
    cat=v.catalog||null;state.list=v.integrations||[];state.paused=v.paused||[];state.canManage=v.canManage!==false;state.loaded=true;render();},function(e){if(seq===requestId&&ws===key)toast(e.message,true);});}

function connect(t){var id=t.getAttribute('data-int'),name=t.getAttribute('data-name'),img=t.querySelector('.tt-i3__logo img');
  if(!state.canManage){toast('Only workspace owners and admins can connect integrations.',true);return;}
  // Approval screens return to the published site, whose session is separate from the editor preview:
  // from anywhere else the connection is started on the published site, in a new tab.
  var LIVE=pane()?.dataset.integrationOrigin;
  if(LIVE && location.origin!==LIVE && id!=='linkedin' && spec(id)?.group!=='cms'){var tab=window.open(LIVE+'/workspace?int_start='+encodeURIComponent(id),'_blank');
    if(tab){tab.opener=null;toast(name+' opens on your live site to finish connecting.');}else toast('Allow pop-ups to connect '+name+'.',true);return;}
  function goUrl(u){
    if(window.self!==window.top){
      try{window.top.location.href=u;}catch(e){window.open(u,'_blank');}
    }else{
      location.assign(u);
    }
  }
  if(t.getAttribute('data-mode')==='oauth'){
    if(t.getAttribute('aria-busy'))return;
    var target=curWs()?.id;
    t.setAttribute('aria-busy','true');
    return api('POST',{provider:id,action:'connect',lang:location.pathname.split('/')[1]}).then(function(v){
      if(curWs()?.id!==target)return;
      if(!v.url)throw new Error('No approval link was returned.');
      if(window.self===window.top)return location.assign(v.url);
      ttDialog3({guide:id,title:name,text:'Open the secure approval page in a new tab.',cta:'Continue',onConfirm:function(){var tab=window.open(v.url,'_blank');if(!tab)throw new Error('Allow pop-ups and try again.');tab.opener=null;window.addEventListener('focus',load,{once:true});}});
    }).catch(function(e){ttDialog3({guide:id,title:name,icon:img?.src,text:e.message,cancel:'Close'});}).finally(function(){t.removeAttribute('aria-busy');});}
  var s=spec(id),formWorkspace=curWs()?.id;if(!s)return;
  ttDialog3({guide:id,title:name,icon:img&&img.getAttribute('src'),mono:img&&img.classList.contains('tt-i3-mono'),text:s.text,fields:s.fields,wide:s.fields.length>2,cta:'Connect',
    onConfirm:function(values){
      if(!formWorkspace||formWorkspace!==curWs()?.id)throw new Error('Workspace changed. Reopen this connection.');
      return api('POST',{provider:id,values:values}).then(function(v){
        if(formWorkspace!==curWs()?.id)return;
        if(id==='webflow'&&v.choices){
          ttDialog3({guide:id,title:'Webflow',text:'Choose the collection field for your article.',fields:[{name:'bodyField',label:'Rich Text field',value:'',options:v.choices}],cta:'Connect',onConfirm:function(choice){
            if(formWorkspace!==curWs()?.id)throw Error('Workspace changed. Reopen this connection.');
            return api('POST',{provider:id,values:values,webflowField:choice.bodyField}).then(function(saved){if(formWorkspace!==curWs()?.id)return;state.list=saved.integrations||[];render();toast(name+' connected');});
          }});return false;
        }
        if(v.redirectUrl){
          goUrl(v.redirectUrl);
          return false;
        }
        state.list=v.integrations||[];
        render();
        toast(name+' connected');
        if(id==='bing')window.ttGscPick?.check(true,'bing');
      });
    }});}
function manage(t){var id=t.getAttribute('data-int'),name=t.getAttribute('data-name'),img=t.querySelector('.tt-i3__logo img'),i=state.list.filter(function(x){return x.provider===id;})[0];if(!i)return;
  var who=i.account?'Connected to '+i.account:'Connected';
  var search=id==='gsc'||id==='bing',manageWorkspace=curWs()?.id;
  ttDialog3({guide:id,html:search&&state.canManage?'<button type="button" class="tt-d3__btn" data-act="select-site" data-variant="secondary">Choose a site</button>':'',title:name,icon:img&&img.getAttribute('src'),mono:img&&img.classList.contains('tt-i3-mono'),text:who+(i.connectedAt?' since '+since(i.connectedAt):'')+(search?'. Disconnecting stops new reports from this account.':'. Disconnecting removes access. Existing publications stay online.'),
    cancel:'Close',cta:state.canManage?'Disconnect':null,variant:'danger',
    onConfirm:function(){if(manageWorkspace!==curWs()?.id)throw new Error('Workspace changed. Reopen this connection.');return api('POST',{provider:id,action:'disconnect'}).then(function(v){if(manageWorkspace!==curWs()?.id)return;state.list=v.integrations||[];render();toast(name+' disconnected');});}});
  if(search){var choose=d.querySelector('.tt-d3:last-of-type [data-act=select-site]')||d.querySelector('[data-act=select-site]');if(choose)choose.onclick=function(){choose.closest('.tt-d3').querySelector('[data-act=cancel]').click();ttGscPick.check(true,id==='bing'?'bing':'google');};}}
d.addEventListener('tt-gsc-site',load);

d.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-tt-int3] .tt-i3');if(!t||!window.ttDialog3)return;e.preventDefault();
  if(t.hasAttribute('data-on'))manage(t);else connect(t);});
// the list is read each time the window opens, and again when the workspace changes
// back from a platform's approval screen: the outcome is shown once and the address is cleaned
// opens Settings → Integrations, then runs cb once it is visible
function openPane(cb){var n=0;(function reopen(){var nav=[].filter.call(d.querySelectorAll('[data-testid="settings dialog nav integrations"]'),function(b){return b.offsetParent;})[0];
    if(nav){nav.click();if(cb)cb();return;}var s=d.querySelector('[data-testid="account menu settings"]');if(s&&n%5===0)s.click();if(n++<40)setTimeout(reopen,150);})();}
function outcome(){var q=new URLSearchParams(location.search),ok=q.get('int_ok'),bad=q.get('int_err'),go=q.get('int_start'),msg=q.get('msg');if(!ok&&!bad&&!go)return;
  ['int_ok','int_err','msg','int_start'].forEach(function(k){q.delete(k);});history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash);
  // started from the editor preview: open the tile's connect flow as soon as the list is loaded
  if(go){openPane(function(){var n=0;(function tap(){var t=d.querySelector('[data-tt-int3] .tt-i3[data-int="'+go.replace(/[^\w-]/g,'')+'"]');
    if(t&&state.loaded){if(!t.hasAttribute('data-on'))connect(t);return;}if(n++<60)setTimeout(tap,150);})();});return;}
  var t=d.querySelector('[data-tt-int3] .tt-i3[data-int="'+(ok||bad).replace(/[^\w-]/g,'')+'"]'),name=(t&&t.getAttribute('data-name'))||'Integration';
  setTimeout(function(){toast(ok?name+' connected':name+': '+(msg||'the connection failed.'),!ok);},400);
  // Search Console: the property to read is picked right away
  if(ok==='gsc')(function pickSite(n){if(window.ttGscPick&&ttGscPick.check&&window.ttWS&&ttWS.cur&&ttWS.cur()){ttGscPick.check(true);return;}if(n<60)setTimeout(function(){pickSite(n+1);},250);})(0);
  // reopen Settings → Integrations so the visitor lands where the connection started
  openPane();}
function start(){outcome();var portal=d.getElementById('tt-portal-settings-integrations');if(!portal)return;var visible=false;
  function refresh(){var o=portal.style.display!=='none';if(o&&(!visible||ws!==((curWs()||{}).id)))load();visible=o;}
  new MutationObserver(refresh).observe(portal,{attributes:true,attributeFilter:['style']});refresh();
  window.addEventListener('pageshow',function(e){if(e.persisted&&visible)load();});
  d.addEventListener('visibilitychange',function(){if(!d.hidden&&visible)load();});}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();
