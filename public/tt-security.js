// Settings → Security: original reference rows and dialogs, connected only to real account sessions.
(function(){var d=document;
function tok(){try{if(window.ttToken)return ttToken();for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i)||'';if(/^sb-.+-auth-token$/.test(k)){var r=localStorage.getItem(k)||'';if(r.indexOf('base64-')===0)r=atob(r.slice(7));var o=JSON.parse(r);if(o&&o.access_token)return o.access_token;}}}catch(e){}return '';}
function api(body){var t=tok();if(!t)return Promise.reject(new Error('signed out'));
  return fetch('/api/account/sessions',{method:body?'POST':'GET',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store'}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'failed');return j;});});}
function ago(iso){var t=Date.parse(iso||'');if(!t)return '—';var m=Math.max(1,Math.round((Date.now()-t)/60000));return m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago';}
var table,body,tplCur,tplOther,others,one,all,oneConfirm,allConfirm;
function closeDialog(portal){if(!portal)return;portal.style.display='none';var x=portal.querySelector('[data-slot=dialog-close]');if(x)x.click();}
function ask(o){if(window.ttConfirm){ttConfirm(o);return;}if(window.confirm(o.title+'\n'+o.text))o.onConfirm&&o.onConfirm();}
function setup(){table=d.querySelector('table[aria-label="UseWok sessions"]');if(!table||table.__tt)return !!table;table.__tt=1;
  body=table.querySelector('tbody');var rows=body?body.querySelectorAll('tr'):[],curTemplate=d.getElementById('uw-session-current'),otherTemplate=d.getElementById('uw-session-other');
  if(curTemplate){tplCur=curTemplate.content.firstElementChild.cloneNode(true);tplOther=(otherTemplate||curTemplate).content.firstElementChild.cloneNode(true);}else{if(!rows.length)return false;tplCur=rows[0].cloneNode(true);tplOther=(rows[1]||rows[0]).cloneNode(true);}
  var row=d.getElementById('settings-security-sessions-revoke-others');others=row&&row.querySelector('button');
  one=d.getElementById('tt-portal-settings-revoke-one');all=d.getElementById('tt-portal-settings-revoke-all');
  oneConfirm=one&&one.querySelector('[data-variant=destructive]');allConfirm=all&&all.querySelector('[data-variant=destructive]');
  d.addEventListener('click',function(e){
    var allBtn=e.target.closest&&e.target.closest('#settings-security-sessions-revoke-others button');
    var cell=e.target.closest&&e.target.closest('table[aria-label="UseWok sessions"] td button');
    var oneBtn=e.target.closest&&e.target.closest('button[data-revoke]');
    if(!oneBtn&&cell&&/^\s*Revoke\s*$/i.test(cell.textContent||''))oneBtn=cell;
    if(oneBtn&&!oneBtn.disabled){e.preventDefault();e.stopPropagation();closeDialog(one);closeDialog(all);
      var id=oneBtn.getAttribute('data-revoke'),device=oneBtn.getAttribute('data-device')||'this device';
      ask({title:'Revoke this session?',text:'This will sign '+device+' out of UseWok.',note:'That device will need to sign in again.',cta:'Revoke session',onConfirm:function(){if(!id)return;api({revoke:id}).then(render).catch(function(err){alert(err.message||'Could not revoke this session.');});}});return;}
    if(!allBtn||allBtn.disabled)return;e.preventDefault();e.stopPropagation();closeDialog(one);closeDialog(all);
    ask({title:'Revoke other sessions?',text:'Every other device signed in to this account will be signed out.',note:'This device stays signed in.',cta:'Revoke sessions',onConfirm:function(){api({revoke:'others'}).then(render).catch(function(err){alert(err.message||'Could not revoke the other sessions.');});}});
  },true);
  body.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-revoke]');if(!b||!one||window.ttConfirm)return;
    one.setAttribute('data-session',b.getAttribute('data-revoke'));var p=one.querySelector('[data-slot=dialog-description]');if(p)p.textContent='This will sign '+(b.getAttribute('data-device')||'this device')+' out of this UseWok app.';});
  if(oneConfirm)oneConfirm.addEventListener('click',function(){var id=one.getAttribute('data-session');if(!id)return;oneConfirm.disabled=true;api({revoke:id}).then(function(j){render(j);closeDialog(one);}).catch(function(){}).finally(function(){oneConfirm.disabled=false;});});
  if(allConfirm)allConfirm.addEventListener('click',function(){allConfirm.disabled=true;api({revoke:'others'}).then(function(j){render(j);closeDialog(all);}).catch(function(){}).finally(function(){allConfirm.disabled=false;load();});});
  return true;}
function render(j){if(!body)return;var em=d.querySelector('#settings-security-email .break-words.text-caption.text-foreground span');if(em&&j.email)em.textContent=j.email;
  body.textContent='';var list=j.sessions||[],n=0;
  list.forEach(function(s){var tr=(s.current?tplCur:tplOther).cloneNode(true);tr.removeAttribute('data-state');var td=tr.querySelectorAll('td');
    var lab=td[0]&&td[0].querySelector('span');if(lab){var last=lab.lastChild;if(last&&last.nodeType===3)last.nodeValue=s.device;else lab.appendChild(d.createTextNode(s.device));}
    if(td[1])td[1].textContent=s.ip||'—';
    var badge=td[2]&&td[2].querySelector('[data-slot=badge]');if(badge)badge.textContent=s.current?'Current':ago(s.lastActivity);
    var b=td[3]&&td[3].querySelector('button');if(b){b.removeAttribute('data-revoke');b.removeAttribute('data-device');if(s.current){b.disabled=true;b.textContent='Current';}else{b.disabled=false;b.textContent='Revoke';b.setAttribute('data-revoke',s.id);b.setAttribute('data-device',s.device);n++;}}
    body.appendChild(tr);});
  if(others)others.disabled=!n;}
function load(){if(!setup())return;api().then(render).catch(function(){});}
function start(){load();d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a,[role=tab],[role=menuitem]');if(b&&/^\s*Security\s*$/.test(b.textContent||''))setTimeout(load,50);},true);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();