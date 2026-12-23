(function(){
// Explorer › prompt › Search data: the site's real clicks and impressions from Google Search Console, or Bing Webmaster
// (picked in the header). Until the source is connected, a dark gate asks to connect it and starts the connection.
if(window.ttPdGsc)return;
var d=document,L='/assets/usewok/integrations/v2/',cache={},
  SRC={google:{n:'Google Search',full:'Google Search Console',p:'gsc',logo:L+'search-console.svg'},bing:{n:'Bing',full:'Bing Webmaster Tools',p:'bing',logo:L+'bing.svg'}},
  st={src:'google',days:28,show:{clicks:true,impressions:true},all:false},host=null,ro=null;
function P(){return window.ttGscParts;}
function esc(s){return P().esc(s);}
function ws(){var w=window.ttWS&&ttWS.cur&&ttWS.cur();return w&&w.id;}
function tok(){return Promise.resolve(typeof window.ttToken==='function'?ttToken():null).then(function(t){if(!t)throw new Error('Sign in again to see your search data.');return t;});}
function get(){var k=ws()+'|'+st.src+'|'+st.days;if(cache[k]&&Date.now()-cache[k].t<3e5)return Promise.resolve(cache[k].v);
  return tok().then(function(t){return fetch('/api/search-console?ws='+encodeURIComponent(ws())+'&src='+st.src+'&days='+st.days,{cache:'no-store',headers:{authorization:'Bearer '+t}});})
    .then(function(r){return r.json().then(function(v){if(!r.ok)throw new Error(v.error||'The search data could not be read.');cache[k]={v:v,t:Date.now()};return v;});});}
function toast(t,bad){if(window.ttToast)ttToast(t,bad?{tone:'error'}:undefined);}

// ---------- connecting ----------
function go(u){if(window.self!==window.top){try{window.top.location.href=u;}catch(e){window.open(u,'_blank');}}else location.assign(u);}
function post(body){return tok().then(function(t){return fetch('/api/integrations',{method:'POST',cache:'no-store',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(Object.assign({ws:ws()},body))});})
  .then(function(r){return r.json().catch(function(){return {};}).then(function(v){if(!r.ok)throw new Error(v.error||'The connection could not start.');return v;});});}
function connect(btn){var s=SRC[st.src];
  if(st.src==='bing'){if(!window.ttDialog3)return;ttDialog3({guide:'bing',title:s.full,icon:s.logo,text:'Bing powers Copilot answers. Add the API key from Bing Webmaster Tools (Settings \u2192 API access).',cta:'Connect',wide:false,
    fields:[{name:'key',label:'API key',type:'password',placeholder:'32 characters',secret:true}],
    onConfirm:function(values){return post({provider:'bing',values:values}).then(function(){cache={};toast('Bing Webmaster connected');paint();window.ttGscPick?.check(true,'bing');});}});return;}
  // the Google approval screen returns to the published site, whose session is separate from the editor preview
  var LIVE=d.querySelector('[data-integration-origin]')?.dataset.integrationOrigin;
  if(LIVE && location.origin!==LIVE){var tab=window.open(LIVE+'/workspace?int_start=gsc','_blank');if(tab){tab.opener=null;toast('Search Console opens on your live site to finish connecting.');}else toast('Allow pop-ups to connect Search Console.',true);return;}
  btn.disabled=true;post({provider:'gsc',action:'connect'}).then(function(v){if(v.url)go(v.url);},function(e){btn.disabled=false;toast(e.message,true);});}
function gate(v){var s=SRC[st.src];
  return '<div class=tt-gsc-gate><div class=tt-gsc-ghost aria-hidden=true><i></i><span><i></i><i></i></span><span><i></i><i></i></span></div>'+
    '<div class=tt-gsc-gc role=dialog aria-label="Connect '+esc(s.full)+'"><span class=tt-gsc-glogo><img src="'+s.logo+'" alt=""></span><h3>Connect '+esc(s.full)+'</h3>'+
    '<p>See the clicks and impressions your site earns, by page, country and device, next to what AI assistants say about you.</p>'+
    '<button type=button class=tt-gsc-cta data-gsc=connect>Connect '+esc(s.n)+'</button><small>Read-only access. Disconnect any time in Settings \u203a Integrations.</small></div></div>';}

// ---------- the page ----------
function head(v){var s=SRC[st.src];
  var chg=v&&v.data&&v.data.site&&(v.data.sites||[]).length>0;
  return '<div class=tt-gsc-hd><div class=tt-gsc-ht><h2>Search performance</h2><p>'+(v&&v.data&&v.data.site?esc(String(v.data.site).replace(/^sc-domain:/,'').replace(/^https?:\/\//,'').replace(/\/$/,''))+' \u00b7 '+esc(fmtRange(v.data))+(chg?' <button type=button class=tt-gsc-chg data-gsc=pick>Change site</button>':''):'Real clicks and impressions from '+esc(s.full))+'</p></div>'+
    '<div class=tt-gsc-seg role=radiogroup aria-label="Source">'+Object.keys(SRC).map(function(k){var o=SRC[k],c=v&&v.connected&&v.connected[k];return '<button type=button role=radio data-gsc-src='+k+' aria-checked='+(st.src===k)+'><img src="'+o.logo+'" alt="">'+o.n+(c?'':'<i title="Not connected"></i>')+'</button>';}).join('')+'</div>'+
    '<div class=tt-gsc-seg role=radiogroup aria-label="Period">'+[[7,'7 days'],[28,'28 days'],[90,'3 months']].map(function(x){return '<button type=button role=radio data-gsc-days='+x[0]+' aria-checked='+(st.days===x[0])+'>'+x[1]+'</button>';}).join('')+'</div></div>';}
function fmtRange(v){var o={month:'short',day:'numeric',timeZone:'UTC'},a=new Date(v.from+'T00:00:00Z'),b=new Date(v.to+'T00:00:00Z');return a.toLocaleDateString('en-US',o)+' \u2013 '+b.toLocaleDateString('en-US',o);}
function kpis(v){var D=v.data,c=0,i=0,pw=0,pn=0;D.daily.forEach(function(x){c+=x.clicks;i+=x.impressions;});(D.queries||[]).forEach(function(q){pw+=q.position*q.impressions;pn+=q.impressions;});
  var pr=D.previous,delta=function(now,was,inv){if(!was)return '';var x=(now-was)/was*100,up=inv?x<=0:x>=0;return '<span class=tt-gsc-dl data-t='+(up?'up':'down')+'>'+(x>=0?'+':'')+x.toFixed(x>-10&&x<10?1:0)+'%</span>';};
  var ctr=i?c/i:0,pos=pn?pw/pn:0,F=window.ttGscChart.fmt;
  var T=[['clicks','Clicks','c',F(c),delta(c,pr&&pr.clicks)],['impressions','Impressions','i',F(i),delta(i,pr&&pr.impressions)],[null,'Average CTR','',(ctr*100).toFixed(1)+'%',pr?delta(ctr,pr.ctr):''],[null,'Average position','',pos?pos.toFixed(1):'\u2014',pr&&pr.position?delta(pos,pr.position,true):'']];
  return '<div class=tt-gsc-kp>'+T.map(function(t){var on=t[0]&&st.show[t[0]];return '<'+(t[0]?'button type=button data-gsc-ser='+t[0]+' aria-pressed='+!!on:'div')+' class=tt-gsc-k data-s="'+t[2]+'"><span class=tt-gsc-kl>'+(t[0]?'<i class=tt-gsc-cb></i>':'')+t[1]+'</span><span class=tt-gsc-kv><b>'+t[3]+'</b>'+t[4]+'</span></'+(t[0]?'button':'div')+'>';}).join('')+'</div>';}
function dash(v){var D=v.data,X=P();
  return head(v)+'<section class="tt-gsc-card tt-gsc-main">'+kpis(v)+'<div class=tt-gsc-chart data-gsc-chart></div></section>'+
    (v.src==='bing'?'<p class=tt-gsc-none>Bing returned '+D.daily.length+' daily reports for this period. Pages and queries use Bing’s own reporting window.</p>':'')+'<div class=tt-gsc-row>'+X.pages(D)+X.devices(D)+'</div><div class=tt-gsc-row>'+X.countries(D)+X.queries(D)+'</div>'+X.findings(v.findings)+'<div data-gsc-table>'+X.table(D,st.all)+'</div>';}
function charts(v){if(!host||!v||!v.data)return;var c=host.querySelector('[data-gsc-chart]');if(c)ttGscChart.draw(c,v.data.daily,st.show);var m=host.querySelector('[data-gsc-map]');if(m&&!m.firstChild)ttGscMap.render(m,v.data.countries);}
function msg(t,s){return '<div class=tt-gsc-msg role=status><b>'+esc(t)+'</b><span>'+esc(s)+'</span></div>';}
function skel(){return '<div class=tt-gsc-load aria-busy=true><i class=a></i><span><i></i><i></i></span><span><i></i><i></i></span></div>';}
var last=null;
// the Search Console property this workspace reads, picked in a window (never guessed)
function pick(v){if(window.ttGscPick)ttGscPick.check(true,st.src);}
function paint(){if(!host)return;const workspace=ws();var me=host;me.innerHTML=head(null)+skel();
  get().then(function(v){if(workspace!==ws()||host!==me||!me.isConnected||v.src!==st.src||v.days!==st.days)return;last=v;me.dataset.searchWorkspace=ws();
    if(!v.connected[st.src])me.innerHTML=head(v)+gate(v);
    else if(v.error)me.innerHTML=head(v)+msg('The search data could not be read',v.error);
    else if(v.data&&v.data.pick){me.innerHTML=head(v)+'<div class=tt-gsc-msg role=status><b>Choose the site to read</b><span>Choose the verified property this workspace follows.</span><button type=button class=tt-gsc-cta data-gsc=pick>Choose a site</button></div>';pick(v);}
    else if(!v.data||!v.data.site)me.innerHTML=head(v)+msg('No site in this account','Add your site to '+SRC[st.src].full+', then come back: the figures appear as soon as Google or Bing shares them.');
    else{me.innerHTML=dash(v);charts(v);}},
  function(e){if(host===me&&me.isConnected)me.innerHTML=head(null)+msg('The search data could not be read',e.message);});}
function render(el){host=el;el.className='tt-gsc';if(window.ttGscMap)ttGscMap.preload();
  el.onclick=function(e){var b=e.target.closest('[data-gsc],[data-gsc-src],[data-gsc-days],[data-gsc-ser]');if(!b)return;
    if(b.dataset.gsc==='fix'){
      const item=last?.findings?.[Number(b.dataset.index)],id=el.dataset.searchWorkspace;
      if(!item||!id||ws()!==id)return toast('Reopen Search performance.',true);
      const prompt='Prepare a proposed fix for this search finding. Provide concrete edits for each affected page or query, including draft titles and descriptions where relevant, and how to verify results. Separate hypotheses from evidence. Do not claim to change the site. Finding data: '+JSON.stringify({site:last.data.site,source:last.src,days:last.days,...item}).slice(0,2800);
      ttDialog3({title:'Technical SEO',text:'Send this finding and its listed pages or queries to Technical SEO for a draft fix. Uses your AI allowance. Nothing is published.',cta:'Request draft',onConfirm(){if(ws()!==id||!b.isConnected)throw Error('Reopen this finding.');ttAI.ask(prompt,{agent:'techseo',fresh:true,web:false});}});return;
    }
    if(b.hasAttribute('data-gsc-src')){var s=b.getAttribute('data-gsc-src');if(s!==st.src){st.src=s;st.all=false;paint();}}
    else if(b.hasAttribute('data-gsc-days')){var n=+b.getAttribute('data-gsc-days');if(n!==st.days){st.days=n;paint();}}
    else if(b.hasAttribute('data-gsc-ser')){var k=b.getAttribute('data-gsc-ser'),o=k==='clicks'?'impressions':'clicks';if(st.show[k]&&!st.show[o])return;st.show[k]=!st.show[k];b.setAttribute('aria-pressed',st.show[k]);charts(last);}
    else if(b.getAttribute('data-gsc')==='connect')connect(b);
    else if(b.getAttribute('data-gsc')==='pick')pick(last);
    else if(b.getAttribute('data-gsc')==='all'){st.all=!st.all;el.querySelector('[data-gsc-table]').innerHTML=P().table(last.data,st.all);}};
  if(ro)ro.disconnect();if(window.ResizeObserver){ro=new ResizeObserver(function(){clearTimeout(ro.t);ro.t=setTimeout(function(){var c=host&&host.querySelector('[data-gsc-chart]');if(c&&last&&last.data)ttGscChart.draw(c,last.data.daily,st.show);},80);});ro.observe(el);}
  paint();}
// a property picked from the window opened after connecting: the open Search data view follows it
d.addEventListener('tt-gsc-site',function(){cache={};if(host&&host.isConnected)paint();});
window.ttPdGsc={render:render};
fetch('/tt-pd-gsc.css?v=2',{cache:'no-store'}).then(function(r){return r.ok?r.text():'';}).then(function(t){if(!t)return;var s=d.createElement('style');s.textContent=t;d.head.appendChild(s);});
})();
