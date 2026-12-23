(function(){
// Defense › Workflow: the publishing week. Seven days side by side (this week only), each content shown by the logo
// of the platform it goes out on, with a small status mark (scheduled, awaiting your approval, published, failed).
// Hovering a logo shows the content in the dark card; a click opens its preview.
if(window.ttDfCal)return;
var d=document,DAY=864e5,MAX=4;
var ST={sched:'Scheduled',wait:'Awaiting approval',pub:'Published',fail:'Failed'};
var DOC='<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M10.25 1.75H5.25a1.5 1.5 0 0 0-1.5 1.5v11.5a1.5 1.5 0 0 0 1.5 1.5h7.5a1.5 1.5 0 0 0 1.5-1.5V5.75z"/><path d="M10.25 1.75v4h4M6.75 9.75h4.5M6.75 12.75h3"/></svg>';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ms(v){var t=Date.parse(v||'');return isNaN(t)?null:t;}
function hm(t){return new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});}
function monday(){var x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getTime();}
// one entry per content and platform: a content live on two channels shows both logos
function items(model){var o=[],C=model.contents||{},P=model.pubsOf||{};
  Object.keys(C).forEach(function(id){var c=C[id],pubs=P[id]||[],live=pubs.filter(function(p){return p.status==='live';}),bad=pubs.filter(function(p){return p.status==='failed';}),s,t;
    if(bad.length&&!live.length){s='fail';t=ms(bad[0].published_at)||ms(c.scheduled_at);}
    else if(c.status==='published'||live.length){s='pub';t=ms(c.published_at)||ms(live[0]&&live[0].published_at);}
    else if(c.status==='in_review'){s='wait';t=ms(c.scheduled_at)||((ms(c.updated_date)||ms(c.created_date)||Date.now())+(model.reviewHours||48)*36e5);}
    else if(c.status==='scheduled'){s='sched';t=ms(c.scheduled_at);}
    if(!s||!t)return;
    var plats=s==='pub'&&live.length?live.map(function(p){return [p.platform,p.url];}):[[(bad[0]||pubs[0]||{}).platform||c.primary_platform,(bad[0]||pubs[0]||{}).url]];
    plats.forEach(function(p,i){o.push({key:id+':'+i,id:id,c:c,s:s,t:t,plat:p[0],url:p[1]});});});
  return o.sort(function(a,b){return a.t-b.t;});}
function logo(x){var M=window.ttDfModel;return x.plat&&M&&M.plat?M.plat(x.plat,x.url):null;}
function tile(x){var lg=logo(x);
  return '<button type=button class=tt-dfwk-it data-s='+x.s+' data-df-preview="'+esc(x.id)+'" data-cal="'+esc(x.key)+'" aria-label="'+esc(ST[x.s]+(lg?' on '+lg.label:'')+' · '+hm(x.t)+' · '+x.c.title)+'">'+
    (lg&&lg.img?'<img src="'+esc(lg.img)+'" alt="" loading=lazy decoding=async>':DOC)+'<i></i></button>';}
// each logo carries its hour under it, so the week reads without hovering
function entry(x){return '<span class=tt-dfwk-e>'+tile(x)+'<small class=tt-dfwk-t aria-hidden=true>'+hm(x.t)+'</small></span>';}
function html(model){var t0=monday(),t1=t0+7*DAY,L=items(model).filter(function(x){return x.t>=t0&&x.t<t1;}),today=new Date();today.setHours(0,0,0,0);
  var cnt={sched:0,wait:0,pub:0,fail:0},cols='',ids={};L.forEach(function(x){if(!ids[x.id+x.s]){ids[x.id+x.s]=1;cnt[x.s]++;}});
  for(var i=0;i<7;i++){var a=t0+i*DAY,day=new Date(a),D=L.filter(function(x){return x.t>=a&&x.t<a+DAY;}),isT=a===today.getTime();
    cols+='<div class=tt-dfwk-d'+(isT?' data-today':'')+(a<today.getTime()?' data-past':'')+'><span class=tt-dfwk-h><small>'+day.toLocaleDateString('en-US',{weekday:'short'})+'</small><b>'+day.getDate()+'</b></span>'+
      '<span class=tt-dfwk-col>'+(D.length?D.slice(0,MAX).map(entry).join('')+(D.length>MAX?'<span class=tt-dfwk-more>+'+(D.length-MAX)+'</span>':''):'<span class=tt-dfwk-none aria-hidden=true></span>')+'</span></div>';}
  var n=Object.keys(L.reduce(function(o,x){o[x.id]=1;return o;},{})).length;
  return {count:n,html:'<div class=tt-dfwk>'+cols+'</div><div class=tt-dfcal-lg>'+Object.keys(ST).map(function(k){return '<span'+(cnt[k]?'':' data-z')+'><i data-s='+k+'></i>'+ST[k]+' <b class=tabular-nums>'+cnt[k]+'</b></span>';}).join('')+'</div>'};}
// ---------- hover card ----------
var tip=null,last=null,MOD=null;
function show(b){var x=items(MOD||{}).filter(function(i){return i.key===b.getAttribute('data-cal');})[0];if(!x)return;
  if(!tip){tip=d.createElement('div');tip.className='tt-dftip tt-dfcal-tip';tip.setAttribute('role','tooltip');d.body.appendChild(tip);}
  var lg=logo(x);
  tip.innerHTML='<p class=tt-dftip-t>'+esc(x.c.title)+'</p><span class=tt-dftip-k><i class=tt-dfcal-k data-s='+x.s+'></i>'+ST[x.s]+'</span><span class="tt-dftip-k tabular-nums">'+new Date(x.t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' · '+hm(x.t)+'</span>'+
    (lg&&lg.img?'<span class=tt-istk__i><span class=tt-istk__l><img src="'+esc(lg.img)+'" alt=""></span>'+esc(lg.label)+'</span>':'');
  var r=b.getBoundingClientRect();tip.style.left='0px';tip.style.top='0px';tip.setAttribute('data-on','');var w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-h-8<8?r.bottom+8:r.top-h-8)+'px';}
function hide(){if(tip)tip.removeAttribute('data-on');last=null;}
d.addEventListener('pointerover',function(e){var b=e.target.closest&&e.target.closest('[data-cal]');if(b===last)return;if(!b){if(last)hide();return;}last=b;show(b);});
d.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches('[data-cal]'))show(e.target);});
d.addEventListener('focusout',function(e){if(e.target.matches&&e.target.matches('[data-cal]'))hide();});
d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-cal]'))hide();},true);
window.ttDfCal={html:function(model){MOD=model;return html(model);}};
})();
