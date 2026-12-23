(function(){
// Search data › the window that picks which Search Console property the workspace reads.
if(window.ttGscPick)return;
var d=document,box=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function label(s){return String(s).replace(/^sc-domain:/,'').replace(/^https?:\/\//,'').replace(/\/$/,'');}
function kind(s){return /^sc-domain:/.test(s)?'Domain property':'URL prefix';}
function open(sites,cur,save,src){
  var bing=src==='bing',provider=bing?'Bing Webmaster Tools':'Google Search Console';
  var selected=sites.indexOf(cur);
  var dialog=window.ttDialog3({guide:bing?'bing':'gsc',title:'Choose a site',icon:'/assets/usewok/integrations/v2/'+(bing?'bing':'search-console')+'.svg',
    text:sites.length?'Choose the '+provider+' property to read in this workspace.':'No verified sites found. Verify a site in '+provider+' first.',
    fields:sites.length?[{name:'site',label:'Verified site',value:sites[selected]||'',options:sites.map(function(s){return {value:s,label:s.replace(/^sc-domain:/,'')+(bing?'':' · '+kind(s))};}),hint:'Only this workspace will use the selected site.'}]:[],
    cta:sites.length?'Use this site':null,cancel:sites.length?'Cancel':'Close',onConfirm:function(values){return save(values.site);}});
  box=dialog.root;
}
// Right after Search Console is connected (and on every visit until a property is chosen), the window opens by itself:
// the workspace never reads a site it did not pick.
function wsId(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return w&&w.id;}
function tok(){return Promise.resolve(typeof window.ttToken==='function'?ttToken():null);}
var requestId=0,asked={};
async function check(force,src){var id=wsId();if(!id||(!force&&(asked[id]||box?.isConnected)))return;
 var seq=++requestId;src=src==='bing'?'bing':'google';
 try{await window.ttAuthReady;var t=await tok();if(!t)throw new Error('Sign in to choose a site.');
 var r=await fetch('/api/search-console?peek=1&src='+src+'&ws='+encodeURIComponent(id)+(force?'&force=1':''),{cache:'no-store',headers:{authorization:'Bearer '+t}});
 var v=await r.json();if(seq!==requestId||wsId()!==id)return;
 if(!force&&r.status===403){asked[id]=1;return;}if(v.error||!r.ok)throw new Error(v.error||'Properties unavailable.');if(!v.connected||!v.pick)return;
 asked[id]=1;open(v.sites||[],v.site||'',async function(site){if(wsId()!==id)throw new Error('Workspace changed.');
 var res=await fetch('/api/search-console',{method:'POST',cache:'no-store',headers:{authorization:'Bearer '+await tok(),'content-type':'application/json'},body:JSON.stringify({ws:id,site:site,src:src})});
 var j=await res.json();if(!res.ok)throw new Error(j.error||'The site could not be saved.');if(window.ttToast)ttToast('Now reading '+label(site));d.dispatchEvent(new CustomEvent('tt-gsc-site',{detail:{site:site,src:src}}));},src);
 }catch(e){if(seq===requestId&&window.ttToast)ttToast(e.message,{kind:'error'});}}
// waits for the workspace and the session, then checks; a workspace switch checks again
(function wait(n){if(wsId()&&typeof window.ttToken==='function'){check();var last=wsId();setInterval(function(){var id=wsId();if(id&&id!==last){last=id;check();}},2500);return;}if(n<80)setTimeout(function(){wait(n+1);},250);})(0);
window.ttGscPick={open:open,label:label,check:check};
})();
