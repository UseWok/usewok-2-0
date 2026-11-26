// Settings → Security: the account's real UseWok sessions (no sample rows), real email,
// Revoke one session (with confirmation naming its device) and Revoke others.
(function(){var d=document;
function tok(){try{if(window.ttToken)return ttToken();for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var r=localStorage.getItem(k)||'';if(r.indexOf('base64-')===0)r=atob(r.slice(7));var o=JSON.parse(r);if(o&&o.access_token)return o.access_token;}}}catch(e){}return '';}
function api(body){var t=tok();if(!t)return Promise.reject(new Error('signed out'));
  return fetch('/api/account/sessions',{method:body?'POST':'GET',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'failed');return j;});});}
function ago(iso){var t=Date.parse(iso||'');if(!t)return '—';var m=Math.max(1,Math.round((Date.now()-t)/60000));return m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago';}
var table,body,tplCur,tplOther,others,cancelCls,dangerCls;
function setup(){table=d.querySelector('table[aria-label="UseWok sessions"]');if(!table||table.__tt)return !!table;table.__tt=1;
  body=table.querySelector('tbody');var rows=body?body.querySelectorAll('tr'):[];if(!rows.length)return false;
  tplCur=rows[0].cloneNode(true);tplOther=(rows[1]||rows[0]).cloneNode(true);
  var rb=tplOther.querySelector('button');dangerCls=rb?rb.className:'';var cb=tplCur.querySelector('button');cancelCls=cb?cb.className:'';
  body.textContent='';
  var row=d.getElementById('settings-security-sessions-revoke-others');others=row&&row.querySelector('button');
  if(others)others.addEventListener('click',function(){others.disabled=true;api({revoke:'others'}).then(render).catch(function(){}).then(function(){others.disabled=false;load();});});
  body.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-revoke]');if(b)confirmRevoke(b.getAttribute('data-revoke'),b.getAttribute('data-device'));});
  return true;}
function render(j){if(!body)return;var em=d.querySelector('#settings-security-email span>span');if(em&&j.email)em.textContent=j.email;
  body.textContent='';var list=j.sessions||[],n=0;
  list.forEach(function(s){var tr=(s.current?tplCur:tplOther).cloneNode(true);tr.removeAttribute('data-state');var td=tr.querySelectorAll('td');
    var lab=td[0]&&td[0].querySelector('span');if(lab){var last=lab.lastChild;if(last&&last.nodeType===3)last.nodeValue=s.device;else lab.appendChild(d.createTextNode(s.device));}
    if(td[1])td[1].textContent=s.ip||'—';
    var badge=td[2]&&td[2].querySelector('[data-slot=badge]');if(badge)badge.textContent=s.current?'Current':ago(s.lastActivity);
    var b=td[3]&&td[3].querySelector('button');if(b){if(s.current){b.disabled=true;b.textContent='Current';}else{b.disabled=false;b.textContent='Revoke';b.setAttribute('data-revoke',s.id);b.setAttribute('data-device',s.device);if(!s.current)n++;}}
    body.appendChild(tr);});
  if(others)others.disabled=!n;}
function load(){if(!setup())return;api().then(render).catch(function(){});}
var dlg=null;
function confirmRevoke(id,device){if(dlg)dlg.remove();
  dlg=d.createElement('div');dlg.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.32)';
  dlg.innerHTML='<div role=alertdialog aria-modal=true aria-labelledby=tt-rv-t style="width:min(400px,calc(100% - 32px));padding:4px;border-radius:16px;background:var(--popover,var(--background));color:var(--foreground);box-shadow:0 12px 40px rgba(0,0,0,.18)">'+
    '<div style="border-radius:12px;border:1px solid var(--border);padding:20px;background:var(--background)"><h2 id=tt-rv-t style="margin:0;font-size:16px;line-height:22px;font-weight:600">Revoke this UseWok session?</h2><p style="margin:6px 0 0;font-size:13px;line-height:20px;color:var(--muted-foreground)"></p></div>'+
    '<div style="display:flex;justify-content:flex-end;gap:8px;padding:12px 12px 8px"><button type=button data-x></button><button type=button data-ok></button></div></div>';
  dlg.querySelector('p').textContent='This will sign '+(device||'this device')+' out of this UseWok app.';
  var x=dlg.querySelector('[data-x]'),ok=dlg.querySelector('[data-ok]');x.className=cancelCls;ok.className=dangerCls;x.disabled=false;
  [x,ok].forEach(function(b){b.style.height='36px';b.style.padding='0 12px';b.style.borderRadius='8px';b.style.fontSize='12px';b.style.fontWeight='500';});
  x.textContent='Cancel';ok.textContent='Revoke';
  function close(){if(dlg){dlg.remove();dlg=null;}d.removeEventListener('keydown',esc);}function esc(e){if(e.key==='Escape')close();}
  x.addEventListener('click',close);dlg.addEventListener('click',function(e){if(e.target===dlg)close();});d.addEventListener('keydown',esc);
  ok.addEventListener('click',function(){ok.disabled=true;api({revoke:id}).then(function(j){render(j);close();}).catch(function(){ok.disabled=false;});});
  d.body.appendChild(dlg);x.focus();}
function start(){load();
  // refresh when the Security section is opened again (no global observer: keeps the workspace fast)
  d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a,[role=tab],[role=menuitem]');if(b&&/^\s*Security\s*$/.test(b.textContent||''))setTimeout(load,50);},true);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();
